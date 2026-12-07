const mongoose = require('mongoose');
const Cart = require('../models/cartModel');
const Product = require('../models/productModel');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const APPROVED_FILTER = {
  isblocked: false,
  $or: [
    { 'adminApproval.status': 'approved' },
    { adminApproval: null },
    { userId: null },
  ],
};

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const buildCartResponse = async (userId) => {
  const cart = await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    match: APPROVED_FILTER,
    populate: {
      path: 'category',
      match: { isListed: true },
      select: 'name categoryOffer isListed',
    },
  });

  if (!cart) {
    return { cartItems: [], cartTotal: 0, itemCount: 0 };
  }

  let dirty = false;
  const validItems = [];

  for (const item of cart.items) {
    const product = item.productId;
    if (!product || !product.category || !product.category.isListed) {
      dirty = true;
      continue;
    }

    const livePrice = Number(product.salePrice);
    const liveTotal = round2(item.quantity * livePrice);
    const liveStep = product.unitStep || 1;

    if (item.price !== livePrice || item.totalPrice !== liveTotal || item.unitStep !== liveStep) {
      item.price = livePrice;
      item.totalPrice = liveTotal;
      item.unit = product.unit;
      item.unitStep = liveStep;
      dirty = true;
    }

    validItems.push(item);
  }

  if (dirty) {
    cart.items = validItems.map((i) => ({
      ...i.toObject(),
      productId: i.productId._id,
    }));
    await cart.save();
  }

  const cartItems = validItems.map((item) => {
    const p = item.productId;
    return {
      productId: p._id,
      productname: p.productname,
      salePrice: p.salePrice,
      mainPrice: p.mainPrice,
      category: p.category,
      productImage: p.productImage || [],
      stock: p.quantity,
      quantity: item.quantity,
      unit: p.unit || '',
      unitStep: p.unitStep || 1,
      totalPrice: round2(item.quantity * p.salePrice),
      isOutOfStock: p.quantity < item.quantity || p.quantity <= 0,
    };
  });

  const cartTotal = round2(cartItems.reduce((sum, item) => sum + item.totalPrice, 0));

  return {
    cartItems,
    cartTotal,
    itemCount: cartItems.length,
  };
};

const getCart = asyncHandler(async (req, res) => {
  const payload = await buildCartResponse(req.user._id);
  res.status(200).json({
    success: true,
    ...payload,
  });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findOne({ _id: productId, ...APPROVED_FILTER }).populate(
    'category',
    'isListed'
  );
  if (!product || !product.category || !product.category.isListed) {
    throw new AppError('Product not found or unavailable', 404, 'PRODUCT_NOT_FOUND');
  }

  if (product.quantity <= 0) {
    throw new AppError('Product is currently out of stock', 400, 'OUT_OF_STOCK');
  }

  const qtyToAdd = round2(quantity);
  let cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    cart = new Cart({ userId: req.user._id, items: [] });
  }

  const existingItem = cart.items.find((item) => item.productId.toString() === productId);
  const nextQuantity = existingItem ? round2(existingItem.quantity + qtyToAdd) : qtyToAdd;

  if (nextQuantity > product.quantity) {
    throw new AppError(
      `Only ${product.quantity} ${product.unit || ''} available in stock`,
      400,
      'EXCEEDS_STOCK'
    );
  }

  if (existingItem) {
    existingItem.quantity = nextQuantity;
    existingItem.price = product.salePrice;
    existingItem.unit = product.unit;
    existingItem.unitStep = product.unitStep || 1;
    existingItem.totalPrice = round2(nextQuantity * product.salePrice);
  } else {
    cart.items.push({
      productId,
      quantity: nextQuantity,
      price: product.salePrice,
      unit: product.unit,
      unitStep: product.unitStep || 1,
      totalPrice: round2(nextQuantity * product.salePrice),
    });
  }

  await cart.save();
  const payload = await buildCartResponse(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Product added to cart successfully',
    ...payload,
  });
});

const updateQuantity = asyncHandler(async (req, res) => {
  const { productId, action } = req.body;

  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    throw new AppError('Cart not found', 404, 'CART_NOT_FOUND');
  }

  const cartItem = cart.items.find((item) => item.productId.toString() === productId);
  if (!cartItem) {
    throw new AppError('Product not found in cart', 404, 'CART_ITEM_NOT_FOUND');
  }

  const product = await Product.findOne({ _id: productId, ...APPROVED_FILTER });
  if (!product) {
    throw new AppError('Product is no longer available', 404, 'PRODUCT_NOT_FOUND');
  }

  const step = Number(product.unitStep || 1);
  let nextQty = Number(cartItem.quantity);

  if (action === 'increase') {
    nextQty = round2(nextQty + step);
    if (nextQty > product.quantity) {
      throw new AppError(
        `Only ${product.quantity} ${product.unit || ''} available in stock`,
        400,
        'OUT_OF_STOCK'
      );
    }
  } else {
    nextQty = round2(nextQty - step);
    if (nextQty < step) {
      throw new AppError(`Minimum quantity is ${step} ${product.unit || ''}`, 400, 'MIN_QUANTITY');
    }
  }

  cartItem.quantity = nextQty;
  cartItem.price = product.salePrice;
  cartItem.unit = product.unit;
  cartItem.unitStep = step;
  cartItem.totalPrice = round2(nextQty * product.salePrice);

  await cart.save();
  const payload = await buildCartResponse(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Cart quantity updated',
    updatedItem: payload.cartItems.find((i) => i.productId.toString() === productId),
    ...payload,
  });
});

const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    throw new AppError('Cart not found', 404, 'CART_NOT_FOUND');
  }

  cart.items = cart.items.filter((item) => item.productId.toString() !== productId);
  await cart.save();

  const payload = await buildCartResponse(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Product removed from cart',
    ...payload,
  });
});

const checkCartQuantity = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const cart = await Cart.findOne({ userId: req.user._id }).lean();
  const cartItem = cart?.items.find((item) => item.productId.toString() === productId);

  res.status(200).json({
    success: true,
    quantity: cartItem ? cartItem.quantity : 0,
  });
});

const validateCartStock = asyncHandler(async (req, res) => {
  const payload = await buildCartResponse(req.user._id);

  if (payload.cartItems.length === 0) {
    throw new AppError('Your cart is empty', 400, 'EMPTY_CART');
  }

  const outOfStock = payload.cartItems.filter((item) => item.isOutOfStock);
  if (outOfStock.length > 0) {
    const names = outOfStock
      .map((i) => `${i.productname} (Available: ${i.stock}, In Cart: ${i.quantity})`)
      .join(', ');
    throw new AppError(`Insufficient stock for: ${names}`, 400, 'OUT_OF_STOCK');
  }

  res.status(200).json({
    success: true,
    message: 'All items in cart are available',
    ...payload,
  });
});

module.exports = {
  getCart,
  addToCart,
  updateQuantity,
  removeFromCart,
  checkCartQuantity,
  validateCartStock,
};
