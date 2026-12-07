const mongoose = require('mongoose');
const Product = require('../models/productModel');
const Category = require('../models/categoryModel');
const Order = require('../models/orderModel');
const Wishlist = require('../models/wishlistModel');
const Cart = require('../models/cartModel');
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

const formatProductSummary = (product, orderCount = 0) => {
  const reviews = product.reviews || [];
  const totalRating = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
  const averageRating = reviews.length > 0 ? parseFloat((totalRating / reviews.length).toFixed(1)) : 0;

  return {
    _id: product._id,
    productname: product.productname,
    description: product.description,
    tag: product.tag,
    category: product.category,
    mainPrice: product.mainPrice,
    salePrice: product.salePrice,
    productOffer: product.productOffer || 0,
    categoryOffer: product.category?.categoryOffer || 0,
    quantity: product.quantity,
    productImage: product.productImage || [],
    unit: product.unit,
    unitStep: product.unitStep || 1,
    status: product.status,
    averageRating,
    reviewCount: reviews.length,
    orderCount,
    createdOn: product.createdOn,
  };
};

const getShopProducts = asyncHandler(async (req, res) => {
  const categoryParam = (req.query.category || '').trim();
  const sortBy = (req.query.sortBy || 'featured').trim();
  const searchTerm = (req.query.search || '').trim();
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 48);

  const listedCategories = await Category.find({ isListed: true }).lean();
  const listedCategoryIds = listedCategories.map((c) => c._id);

  const filter = {
    ...APPROVED_FILTER,
    category: { $in: listedCategoryIds },
  };

  if (categoryParam) {
    const matchedCat = listedCategories.find(
      (c) =>
        c.name.toLowerCase() === categoryParam.toLowerCase() ||
        c._id.toString() === categoryParam
    );
    if (!matchedCat) {
      return res.status(200).json({
        success: true,
        products: [],
        categories: listedCategories,
        currentPage: page,
        totalPages: 0,
        totalProducts: 0,
        wishlistIds: [],
      });
    }
    filter.category = matchedCat._id;
  }

  if (searchTerm) {
    const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    const matchingCatIds = listedCategories
      .filter((c) => regex.test(c.name))
      .map((c) => c._id);

    const searchOr = [{ productname: regex }, { tag: regex }];
    if (!categoryParam && matchingCatIds.length > 0) {
      searchOr.push({ category: { $in: matchingCatIds } });
    }
    filter.$and = [{ $or: APPROVED_FILTER.$or }, { $or: searchOr }];
    delete filter.$or;
  }

  const [rawProducts, orderAgg, wishlistDoc] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name categoryOffer isListed')
      .lean(),
    Order.aggregate([
      { $unwind: '$orderedItems' },
      { $group: { _id: '$orderedItems.product', orderCount: { $sum: 1 } } },
    ]),
    req.user ? Wishlist.findOne({ userId: req.user._id }).lean() : Promise.resolve(null),
  ]);

  const orderCountMap = new Map(
    orderAgg.filter((item) => item._id).map((item) => [item._id.toString(), item.orderCount])
  );

  const enriched = rawProducts
    .filter((p) => p.category !== null)
    .map((p) => formatProductSummary(p, orderCountMap.get(p._id.toString()) || 0));

  switch (sortBy) {
    case 'popularity':
      enriched.sort((a, b) => b.orderCount - a.orderCount);
      break;
    case 'topRated':
      enriched.sort((a, b) => b.averageRating - a.averageRating || b.reviewCount - a.reviewCount);
      break;
    case 'priceLowToHigh':
      enriched.sort((a, b) => a.salePrice - b.salePrice);
      break;
    case 'priceHighToLow':
      enriched.sort((a, b) => b.salePrice - a.salePrice);
      break;
    case 'newArrivals':
      enriched.sort((a, b) => new Date(b.createdOn) - new Date(a.createdOn));
      break;
    case 'aToZ':
      enriched.sort((a, b) => a.productname.localeCompare(b.productname));
      break;
    case 'zToA':
      enriched.sort((a, b) => b.productname.localeCompare(a.productname));
      break;
    default: // featured
      enriched.sort((a, b) => {
        const recencyA = new Date(a.createdOn).getTime();
        const recencyB = new Date(b.createdOn).getTime();
        return recencyB - recencyA;
      });
      break;
  }

  const totalProducts = enriched.length;
  const totalPages = Math.ceil(totalProducts / limit);
  const startIndex = (page - 1) * limit;
  const paginatedProducts = enriched.slice(startIndex, startIndex + limit);

  const wishlistIds = wishlistDoc
    ? wishlistDoc.products.map((item) => item.productId.toString())
    : [];

  res.status(200).json({
    success: true,
    products: paginatedProducts,
    categories: listedCategories,
    currentPage: page,
    totalPages,
    totalProducts,
    wishlistIds,
  });
});

const getProductDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const product = await Product.findOne({
    _id: id,
    ...APPROVED_FILTER,
  })
    .populate('category', 'name categoryOffer isListed')
    .populate('reviews.userId', 'firstname lastname userImage')
    .populate('userId', 'farmName location district yearsOfExperience isVerified')
    .lean();

  if (!product || !product.category || !product.category.isListed) {
    throw new AppError('Product not found or currently unavailable', 404, 'PRODUCT_NOT_FOUND');
  }

  const listedCategoryIds = await Category.find({ isListed: true }).distinct('_id');
  const firstWord = product.productname.split(/\s+/)[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const relatedRaw = await Product.find({
    _id: { $ne: product._id },
    category: { $in: listedCategoryIds },
    ...APPROVED_FILTER,
    $and: [
      { $or: APPROVED_FILTER.$or },
      {
        $or: [
          { category: product.category._id },
          { productname: { $regex: firstWord, $options: 'i' } },
        ],
      },
    ],
  })
    .populate('category', 'name categoryOffer')
    .limit(4)
    .lean();

  let hasPurchased = false;
  let inWishlist = false;
  let cartQuantity = 0;

  if (req.user) {
    const [purchasedOrder, wishlistDoc, cartDoc] = await Promise.all([
      Order.exists({
        userId: req.user._id,
        'orderedItems.product': product._id,
        Status: { $ne: 'cancelled' },
      }),
      Wishlist.findOne({ userId: req.user._id }).lean(),
      Cart.findOne({ userId: req.user._id }).lean(),
    ]);
    hasPurchased = Boolean(purchasedOrder);
    inWishlist = Boolean(
      wishlistDoc?.products.some((p) => p.productId.toString() === product._id.toString())
    );
    const cartItem = cartDoc?.items.find((i) => i.productId.toString() === product._id.toString());
    cartQuantity = cartItem ? cartItem.quantity : 0;
  }

  const summary = formatProductSummary(product);
  const formattedProduct = {
    ...summary,
    reviews: (product.reviews || []).sort(
      (a, b) => new Date(b.createdOn) - new Date(a.createdOn)
    ),
    farmer: product.userId || null,
  };

  res.status(200).json({
    success: true,
    product: formattedProduct,
    relatedProducts: relatedRaw.map((p) => formatProductSummary(p)),
    hasPurchased,
    inWishlist,
    cartQuantity,
  });
});

const addReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const { rating, comment } = req.body;
  const product = await Product.findOne({ _id: id, ...APPROVED_FILTER });
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  const hasPurchased = await Order.exists({
    userId: req.user._id,
    'orderedItems.product': product._id,
    Status: { $ne: 'cancelled' },
  });

  if (!hasPurchased) {
    throw new AppError('You must purchase this product before reviewing it', 403, 'PURCHASE_REQUIRED');
  }

  const alreadyReviewed = product.reviews.some(
    (r) => r.userId && r.userId.toString() === req.user._id.toString()
  );
  if (alreadyReviewed) {
    throw new AppError('You have already reviewed this product', 400, 'REVIEW_EXISTS');
  }

  product.reviews.push({
    userId: req.user._id,
    rating,
    comment,
    createdOn: new Date(),
  });
  await product.save();

  await product.populate('reviews.userId', 'firstname lastname userImage');
  const sortedReviews = [...product.reviews].sort(
    (a, b) => new Date(b.createdOn) - new Date(a.createdOn)
  );
  const summary = formatProductSummary(product);

  res.status(201).json({
    success: true,
    message: 'Review posted successfully',
    reviews: sortedReviews,
    averageRating: summary.averageRating,
    reviewCount: summary.reviewCount,
  });
});

const removeReview = asyncHandler(async (req, res) => {
  const { reviewId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new AppError('Invalid review ID', 400, 'INVALID_ID');
  }

  const product = await Product.findOne({ 'reviews._id': reviewId });
  if (!product) {
    throw new AppError('Review not found', 404, 'NOT_FOUND');
  }

  const review = product.reviews.id(reviewId);
  if (!review || review.userId.toString() !== req.user._id.toString()) {
    throw new AppError('You are not authorized to delete this review', 403, 'FORBIDDEN');
  }

  product.reviews.pull({ _id: reviewId });
  await product.save();
  await product.populate('reviews.userId', 'firstname lastname userImage');

  const sortedReviews = [...product.reviews].sort(
    (a, b) => new Date(b.createdOn) - new Date(a.createdOn)
  );
  const summary = formatProductSummary(product);

  res.status(200).json({
    success: true,
    message: 'Review removed successfully',
    reviews: sortedReviews,
    averageRating: summary.averageRating,
    reviewCount: summary.reviewCount,
  });
});

module.exports = {
  getShopProducts,
  getProductDetails,
  addReview,
  removeReview,
};
