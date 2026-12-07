const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const User = require('../models/userModel');
const Product = require('../models/productModel');
const Order = require('../models/orderModel');
const Coupon = require('../models/couponModel');
const Wallet = require('../models/walletModel');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const {
  ADMIN_COOKIE_NAME,
  signToken,
  setAuthCookie,
  clearAuthCookie,
} = require('../utils/jwt');

const VALID_SALE_STATUSES = ['pending', 'delivered', 'processing', 'shipping'];

const sanitizeAdmin = (admin) => ({
  _id: admin._id,
  firstname: admin.firstname,
  lastname: admin.lastname,
  email: admin.email,
  isAdmin: Boolean(admin.isAdmin),
});

const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await User.findOne({ email: email.toLowerCase(), isAdmin: true });

  if (!admin || !admin.password) {
    throw new AppError('Invalid admin credentials', 401, 'INVALID_CREDENTIALS');
  }

  const isMatch = await bcrypt.compare(password, admin.password);
  if (!isMatch) {
    throw new AppError('Invalid admin credentials', 401, 'INVALID_CREDENTIALS');
  }

  const token = signToken({ id: admin._id.toString(), role: 'admin' });
  setAuthCookie(res, ADMIN_COOKIE_NAME, token);

  res.status(200).json({
    success: true,
    message: 'Welcome back, Admin!',
    admin: sanitizeAdmin(admin),
  });
});

const adminLogout = asyncHandler(async (req, res) => {
  clearAuthCookie(res, ADMIN_COOKIE_NAME);
  res.status(200).json({ success: true, message: 'Admin logged out successfully' });
});

const getAdminMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    admin: sanitizeAdmin(req.admin),
  });
});

