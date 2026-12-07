const crypto = require('crypto');
const mongoose = require('mongoose');
const Address = require('../models/addressModel');
const Cart = require('../models/cartModel');
const Coupon = require('../models/couponModel');
const Order = require('../models/orderModel');
const Product = require('../models/productModel');
const Wallet = require('../models/walletModel');
const razorpayInstance = require('../config/razorpay');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const {
  getValidatedCartForCheckout,
  evaluateCoupon,
  distributePaymentToOwners,
} = require('../services/orderPricingService');

const getCheckoutSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  const [cartData, addresses, wallet, availableCoupons] = await Promise.all([
    getValidatedCartForCheckout(userId),
    Address.find({ userId, is_blocked: false }).sort({ createdAt: -1 }).lean(),
    Wallet.findOne({ userId }).lean(),
    Coupon.find({
      isActive: true,
      startOn: { $lte: now },
      expireOn: { $gt: now },
    })
      .sort({ offerPrice: -1 })
      .lean(),
  ]);

  const codAllowed = !cartData.hasUserProducts && cartData.cartTotal <= 1000;

  res.status(200).json({
    success: true,
    products: cartData.items,
    cartTotal: cartData.cartTotal,
    hasUserProducts: cartData.hasUserProducts,
    outOfStock: cartData.outOfStock,
    addresses,
    walletBalance: wallet ? wallet.balance : 0,
    availableCoupons,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    paymentMethods: {
      cod: codAllowed,
      wallet: Boolean(wallet && wallet.balance >= cartData.cartTotal),
      razorpay: Boolean(process.env.RAZORPAY_KEY_ID),
    },
  });
});

const applyCoupon = asyncHandler(async (req, res) => {
  const { couponCode } = req.body;
  const { cartTotal } = await getValidatedCartForCheckout(req.user._id);
  const { coupon, discount, finalTotal } = await evaluateCoupon(
    couponCode,
    req.user._id,
    cartTotal
  );

  res.status(200).json({
    success: true,
    couponCode: coupon.couponCode,
    originalTotal: cartTotal,
    discount,
    finalTotal,
    message: `Coupon applied! ₹${discount.toFixed(2)} off.`,
  });
});

const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { couponCode } = req.body || {};
  const { cartTotal, outOfStock } = await getValidatedCartForCheckout(req.user._id);

  if (outOfStock.length > 0) {
    const names = outOfStock
      .map((p) => `${p.name} (Available: ${p.available}, Requested: ${p.requested})`)
      .join(', ');
    throw new AppError(`Out of stock: ${names}`, 400, 'OUT_OF_STOCK');
  }

  const { finalTotal } = await evaluateCoupon(couponCode, req.user._id, cartTotal);
  if (finalTotal <= 0) {
    throw new AppError('Order total must be greater than ₹0 for Razorpay', 400, 'INVALID_AMOUNT');
  }

  const rpOrder = await razorpayInstance.orders.create({
    amount: Math.round(finalTotal * 100),
    currency: 'INR',
    receipt: `rcpt_${Date.now()}`,
  });

  res.status(200).json({
    success: true,
    order: rpOrder,
    amount: finalTotal,
  });
});

