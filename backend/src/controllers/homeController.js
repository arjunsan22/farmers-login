const Product = require('../models/productModel');
const Category = require('../models/categoryModel');
const Coupon = require('../models/couponModel');
const Blog = require('../models/blogModel');
const Wishlist = require('../models/wishlistModel');
const Cart = require('../models/cartModel');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const formatProductForCard = (product) => {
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
    createdOn: product.createdOn,
  };
};

const getHomeData = asyncHandler(async (req, res) => {
  const now = new Date();

  const [categories, activeCoupons] = await Promise.all([
    Category.find({ isListed: true }).sort({ createdAt: -1 }).lean(),
    Coupon.find({
      isActive: true,
      expireOn: { $gt: now },
      startOn: { $lte: now },
    })
      .sort({ offerPrice: -1 })
      .lean(),
  ]);

  const categoryIds = categories.map((cat) => cat._id);

  const products = await Product.find({
    isblocked: false,
    $or: [
      { 'adminApproval.status': 'approved' },
      { adminApproval: null },
      { userId: null },
    ],
    category: { $in: categoryIds },
  })
    .populate('category', 'name categoryOffer description')
    .sort({ createdOn: -1 })
    .lean();

  const formattedProducts = products.map(formatProductForCard);

  let wishlistIds = [];
  let cartCount = 0;
  if (req.user) {
    const [wishlistDoc, cartDoc] = await Promise.all([
      Wishlist.findOne({ userId: req.user._id }).lean(),
      Cart.findOne({ userId: req.user._id }).lean(),
    ]);
    wishlistIds = wishlistDoc ? wishlistDoc.products.map((p) => p.productId.toString()) : [];
    cartCount = cartDoc ? cartDoc.items.length : 0;
  }

  res.status(200).json({
    success: true,
    categories,
    products: formattedProducts,
    coupons: activeCoupons,
    wishlistIds,
    cartCount,
    user: req.user || null,
  });
});

const getBlogs = asyncHandler(async (req, res) => {
  const blogs = await Blog.find().sort({ createdAt: -1 }).lean();
  res.status(200).json({ success: true, blogs });
});

const getBlogById = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id).lean();
  if (!blog) {
    throw new AppError('Blog not found', 404, 'NOT_FOUND');
  }
  res.status(200).json({ success: true, blog });
});

module.exports = {
  getHomeData,
  getBlogs,
  getBlogById,
};
