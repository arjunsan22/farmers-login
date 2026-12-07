const mongoose = require('mongoose');
const User = require('../models/userModel');
const Order = require('../models/orderModel');
const Product = require('../models/productModel');
const Category = require('../models/categoryModel');
const PriceChart = require('../models/priceChartModel');
const Wallet = require('../models/walletModel');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const STATUS_PROGRESSION = {
  pending: ['processing', 'cancelled'],
  processing: ['shipping', 'cancelled'],
  shipping: ['delivered', 'cancelled'],
  delivered: ['returned'],
  'return request': ['returned'],
  cancelled: [],
  returned: [],
  payment_pending: ['pending', 'cancelled'],
};

// ================= ORDERS =================
const getAllOrders = asyncHandler(async (req, res) => {
  const {
    search = '',
    status = 'all',
    scope = 'all',
    startDate,
    endDate,
    sort = 'createdOn_desc',
    page = 1,
    limit = 10,
  } = req.query;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);

  const filter = {};

  if (status && status !== 'all') {
    filter.Status = status;
  }

  if (scope === 'admin') {
    const adminIds = await Product.find({ userId: null }).distinct('_id');
    filter['orderedItems.product'] = { $in: adminIds };
  } else if (scope === 'farmer') {
    const farmerIds = await Product.find({ userId: { $ne: null } }).distinct('_id');
    filter['orderedItems.product'] = { $in: farmerIds };
  }

  if (startDate || endDate) {
    filter.createdOn = {};
    if (startDate) filter.createdOn.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdOn.$lte = end;
    }
  }

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
    const matchingUsers = await User.find({
      $or: [{ firstname: regex }, { lastname: regex }, { email: regex }],
    })
      .select('_id')
      .lean();

    filter.$or = [
      { orderId: regex },
      { userId: { $in: matchingUsers.map((u) => u._id) } },
    ];
  }

  const [sortField, sortDir] = sort.split('_');
  const allowedSortFields = new Set(['createdOn', 'finalAmount', 'Status']);
  const sortObj = {
    [allowedSortFields.has(sortField) ? sortField : 'createdOn']: sortDir === 'asc' ? 1 : -1,
  };

  const [totalOrders, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .populate('userId', 'firstname lastname email phone')
      .populate({
        path: 'orderedItems.product',
        select: 'productname productImage unit salePrice userId',
        populate: { path: 'userId', select: 'firstname lastname farmName' },
      })
      .populate('address')
      .sort(sortObj)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    orders,
    currentPage: pageNum,
    totalPages: Math.ceil(totalOrders / limitNum),
    totalOrders,
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { Status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400, 'INVALID_ID');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  const validNext = STATUS_PROGRESSION[order.Status] || [];
  if (!validNext.includes(Status)) {
    throw new AppError(
      `Invalid status transition: cannot move from '${order.Status}' to '${Status}'`,
      400,
      'INVALID_STATUS_TRANSITION'
    );
  }

  const previousStatus = order.Status;
  order.Status = Status;

  if (Status === 'delivered') {
    order.deliveryDate = new Date();
    if (order.paymentStatus === 'pending') {
      order.paymentStatus = 'completed';
    }
  }

  await order.save();

  // Restore stock and refund wallet on admin cancel/return when payment was collected
  const shouldRefundAndRestock =
    (Status === 'cancelled' && previousStatus !== 'payment_pending') ||
    (Status === 'returned' && previousStatus !== 'return request');

  if (shouldRefundAndRestock) {
    for (const item of order.orderedItems) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { quantity: item.quantity } }
      );
    }

    if (order.paymentMethod === 'wallet' || order.paymentMethod === 'razorpay') {
      await Wallet.findOneAndUpdate(
        { userId: order.userId },
        {
          $inc: { balance: order.finalAmount },
          $push: {
            transactions: {
              amount: order.finalAmount,
              type: 'credit',
              description: `Admin ${Status} refund for order #${order.orderId.slice(-6)}`,
              date: new Date(),
            },
          },
        },
        { upsert: true }
      );
    }
  }

  res.status(200).json({
    success: true,
    message: `Order status updated to ${Status}`,
    order,
  });
});

// ================= FARMERS & PRICE CHART =================
const getFarmersAndCharts = asyncHandler(async (req, res) => {
  const [farmers, charts, categories] = await Promise.all([
    User.find({ isFarmerApplyed: true })
      .select('-password')
      .sort({ isVerified: 1, createdAt: -1 })
      .lean(),
    PriceChart.find({}).sort({ category: 1, product: 1 }).lean(),
    Category.find({ isListed: true }).select('name').lean(),
  ]);

  res.status(200).json({
    success: true,
    farmers,
    charts,
    categories,
  });
});

const approveFarmer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid farmer ID', 400, 'INVALID_ID');
  }

  const farmer = await User.findOneAndUpdate(
    { _id: id, isFarmerApplyed: true },
    { isVerified: true },
    { new: true }
  ).select('-password');

  if (!farmer) {
    throw new AppError('Farmer application not found', 404, 'FARMER_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: `${farmer.firstname} ${farmer.lastname} approved as verified farmer!`,
    farmer,
  });
});

