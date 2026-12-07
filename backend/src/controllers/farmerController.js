const mongoose = require('mongoose');
const User = require('../models/userModel');
const Product = require('../models/productModel');
const Category = require('../models/categoryModel');
const PriceChart = require('../models/priceChartModel');
const Order = require('../models/orderModel');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const registerFarmer = asyncHandler(async (req, res) => {
  const { farmName, district, location, yearsOfExperience } = req.body;

  const updateData = {
    farmName,
    district,
    location,
    yearsOfExperience,
    isFarmerApplyed: true,
    isVerified: false,
  };

  if (req.file && req.file.path) {
    updateData.certificate = req.file.path;
  } else if (!req.user.certificate) {
    throw new AppError('Please upload your farming certificate (image or PDF)', 400, 'CERTIFICATE_REQUIRED');
  }

  const updated = await User.findByIdAndUpdate(req.user._id, updateData, { new: true }).select(
    '-password'
  );

  res.status(200).json({
    success: true,
    message: 'Farmer application submitted! Waiting for admin verification.',
    user: updated,
  });
});

const getMyProducts = asyncHandler(async (req, res) => {
  const [products, categories, priceChart] = await Promise.all([
    Product.find({ userId: req.user._id })
      .populate('category', 'name')
      .sort({ createdOn: -1 })
      .lean(),
    Category.find({ isListed: true }).lean(),
    PriceChart.find({}).sort({ category: 1, product: 1 }).lean(),
  ]);

  res.status(200).json({
    success: true,
    products,
    categories,
    priceChart,
  });
});

const addFarmerProduct = asyncHandler(async (req, res) => {
  if (!req.user.isVerified) {
    throw new AppError('Only verified farmers can submit products', 403, 'FARMER_NOT_VERIFIED');
  }

  const {
    productName,
    description,
    tag,
    category,
    regularPrice,
    salePrice,
    quantity,
    unit,
    unitStep,
  } = req.body;

  const categoryDoc = await Category.findById(category);
  if (!categoryDoc) {
    throw new AppError('Invalid category selected', 400, 'INVALID_CATEGORY');
  }

  if (salePrice > regularPrice) {
    throw new AppError('Sale price cannot exceed regular price', 400, 'INVALID_PRICE');
  }

  const chart = await PriceChart.findOne({
    category: { $regex: new RegExp(`^${categoryDoc.name.trim()}$`, 'i') },
    product: { $regex: new RegExp(`^${productName.trim()}$`, 'i') },
  });

  if (chart && Number(salePrice) > chart.minPrice) {
    throw new AppError(
      `Maximum allowed farmer price for ${categoryDoc.name} - ${productName} is ₹${chart.minPrice}`,
      400,
      'PRICE_CHART_EXCEEDED'
    );
  }

  const images = (req.files || []).map((file) => file.path).filter(Boolean);
  if (images.length === 0) {
    throw new AppError('Please upload at least one product image', 400, 'IMAGES_REQUIRED');
  }

  const product = await Product.create({
    productname: productName,
    description,
    tag: tag || '',
    category: categoryDoc._id,
    mainPrice: regularPrice,
    salePrice,
    usersPrice: salePrice,
    unit,
    unitStep,
    quantity,
    userId: req.user._id,
    productImage: images,
    status: quantity > 0 ? 'available' : 'out of stock',
    createdOn: new Date(),
    adminApproval: {
      status: 'pending',
      message: null,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Product submitted successfully and awaiting admin approval',
    product,
  });
});

const editFarmerProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const { productName, description, tag, category, quantity, unit, unitStep } = req.body;

  const categoryDoc = await Category.findById(category);
  if (!categoryDoc) {
    throw new AppError('Invalid category selected', 400, 'INVALID_CATEGORY');
  }

  const updated = await Product.findOneAndUpdate(
    { _id: id, userId: req.user._id },
    {
      productname: productName,
      description,
      tag: tag || '',
      category: categoryDoc._id,
      quantity,
      unit,
      unitStep,
      status: quantity > 0 ? 'available' : 'out of stock',
    },
    { new: true }
  ).populate('category', 'name');

  if (!updated) {
    throw new AppError('Product not found or unauthorized', 404, 'PRODUCT_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    product: updated,
  });
});

const toggleBlockFarmerProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const product = await Product.findOne({ _id: id, userId: req.user._id });
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  product.isblocked = !product.isblocked;
  await product.save();

  res.status(200).json({
    success: true,
    message: product.isblocked ? 'Product unlisted from store' : 'Product listed in store',
    isblocked: product.isblocked,
  });
});

const getPriceChart = asyncHandler(async (req, res) => {
  const priceChart = await PriceChart.find({}).sort({ category: 1, product: 1 }).lean();
  res.status(200).json({ success: true, priceChart });
});

const getFarmerOrders = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 30);
  const search = (req.query.search || '').trim();
  const sortParam = req.query.sort || 'createdOn_desc';

  const farmerProductIds = await Product.find({ userId }).distinct('_id');
  const query = {
    'orderedItems.product': { $in: farmerProductIds },
  };

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingBuyers = await User.find({
      $or: [{ firstname: regex }, { lastname: regex }, { email: regex }],
    }).distinct('_id');

    query.$or = [{ orderId: regex }, { userId: { $in: matchingBuyers } }];
  }

  const [field, dir] = sortParam.split('_');
  const allowedSortFields = new Set(['createdOn', 'finalAmount', 'Status']);
  const sortOption = {
    [allowedSortFields.has(field) ? field : 'createdOn']: dir === 'asc' ? 1 : -1,
  };

  const [totalOrders, orders] = await Promise.all([
    Order.countDocuments(query),
    Order.find(query)
      .populate('userId', 'firstname lastname email phone')
      .populate('orderedItems.product', 'productname productImage unit userId')
      .populate('address')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    orders,
    currentPage: page,
    totalPages: Math.ceil(totalOrders / limit),
    totalOrders,
  });
});

const updateFarmerOrderStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { Status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400, 'INVALID_ID');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  const productIds = order.orderedItems.map((item) => item.product);
  const ownsAny = await Product.exists({
    _id: { $in: productIds },
    userId: req.user._id,
  });

  if (!ownsAny) {
    throw new AppError('Unauthorized to update this order', 403, 'FORBIDDEN');
  }

  const statusProgression = {
    pending: ['processing', 'shipping'],
    processing: ['shipping', 'delivered'],
    shipping: ['delivered'],
    delivered: ['return request'],
    'return request': ['returned'],
    returned: [],
    cancelled: [],
    payment_pending: [],
  };

  const allowedNext = statusProgression[order.Status] || [];
  if (!allowedNext.includes(Status)) {
    throw new AppError(
      `Cannot change order status from '${order.Status}' to '${Status}'`,
      400,
      'INVALID_STATUS_TRANSITION'
    );
  }

  order.Status = Status;
  if (Status === 'delivered') {
    order.deliveryDate = new Date();
  }
  await order.save();

  res.status(200).json({
    success: true,
    message: `Order status updated to ${Status}`,
    order,
  });
});

module.exports = {
  registerFarmer,
  getMyProducts,
  addFarmerProduct,
  editFarmerProduct,
  toggleBlockFarmerProduct,
  getPriceChart,
  getFarmerOrders,
  updateFarmerOrderStatus,
};