const getSalesTimeframeData = async (timeFrame) => {
  const now = new Date();
  let startDate;

  if (timeFrame === 'yearly') {
    startDate = new Date(now.getFullYear(), 0, 1);
  } else if (timeFrame === 'monthly') {
    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  } else {
    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }

  return Order.aggregate([
    {
      $match: {
        Status: { $in: VALID_SALE_STATUSES },
        createdOn: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: timeFrame === 'yearly' ? '%Y-%m' : '%Y-%m-%d',
            date: '$createdOn',
          },
        },
        totalSales: { $sum: '$finalAmount' },
        orderCount: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
};

const getDashboardStats = asyncHandler(async (req, res) => {
  const currentYearStart = new Date(new Date().getFullYear(), 0, 1);

  const [
    totalUsers,
    totalProducts,
    pendingFarmersCount,
    pendingProductsCount,
    orders,
    totalProductsAgg,
    monthlyData,
    orderStatusData,
    coupons,
    bestSellingProducts,
    bestSellingCategories,
    yearlySales,
    monthlySales,
    weeklySales,
  ] = await Promise.all([
    User.countDocuments({ isBlocked: false, isAdmin: false }),
    Product.countDocuments({ isblocked: false }),
    User.countDocuments({ isFarmerApplyed: true, isVerified: false }),
    Product.countDocuments({
      'adminApproval.status': 'pending',
      userId: { $ne: null },
    }),
    Order.find({ Status: { $in: VALID_SALE_STATUSES } })
      .select('finalAmount discount')
      .lean(),
    Order.aggregate([
      { $match: { Status: { $in: VALID_SALE_STATUSES } } },
      { $unwind: '$orderedItems' },
      { $group: { _id: null, totalQuantity: { $sum: '$orderedItems.quantity' } } },
    ]),
    Order.aggregate([
      {
        $match: {
          Status: { $in: VALID_SALE_STATUSES },
          createdOn: { $gte: currentYearStart },
        },
      },
      {
        $group: {
          _id: { $month: '$createdOn' },
          total: { $sum: '$finalAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $group: { _id: '$Status', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Coupon.find().lean(),
    Order.aggregate([
      { $match: { Status: { $in: VALID_SALE_STATUSES } } },
      { $unwind: '$orderedItems' },
      {
        $group: {
          _id: '$orderedItems.product',
          totalQuantity: { $sum: '$orderedItems.quantity' },
          totalRevenue: { $sum: { $multiply: ['$orderedItems.price', '$orderedItems.quantity'] } },
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productDetails',
        },
      },
      { $unwind: '$productDetails' },
      {
        $project: {
          productName: '$productDetails.productname',
          totalQuantity: 1,
          totalRevenue: 1,
          category: '$productDetails.category',
        },
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 10 },
    ]),
    Order.aggregate([
      { $match: { Status: { $in: VALID_SALE_STATUSES } } },
      { $unwind: '$orderedItems' },
      {
        $lookup: {
          from: 'products',
          localField: 'orderedItems.product',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category._id',
          categoryName: { $first: '$category.name' },
          totalQuantity: { $sum: '$orderedItems.quantity' },
          totalRevenue: { $sum: { $multiply: ['$orderedItems.price', '$orderedItems.quantity'] } },
        },
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 10 },
    ]),
    getSalesTimeframeData('yearly'),
    getSalesTimeframeData('monthly'),
    getSalesTimeframeData('weekly'),
  ]);

  const totalOrders = orders.length;
  const totalProductsSold = totalProductsAgg[0]?.totalQuantity || 0;
  const totalRevenue = orders.reduce((acc, o) => acc + (o.finalAmount || 0), 0);
  const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const monthlyStats = Array(12).fill(0);
  monthlyData.forEach((item) => {
    if (item._id >= 1 && item._id <= 12) {
      monthlyStats[item._id - 1] = item.total;
    }
  });

  const now = new Date();
  const activeCoupons = coupons.filter(
    (c) => c.isActive && now >= new Date(c.startOn) && now <= new Date(c.expireOn)
  ).length;

  const discountStats = orders.reduce(
    (acc, o) => {
      if (o.discount && o.discount > 0) {
        acc.totalDiscount += o.discount;
        acc.ordersWithDiscount += 1;
      }
      return acc;
    },
    { totalDiscount: 0, ordersWithDiscount: 0 }
  );

  const curMonth = yearlySales[yearlySales.length - 1]?.totalSales || 0;
  const prevMonth = yearlySales[yearlySales.length - 2]?.totalSales || 0;
  const monthOverMonthGrowth =
    prevMonth > 0 ? ((curMonth - prevMonth) / prevMonth) * 100 : 0;

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalProductsSold,
      totalRevenue,
      aov,
      activeCoupons,
      pendingFarmersCount,
      pendingProductsCount,
      monthOverMonthGrowth,
      discountStats,
      monthlyStats,
      orderStatusData,
      bestSellingProducts,
      bestSellingCategories,
      yearlySales,
      monthlySales,
      weeklySales,
    },
  });
});

const generateSalesReport = asyncHandler(async (req, res) => {
  const { reportType, startDate, endDate, format } = req.body;

  let startDateTime;
  let endDateTime = new Date();

  switch (reportType) {
    case 'daily': {
      startDateTime = new Date();
      startDateTime.setHours(0, 0, 0, 0);
      endDateTime.setHours(23, 59, 59, 999);
      break;
    }
    case 'weekly': {
      startDateTime = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      break;
    }
    case 'monthly': {
      startDateTime = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      break;
    }
    case 'yearly': {
      startDateTime = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
      break;
    }
    case 'custom': {
      if (!startDate || !endDate) {
        throw new AppError('Start date and end date are required for custom range', 400, 'DATES_REQUIRED');
      }
      startDateTime = new Date(startDate);
      endDateTime = new Date(endDate);
      if (Number.isNaN(startDateTime.getTime()) || Number.isNaN(endDateTime.getTime())) {
        throw new AppError('Invalid date format', 400, 'INVALID_DATES');
      }
      if (startDateTime > endDateTime) {
        throw new AppError('Start date cannot be after end date', 400, 'INVALID_DATE_RANGE');
      }
      endDateTime.setHours(23, 59, 59, 999);
      break;
    }
    default:
      throw new AppError('Invalid report type', 400, 'INVALID_REPORT_TYPE');
  }

  const orders = await Order.find({
    createdOn: { $gte: startDateTime, $lte: endDateTime },
    Status: { $in: VALID_SALE_STATUSES },
  })
    .populate('userId', 'firstname lastname email')
    .sort({ createdOn: -1 })
    .lean();

  if (!orders.length) {
    throw new AppError('No orders found for the selected date range', 404, 'NO_ORDERS');
  }

  let totalRevenue = 0;
  let totalDiscount = 0;
  const ordersByStatus = {};

  orders.forEach((order) => {
    totalRevenue += order.finalAmount || 0;
    totalDiscount += order.discount || 0;
    ordersByStatus[order.Status] = (ordersByStatus[order.Status] || 0) + 1;
  });

  if (format === 'pdf') {
    const doc = new PDFDocument({ margin: 45 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));

    const pdfBuffer = await new Promise((resolve) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      doc.fontSize(22).font('Helvetica-Bold').text('FARMERS LOGIN — SALES REPORT', { align: 'center' });
      doc.moveDown(0.5);
      doc
        .fontSize(10)
        .font('Helvetica')
        .text(`Report Type: ${reportType.toUpperCase()}`)
        .text(`Period: ${startDateTime.toLocaleDateString()} to ${endDateTime.toLocaleDateString()}`)
        .text(`Generated: ${new Date().toLocaleString()}`);
      doc.moveDown();

      doc.fontSize(13).font('Helvetica-Bold').text('Summary Metrics');
      doc
        .fontSize(10)
        .font('Helvetica')
        .text(`Total Orders: ${orders.length}`)
        .text(`Total Revenue: Rs. ${totalRevenue.toFixed(2)}`)
        .text(`Total Discounts: Rs. ${totalDiscount.toFixed(2)}`)
        .text(`Average Order Value: Rs. ${(totalRevenue / orders.length).toFixed(2)}`);
      doc.moveDown();

      doc.fontSize(13).font('Helvetica-Bold').text('Order Status Breakdown');
      Object.entries(ordersByStatus).forEach(([status, count]) => {
        doc.fontSize(10).font('Helvetica').text(`• ${status}: ${count}`);
      });
      doc.moveDown();

      doc.fontSize(13).font('Helvetica-Bold').text('Orders Detail');
      doc.moveDown(0.4);
      orders.slice(0, 60).forEach((o) => {
        const cust = o.userId ? `${o.userId.firstname} ${o.userId.lastname}` : 'Customer';
        doc
          .fontSize(9)
          .font('Helvetica')
          .text(
            `#${o.orderId.slice(-8)} | ${new Date(o.createdOn).toLocaleDateString()} | ${cust} | ${o.Status} | Rs. ${(o.finalAmount || 0).toFixed(2)}`
          );
      });

      doc.end();
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=sales-report-${reportType}.pdf`);
    return res.send(pdfBuffer);
  }

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Sales Report');
  sheet.columns = [
    { header: 'Date', key: 'date', width: 16 },
    { header: 'Order ID', key: 'orderId', width: 22 },
    { header: 'Customer', key: 'customer', width: 24 },
    { header: 'Email', key: 'email', width: 28 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Subtotal', key: 'amount', width: 14 },
    { header: 'Discount', key: 'discount', width: 14 },
    { header: 'Final Amount', key: 'finalAmount', width: 16 },
  ];

  orders.forEach((order) => {
    sheet.addRow({
      date: new Date(order.createdOn).toLocaleDateString(),
      orderId: order.orderId,
      customer: order.userId ? `${order.userId.firstname} ${order.userId.lastname}` : 'N/A',
      email: order.userId?.email || 'N/A',
      status: order.Status,
      amount: order.totalPrice,
      discount: order.discount || 0,
      finalAmount: order.finalAmount,
    });
  });

  sheet.addRow([]);
  sheet.addRow(['Total Orders', orders.length]);
  sheet.addRow(['Total Revenue', totalRevenue]);
  sheet.addRow(['Total Discounts', totalDiscount]);

  const buffer = await workbook.xlsx.writeBuffer();
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=sales-report-${reportType}.xlsx`);
  return res.send(buffer);
});

const getCustomers = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const filter = (req.query.filter || 'all').trim();
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const query = { isAdmin: false };
  if (filter === 'blocked') query.isBlocked = true;
  if (filter === 'active') query.isBlocked = false;
  if (filter === 'farmers') query.isVerified = true;

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { firstname: regex },
      { lastname: regex },
      { email: regex },
      { farmName: regex },
    ];
  }

  const [totalCustomers, customers] = await Promise.all([
    User.countDocuments(query),
    User.find(query)
      .select('-password')
      .sort({ createdOn: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    customers,
    currentPage: page,
    totalPages: Math.ceil(totalCustomers / limit),
    totalCustomers,
  });
});

const toggleBlockCustomer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user ID', 400, 'INVALID_ID');
  }

  const user = await User.findOne({ _id: id, isAdmin: false });
  if (!user) {
    throw new AppError('Customer not found', 404, 'USER_NOT_FOUND');
  }

  user.isBlocked = !user.isBlocked;
  await user.save();

  res.status(200).json({
    success: true,
    message: user.isBlocked ? 'Customer blocked successfully' : 'Customer unblocked successfully',
    customer: sanitizeAdmin(user).isAdmin ? null : { _id: user._id, isBlocked: user.isBlocked },
  });
});