const rejectFarmer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid farmer ID', 400, 'INVALID_ID');
  }

  const farmer = await User.findOneAndUpdate(
    { _id: id, isFarmerApplyed: true },
    { isVerified: false },
    { new: true }
  ).select('-password');

  if (!farmer) {
    throw new AppError('Farmer application not found', 404, 'FARMER_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: `Verification revoked/rejected for ${farmer.firstname} ${farmer.lastname}`,
    farmer,
  });
});

const addOrUpdatePriceChart = asyncHandler(async (req, res) => {
  const { category, product, minPrice } = req.body;
  const chart = await PriceChart.findOneAndUpdate(
    {
      category: { $regex: new RegExp(`^${escapeRegex(category.trim())}$`, 'i') },
      product: { $regex: new RegExp(`^${escapeRegex(product.trim())}$`, 'i') },
    },
    { category: category.trim(), product: product.trim(), minPrice },
    { upsert: true, new: true }
  );

  res.status(200).json({
    success: true,
    message: 'Price chart updated successfully',
    chart,
  });
});

const editPriceChart = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { category, product, minPrice } = req.body;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid price chart ID', 400, 'INVALID_ID');
  }

  const chart = await PriceChart.findByIdAndUpdate(
    id,
    { category: category.trim(), product: product.trim(), minPrice },
    { new: true }
  );
  if (!chart) {
    throw new AppError('Price chart entry not found', 404, 'CHART_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Price chart entry updated',
    chart,
  });
});

const deletePriceChart = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid price chart ID', 400, 'INVALID_ID');
  }

  const deleted = await PriceChart.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError('Price chart entry not found', 404, 'CHART_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Price chart entry deleted',
  });
});

// ================= FARMER PRODUCT APPROVALS =================
const getProductApprovals = asyncHandler(async (req, res) => {
  const baseFilter = { userId: { $exists: true, $ne: null } };

  const [pendingProducts, approvedProducts, rejectedProducts] = await Promise.all([
    Product.find({ ...baseFilter, 'adminApproval.status': 'pending' })
      .populate('category', 'name')
      .populate('userId', 'firstname lastname farmName email district')
      .sort({ createdOn: -1 })
      .lean(),
    Product.find({ ...baseFilter, 'adminApproval.status': 'approved' })
      .populate('category', 'name')
      .populate('userId', 'firstname lastname farmName email district')
      .sort({ 'adminApproval.reviewedAt': -1, createdOn: -1 })
      .lean(),
    Product.find({ ...baseFilter, 'adminApproval.status': 'rejected' })
      .populate('category', 'name')
      .populate('userId', 'firstname lastname farmName email district')
      .sort({ 'adminApproval.reviewedAt': -1, createdOn: -1 })
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    pendingProducts,
    approvedProducts,
    rejectedProducts,
  });
});

const approveProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { adminPrice } = req.body || {};

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const product = await Product.findOne({ _id: id, userId: { $ne: null } });
  if (!product) {
    throw new AppError('Farmer product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  const farmerBasePrice = product.usersPrice != null ? product.usersPrice : product.salePrice;
  const finalAdminPrice =
    adminPrice !== undefined && adminPrice !== null && adminPrice !== ''
      ? Number(adminPrice)
      : product.adminPrice || farmerBasePrice;

  if (Number.isNaN(finalAdminPrice) || finalAdminPrice < farmerBasePrice) {
    throw new AppError(
      `Admin price (₹${finalAdminPrice}) cannot be less than farmer base price (₹${farmerBasePrice})`,
      400,
      'INVALID_ADMIN_PRICE'
    );
  }

  product.usersPrice = farmerBasePrice;
  product.adminPrice = finalAdminPrice;
  product.adminCommission = finalAdminPrice - farmerBasePrice;
  product.salePrice = finalAdminPrice;
  product.adminApproval.status = 'approved';
  product.adminApproval.message = null;
  product.adminApproval.reviewedAt = new Date();
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product approved and published!',
    product,
  });
});

const rejectProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const product = await Product.findOne({ _id: id, userId: { $ne: null } });
  if (!product) {
    throw new AppError('Farmer product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  product.adminApproval.status = 'rejected';
  product.adminApproval.message = message || 'Product did not meet quality guidelines';
  product.adminApproval.reviewedAt = new Date();
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product rejected with feedback',
    product,
  });
});

const updateApprovedProductPrice = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { adminPrice } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const product = await Product.findOne({ _id: id, userId: { $ne: null } });
  if (!product) {
    throw new AppError('Farmer product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  const farmerBasePrice = product.usersPrice != null ? product.usersPrice : product.salePrice;
  if (Number(adminPrice) < farmerBasePrice) {
    throw new AppError(
      `Selling price cannot be less than farmer base price (₹${farmerBasePrice})`,
      400,
      'INVALID_ADMIN_PRICE'
    );
  }

  product.usersPrice = farmerBasePrice;
  product.adminPrice = Number(adminPrice);
  product.adminCommission = Number(adminPrice) - farmerBasePrice;
  product.salePrice = Number(adminPrice);
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Admin selling price & commission updated',
    product,
  });
});

module.exports = {
  getAllOrders,
  updateOrderStatus,
  getFarmersAndCharts,
  approveFarmer,
  rejectFarmer,
  addOrUpdatePriceChart,
  editPriceChart,
  deletePriceChart,
  getProductApprovals,
  approveProduct,
  rejectProduct,
  updateApprovedProductPrice,
};