const placeOrder = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const {
    addressId,
    paymentMethod,
    couponCode,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    payment_status,
    payment_error,
  } = req.body;

  const addressDoc = await Address.findOne({ _id: addressId, userId, is_blocked: false });
  if (!addressDoc) {
    throw new AppError('Selected delivery address not found', 404, 'ADDRESS_NOT_FOUND');
  }

  const { items, cartTotal, hasUserProducts, outOfStock } =
    await getValidatedCartForCheckout(userId);

  if (outOfStock.length > 0) {
    const msg = outOfStock
      .map((p) => `${p.name} (Available: ${p.available}, Requested: ${p.requested})`)
      .join(', ');
    throw new AppError(`Some products are out of stock: ${msg}`, 400, 'OUT_OF_STOCK');
  }

  const { coupon, discount, finalTotal } = await evaluateCoupon(
    couponCode,
    userId,
    cartTotal
  );

  if (paymentMethod === 'cod') {
    if (hasUserProducts) {
      throw new AppError(
        'Cash on Delivery is not available for farmer products. Please use Wallet or Online Payment.',
        400,
        'COD_NOT_ALLOWED'
      );
    }
    if (finalTotal > 1000) {
      throw new AppError(
        'Cash on Delivery is not available for orders above ₹1,000',
        400,
        'COD_RESTRICTED'
      );
    }
  }

  const orderedItems = items.map((item) => ({
    product: item._id,
    quantity: item.quantity,
    price: item.salePrice,
    unit: item.unit,
  }));

  if (paymentMethod === 'razorpay' && payment_status === 'failed') {
    const failedOrder = await Order.create({
      userId,
      orderedItems,
      totalPrice: cartTotal,
      discount,
      finalAmount: finalTotal,
      address: addressDoc._id,
      paymentMethod: 'razorpay',
      couponApplied: Boolean(coupon),
      couponCode: coupon ? coupon.couponCode : null,
      Status: 'payment_pending',
      paymentStatus: 'failed',
      paymentDetails: {
        error: payment_error || 'Payment cancelled or failed',
        status: 'failed',
      },
    });

    return res.status(200).json({
      success: true,
      orderId: failedOrder._id,
      status: 'payment_pending',
      message: 'Order saved with payment pending. You can retry payment from Order History.',
    });
  }

  if (paymentMethod === 'razorpay') {
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new AppError('Incomplete Razorpay payment details', 400, 'PAYMENT_INCOMPLETE');
    }

    const existingPaid = await Order.findOne({ razorpayPaymentId: razorpay_payment_id });
    if (existingPaid) {
      throw new AppError('Duplicate Razorpay payment reference', 409, 'DUPLICATE_PAYMENT');
    }

    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '');
    hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const generatedSignature = hmac.digest('hex');

    if (generatedSignature !== razorpay_signature) {
      const pendingOrder = await Order.create({
        userId,
        orderedItems,
        totalPrice: cartTotal,
        discount,
        finalAmount: finalTotal,
        address: addressDoc._id,
        paymentMethod: 'razorpay',
        couponApplied: Boolean(coupon),
        couponCode: coupon ? coupon.couponCode : null,
        Status: 'payment_pending',
        paymentStatus: 'failed',
        paymentDetails: {
          error: 'Signature verification failed',
          status: 'failed',
        },
      });
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed',
        orderId: pendingOrder._id,
        status: 'payment_pending',
      });
    }
  }

  if (paymentMethod === 'wallet') {
    const debitedWallet = await Wallet.findOneAndUpdate(
      { userId, balance: { $gte: finalTotal } },
      {
        $inc: { balance: -finalTotal },
        $push: {
          transactions: {
            amount: finalTotal,
            type: 'debit',
            description: 'Order payment',
            date: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!debitedWallet) {
      throw new AppError('Insufficient wallet balance', 400, 'INSUFFICIENT_BALANCE');
    }
  }

  const order = await Order.create({
    userId,
    orderedItems,
    totalPrice: cartTotal,
    discount,
    finalAmount: finalTotal,
    address: addressDoc._id,
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'completed',
    couponApplied: Boolean(coupon),
    couponCode: coupon ? coupon.couponCode : null,
    Status: 'pending',
    ...(paymentMethod === 'razorpay'
      ? { razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature }
      : {}),
  });

  if (coupon) {
    const usage = coupon.userUsage.find((u) => u.userId.toString() === userId.toString());
    if (usage) {
      usage.usageCount += 1;
    } else {
      coupon.userUsage.push({ userId, usageCount: 1 });
    }
    await coupon.save();
  }

  const bulkStockOps = items.map((item) => ({
    updateOne: {
      filter: { _id: item._id, quantity: { $gte: item.quantity } },
      update: { $inc: { quantity: -item.quantity } },
    },
  }));

  await Promise.all([
    Product.bulkWrite(bulkStockOps),
    Cart.updateOne({ userId }, { $set: { items: [] } }),
    distributePaymentToOwners(order),
  ]);

  res.status(201).json({
    success: true,
    orderId: order._id,
    status: order.Status,
    message: 'Order placed successfully!',
  });
});

const getOrderSuccess = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400, 'INVALID_ID');
  }

  const order = await Order.findOne({ _id: orderId, userId: req.user._id })
    .populate('orderedItems.product', 'productname productImage unit')
    .populate('address')
    .lean();

  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    order,
  });
});

module.exports = {
  getCheckoutSummary,
  applyCoupon,
  createRazorpayOrder,
  placeOrder,
  getOrderSuccess,
};