const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdOn: -1 }).lean();
  res.status(200).json({ success: true, coupons });
});

const addCoupon = asyncHandler(async (req, res) => {
  const data = req.body;
  if (data.couponType.toLowerCase() === 'percentage' && data.offerPrice > 90) {
    throw new AppError('Percentage discount cannot exceed 90%', 400, 'INVALID_DISCOUNT');
  }
  if (data.couponType.toLowerCase() === 'fixed' && data.minimumPrice > 0 && data.offerPrice >= data.minimumPrice) {
    throw new AppError('Discount amount must be less than minimum purchase price', 400, 'INVALID_DISCOUNT');
  }

  try {
    const coupon = await Coupon.create({
      couponCode: data.couponCode,
      couponType: data.couponType,
      description: data.description,
      offerPrice: data.offerPrice,
      minimumPrice: data.minimumPrice,
      usageLimit: data.usageLimit,
      startOn: data.startOn,
      expireOn: data.expireOn,
      isActive: data.isActive ?? true,
    });

    res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      coupon,
    });
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError('Coupon code already exists. Please use a different code.', 409, 'DUPLICATE_COUPON');
    }
    throw err;
  }
});

const toggleCouponStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid coupon ID', 400, 'INVALID_ID');
  }

  const coupon = await Coupon.findById(id);
  if (!coupon) {
    throw new AppError('Coupon not found', 404, 'COUPON_NOT_FOUND');
  }

  coupon.isActive = !coupon.isActive;
  await coupon.save();

  res.status(200).json({
    success: true,
    message: coupon.isActive ? 'Coupon activated' : 'Coupon deactivated',
    coupon,
  });
});

const getAdminWallet = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 30);
  const skip = (page - 1) * limit;

  const targetUserId = process.env.ADMIN_USER_ID || req.admin._id;
  let adminWallet = await Wallet.findOne({ userId: targetUserId });

  if (!adminWallet) {
    adminWallet = await Wallet.create({
      userId: targetUserId,
      balance: 0,
      transactions: [],
    });
  }

  const sortedTransactions = [...adminWallet.transactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
  const totalTransactions = sortedTransactions.length;

  res.status(200).json({
    success: true,
    wallet: {
      _id: adminWallet._id,
      balance: adminWallet.balance || 0,
      transactions: sortedTransactions.slice(skip, skip + limit),
    },
    currentPage: page,
    totalPages: Math.ceil(totalTransactions / limit),
    totalTransactions,
  });
});

module.exports = {
  adminLogin,
  adminLogout,
  getAdminMe,
  getDashboardStats,
  generateSalesReport,
  getCustomers,
  toggleBlockCustomer,
  getCoupons,
  addCoupon,
  toggleCouponStatus,
  getAdminWallet,
};
