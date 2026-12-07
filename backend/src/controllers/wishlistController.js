const Wishlist = require('../models/wishlistModel');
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

const formatWishlistItems = (wishlist) => {
  if (!wishlist) return [];
  return wishlist.products
    .filter((entry) => entry.productId && entry.productId.category && entry.productId.category.isListed)
    .map((entry) => {
      const p = entry.productId;
      return {
        _id: entry._id,
        addedOn: entry.addedOn,
        product: {
          _id: p._id,
          productname: p.productname,
          mainPrice: p.mainPrice,
          salePrice: p.salePrice,
          quantity: p.quantity,
          unit: p.unit,
          unitStep: p.unitStep || 1,
          productImage: p.productImage || [],
          category: p.category,
          categoryOffer: p.category?.categoryOffer || 0,
        },
      };
    });
};

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ userId: req.user._id }).populate({
    path: 'products.productId',
    match: APPROVED_FILTER,
    populate: {
      path: 'category',
      match: { isListed: true },
      select: 'name categoryOffer isListed',
    },
  });

  const items = formatWishlistItems(wishlist);

  res.status(200).json({
    success: true,
    items,
    count: items.length,
  });
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findOne({ _id: productId, ...APPROVED_FILTER }).populate(
    'category',
    'isListed'
  );
  if (!product || !product.category || !product.category.isListed) {
    throw new AppError('Product not found or unavailable', 404, 'PRODUCT_NOT_FOUND');
  }

  let wishlist = await Wishlist.findOne({ userId: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ userId: req.user._id, products: [] });
  }

  const exists = wishlist.products.some((item) => item.productId.toString() === productId);
  if (!exists) {
    wishlist.products.push({ productId });
    await wishlist.save();
  }

  res.status(200).json({
    success: true,
    message: exists ? 'Product is already in your wishlist' : 'Product added to wishlist',
    alreadyExists: exists,
    count: wishlist.products.length,
  });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const wishlist = await Wishlist.findOne({ userId: req.user._id });
  if (wishlist) {
    wishlist.products = wishlist.products.filter(
      (item) => item.productId.toString() !== productId
    );
    await wishlist.save();
  }

  res.status(200).json({
    success: true,
    message: 'Product removed from wishlist',
    count: wishlist ? wishlist.products.length : 0,
  });
});

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
