const Cart = require('../models/cartModel');
const Coupon = require('../models/couponModel');
const Product = require('../models/productModel');
const Wallet = require('../models/walletModel');
const AppError = require('../utils/AppError');

const APPROVED_FILTER = {
  isblocked: false,
  $or: [
    { 'adminApproval.status': 'approved' },
    { adminApproval: null },
    { userId: null },
  ],
};

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const getValidatedCartForCheckout = async (userId) => {
  const cart = await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    match: APPROVED_FILTER,
    populate: [
      { path: 'category', match: { isListed: true }, select: 'name isListed' },
      { path: 'userId', select: 'firstname lastname farmName' },
    ],
  });

  if (!cart || !cart.items.length) {
    throw new AppError('Your cart is empty', 400, 'EMPTY_CART');
  }

  const validItems = cart.items.filter(
    (item) => item.productId && item.productId.category && item.productId.category.isListed
  );

  if (validItems.length === 0) {
    throw new AppError('No available items in your cart', 400, 'EMPTY_CART');
  }

  const outOfStock = [];
  const items = [];

  for (const item of validItems) {
    const p = item.productId;
    if (p.quantity < item.quantity || p.quantity <= 0) {
      outOfStock.push({
        name: p.productname,
        available: p.quantity,
        requested: item.quantity,
      });
    }

    const totalPrice = round2(p.salePrice * item.quantity);
    items.push({
      _id: p._id,
      productname: p.productname,
      salePrice: p.salePrice,
      quantity: item.quantity,
      unit: p.unit,
      stock: p.quantity,
      totalPrice,
      isUserProduct: Boolean(p.userId),
      farmerName: p.userId ? `${p.userId.firstname} ${p.userId.lastname}` : 'Admin',
      productImage: p.productImage || [],
    });
  }

  const cartTotal = round2(items.reduce((sum, i) => sum + i.totalPrice, 0));
  const hasUserProducts = items.some((i) => i.isUserProduct);

  return { items, cartTotal, hasUserProducts, outOfStock };
};

const evaluateCoupon = async (couponCode, userId, cartTotal) => {
  if (!couponCode || !couponCode.trim()) {
    return { coupon: null, discount: 0, finalTotal: cartTotal };
  }

  const code = couponCode.trim();
  const coupon = await Coupon.findOne({ couponCode: code, isActive: true });
  if (!coupon) {
    throw new AppError('Invalid or inactive coupon code', 404, 'INVALID_COUPON');
  }

  const now = new Date();
  if (now < coupon.startOn || now > coupon.expireOn) {
    throw new AppError('This coupon is expired or not yet active', 400, 'COUPON_EXPIRED');
  }

  if (cartTotal < coupon.minimumPrice) {
    throw new AppError(
      `Minimum purchase of ₹${coupon.minimumPrice} is required for this coupon`,
      400,
      'COUPON_MIN_PRICE'
    );
  }

  const userUsage = coupon.userUsage.find(
    (u) => u.userId && u.userId.toString() === userId.toString()
  );
  if (userUsage && userUsage.usageCount >= coupon.usageLimit) {
    throw new AppError(
      `Coupon usage limit (${coupon.usageLimit}) reached for your account`,
      400,
      'COUPON_LIMIT_REACHED'
    );
  }

  const discount = round2(Math.min(coupon.offerPrice, cartTotal));
  const finalTotal = round2(Math.max(0, cartTotal - discount));

  return { coupon, discount, finalTotal };
};

const distributePaymentToOwners = async (order) => {
  for (const item of order.orderedItems) {
    const product = await Product.findById(item.product).populate('userId');
    if (!product || !product.userId) continue;

    const unitSellerPrice =
      product.usersPrice != null ? product.usersPrice : product.salePrice;
    const userAmount = round2(unitSellerPrice * item.quantity);
    const adminCommission =
      product.adminPrice != null && product.usersPrice != null
        ? round2((product.adminPrice - product.usersPrice) * item.quantity)
        : 0;

    if (userAmount > 0) {
      await Wallet.findOneAndUpdate(
        { userId: product.userId._id },
        {
          $inc: { balance: userAmount },
          $push: {
            transactions: {
              amount: userAmount,
              type: 'credit',
              description: `Sale of ${product.productname} (${item.quantity} ${product.unit || ''})`,
              date: new Date(),
            },
          },
        },
        { upsert: true }
      );
    }

    if (adminCommission > 0 && process.env.ADMIN_USER_ID) {
      await Wallet.findOneAndUpdate(
        { userId: process.env.ADMIN_USER_ID },
        {
          $inc: { balance: adminCommission },
          $push: {
            transactions: {
              amount: adminCommission,
              type: 'credit',
              description: `Commission from ${product.productname} sale`,
              date: new Date(),
            },
          },
        },
        { upsert: true }
      );
    }
  }
};

module.exports = {
  round2,
  getValidatedCartForCheckout,
  evaluateCoupon,
  distributePaymentToOwners,
};
