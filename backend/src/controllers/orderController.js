const crypto = require('crypto');
const mongoose = require('mongoose');
const PDFDocument = require('pdfkit');
const Order = require('../models/orderModel');
const Product = require('../models/productModel');
const Wallet = require('../models/walletModel');
const Cart = require('../models/cartModel');
const razorpayInstance = require('../config/razorpay');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { distributePaymentToOwners } = require('../services/orderPricingService');

const CANCELLABLE_STATUSES = new Set(['pending', 'processing', 'shipping', 'payment_pending']);

const getOrderHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 20);
  const skip = (page - 1) * limit;

  const [totalOrders, orders] = await Promise.all([
    Order.countDocuments({ userId }),
    Order.find({ userId })
      .populate({
        path: 'orderedItems.product',
        select: 'productname productImage unit salePrice userId',
        populate: {
          path: 'userId',
          select: 'firstname lastname farmName location district',
        },
      })
      .populate('address')
      .sort({ createdOn: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    orders,
    currentPage: page,
    totalPages: Math.ceil(totalOrders / limit),
    totalOrders,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  });
});

const cancelOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400, 'INVALID_ID');
  }

  const order = await Order.findOne({ _id: orderId, userId: req.user._id });
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  if (!CANCELLABLE_STATUSES.has(order.Status)) {
    throw new AppError(
      `Order cannot be cancelled when status is '${order.Status}'`,
      400,
      'INVALID_STATUS_TRANSITION'
    );
  }

  const wasPaymentPending = order.Status === 'payment_pending';
  order.Status = 'cancelled';
  await order.save();

  if (!wasPaymentPending) {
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
              description: `Refund for cancelled order #${order.orderId.slice(-6)}`,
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
    message: wasPaymentPending
      ? 'Pending order cancelled'
      : 'Order cancelled and refund processed to your wallet',
    order,
  });
});

const returnOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { returnReason } = req.body;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400, 'INVALID_ID');
  }

  const order = await Order.findOne({ _id: orderId, userId: req.user._id });
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  if (order.Status !== 'delivered') {
    throw new AppError(
      'Only delivered orders can be returned',
      400,
      'INVALID_STATUS_TRANSITION'
    );
  }

  order.Status = 'return request';
  order.orderedItems.forEach((item) => {
    item.returnReason = returnReason;
  });
  await order.save();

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
            description: `Return refund for order #${order.orderId.slice(-6)}`,
            date: new Date(),
          },
        },
      },
      { upsert: true }
    );
  }

  res.status(200).json({
    success: true,
    message: 'Return request submitted and refund credited to your wallet',
    order,
  });
});

const downloadInvoice = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400, 'INVALID_ID');
  }

  const order = await Order.findOne({ _id: orderId, userId: req.user._id })
    .populate('orderedItems.product', 'productname')
    .populate('address')
    .populate('userId', 'firstname lastname email')
    .lean();

  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  const filename = `invoice-${order.orderId.slice(-8)}.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  doc.pipe(res);

  doc.rect(0, 0, doc.page.width, 130).fill('#059669');
  doc
    .fillColor('#FFFFFF')
    .fontSize(26)
    .font('Helvetica-Bold')
    .text('INVOICE', 40, 35)
    .fontSize(11)
    .font('Helvetica')
    .text(`Order ID: ${order.orderId.slice(-8).toUpperCase()}`, 40, 72)
    .text(`Order Date: ${new Date(order.createdOn).toLocaleDateString()}`, 40, 90);

  doc
    .fontSize(15)
    .font('Helvetica-Bold')
    .text('FARMERS LOGIN', 360, 35)
    .fontSize(10)
    .font('Helvetica')
    .text('Direct Farm-to-Home Marketplace', 360, 56)
    .text('Kottayam, Kerala, India', 360, 72)
    .text('Email: arjsan2476@gmail.com', 360, 88);

  doc.rect(0, 130, doc.page.width, 28).fill('#064e3b');
  doc
    .fillColor('#FFFFFF')
    .fontSize(11)
    .font('Helvetica-Bold')
    .text(`Order Status: ${order.Status.toUpperCase()}   |   Payment: ${order.paymentMethod.toUpperCase()}`, 40, 138);

  doc.fillColor('#059669').fontSize(13).text('SHIPPING DETAILS', 40, 180);
  doc.rect(40, 200, 270, 95).lineWidth(1).stroke('#e2e8f0');

  const addr = order.address || {};
  doc
    .fillColor('#1e293b')
    .fontSize(10)
    .font('Helvetica')
    .text(addr.name || `${order.userId?.firstname || ''} ${order.userId?.lastname || ''}`, 50, 212)
    .text(`${addr.Houseno || ''} ${addr.StreetMark || ''}`.trim() || 'N/A', 50, 230)
    .text(`${addr.city || ''}, ${addr.state || ''}`.trim() || 'N/A', 50, 248)
    .text(`PIN: ${addr.pincode || 'N/A'}`, 50, 266)
    .text(`Phone: ${addr.Phone || 'N/A'}`, 50, 282);

  const tableTop = 320;
  doc.rect(40, tableTop, doc.page.width - 80, 28).fill('#f1f5f9');
  doc
    .fillColor('#0f172a')
    .fontSize(10)
    .font('Helvetica-Bold')
    .text('ITEM', 50, tableTop + 9)
    .text('QTY', 300, tableTop + 9)
    .text('PRICE', 390, tableTop + 9)
    .text('TOTAL', 480, tableTop + 9);

  let y = tableTop + 36;
  order.orderedItems.forEach((item, index) => {
    if (y > doc.page.height - 180) {
      doc.addPage();
      y = 50;
    }
    if (index % 2 === 0) {
      doc.rect(40, y - 5, doc.page.width - 80, 24).fill('#f8fafc');
    }
    const name = item.product?.productname || 'Farm Product';
    const qtyLabel = `${item.quantity}${item.unit ? ' ' + item.unit : ''}`;
    doc
      .fillColor('#1e293b')
      .fontSize(10)
      .font('Helvetica')
      .text(name, 50, y, { width: 240 })
      .text(qtyLabel, 300, y)
      .text(`Rs. ${Number(item.price || 0).toLocaleString()}`, 390, y)
      .text(`Rs. ${Number((item.price || 0) * item.quantity).toLocaleString()}`, 480, y);
    y += 24;
  });

  const summaryY = y + 20;
  doc.rect(340, summaryY, 215, 100).fill('#f1f5f9');
  doc
    .fillColor('#0f172a')
    .fontSize(11)
    .font('Helvetica-Bold')
    .text('Price Summary', 352, summaryY + 10)
    .font('Helvetica')
    .fontSize(10)
    .text('Subtotal:', 352, summaryY + 34)
    .text(`Rs. ${Number(order.totalPrice || 0).toLocaleString()}`, 460, summaryY + 34)
    .text('Discount:', 352, summaryY + 52)
    .text(`Rs. ${Number(order.discount || 0).toLocaleString()}`, 460, summaryY + 52)
    .font('Helvetica-Bold')
    .fontSize(11)
    .text('Final Amount:', 352, summaryY + 74)
    .fillColor('#059669')
    .text(`Rs. ${Number(order.finalAmount || 0).toLocaleString()}`, 460, summaryY + 74);

  doc.end();
});

const checkStockAvailability = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400, 'INVALID_ID');
  }

  const order = await Order.findOne({ _id: orderId, userId: req.user._id }).populate(
    'orderedItems.product'
  );
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  for (const item of order.orderedItems) {
    const product = item.product;
    if (!product || product.isblocked) {
      throw new AppError('Some products in this order are no longer available', 400, 'UNAVAILABLE');
    }
    if (product.quantity < item.quantity) {
      throw new AppError(
        `Insufficient stock for ${product.productname}: ${product.quantity} available, ${item.quantity} requested`,
        400,
        'OUT_OF_STOCK'
      );
    }
  }

  res.status(200).json({ success: true, message: 'All products are available' });
});

const createRazorpayRetryOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400, 'INVALID_ID');
  }

  const order = await Order.findOne({ _id: orderId, userId: req.user._id });
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }
  if (order.Status !== 'payment_pending') {
    throw new AppError('This order does not require payment retry', 400, 'INVALID_STATUS');
  }

  const rpOrder = await razorpayInstance.orders.create({
    amount: Math.round(order.finalAmount * 100),
    currency: 'INR',
    receipt: order.orderId,
  });

  res.status(200).json({
    success: true,
    orderId: rpOrder.id,
    amount: rpOrder.amount,
    currency: rpOrder.currency,
  });
});

const verifyRetryPayment = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400, 'INVALID_ID');
  }

  const order = await Order.findOne({ _id: orderId, userId: req.user._id });
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }
  if (order.Status !== 'payment_pending') {
    throw new AppError('Order payment already settled', 400, 'ALREADY_PAID');
  }

  const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '');
  hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
  const digest = hmac.digest('hex');

  if (digest !== razorpay_signature) {
    throw new AppError('Invalid Razorpay signature', 400, 'INVALID_SIGNATURE');
  }

  for (const item of order.orderedItems) {
    const product = await Product.findById(item.product);
    if (!product || product.isblocked || product.quantity < item.quantity) {
      throw new AppError(
        `Insufficient stock for ${product ? product.productname : 'product'}`,
        400,
        'OUT_OF_STOCK'
      );
    }
  }

  for (const item of order.orderedItems) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { quantity: -item.quantity } }
    );
  }

  await Cart.updateOne({ userId: order.userId }, { $set: { items: [] } });

  order.Status = 'pending';
  order.paymentMethod = 'razorpay';
  order.paymentStatus = 'completed';
  order.razorpayOrderId = razorpay_order_id;
  order.razorpayPaymentId = razorpay_payment_id;
  order.razorpaySignature = razorpay_signature;
  await order.save();

  await distributePaymentToOwners(order);

  res.status(200).json({
    success: true,
    message: 'Payment verified and order confirmed!',
    order,
  });
});

module.exports = {
  getOrderHistory,
  cancelOrder,
  returnOrder,
  downloadInvoice,
  checkStockAvailability,
  createRazorpayRetryOrder,
  verifyRetryPayment,
};
