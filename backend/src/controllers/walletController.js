const crypto = require('crypto');
const Wallet = require('../models/walletModel');
const razorpayInstance = require('../config/razorpay');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getWallet = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 6, 1), 30);

  let wallet = await Wallet.findOne({ userId }).lean();
  if (!wallet) {
    const created = await Wallet.create({ userId, balance: 0, transactions: [] });
    wallet = created.toObject();
  }

  const sortedTransactions = [...(wallet.transactions || [])].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
  const totalTransactions = sortedTransactions.length;
  const totalPages = Math.ceil(totalTransactions / limit);
  const transactions = sortedTransactions.slice((page - 1) * limit, page * limit);

  res.status(200).json({
    success: true,
    balance: wallet.balance || 0,
    transactions,
    currentPage: page,
    totalPages,
    totalTransactions,
    referralCode: req.user.referralCode || null,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  });
});

const createWalletRazorpayOrder = asyncHandler(async (req, res) => {
  const { amount } = req.body;
  const rpOrder = await razorpayInstance.orders.create({
    amount: Math.round(amount * 100),
    currency: 'INR',
    receipt: `wallet_${Date.now()}`,
  });

  res.status(200).json({
    success: true,
    order: rpOrder,
  });
});

const verifyWalletRazorpayPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, description } = req.body;
  const userId = req.user._id;

  const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '');
  hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
  const generatedSignature = hmac.digest('hex');

  if (generatedSignature !== razorpay_signature) {
    throw new AppError('Invalid payment signature', 400, 'INVALID_SIGNATURE');
  }

  // Verify true captured amount directly from Razorpay order
  const rpOrder = await razorpayInstance.orders.fetch(razorpay_order_id);
  const verifiedAmount = Number(rpOrder.amount || 0) / 100;
  if (!verifiedAmount || verifiedAmount <= 0) {
    throw new AppError('Invalid payment amount verified from Razorpay', 400, 'INVALID_AMOUNT');
  }

  const existingTx = await Wallet.findOne({
    userId,
    'transactions.description': { $regex: razorpay_payment_id },
  });
  if (existingTx) {
    throw new AppError('This payment has already been credited', 409, 'DUPLICATE_PAYMENT');
  }

  const txDesc = `${description ? description.trim() + ' ' : 'Wallet top-up '}(#${razorpay_payment_id})`;

  const wallet = await Wallet.findOneAndUpdate(
    { userId },
    {
      $inc: { balance: verifiedAmount },
      $push: {
        transactions: {
          amount: verifiedAmount,
          type: 'credit',
          description: txDesc,
          date: new Date(),
        },
      },
    },
    { upsert: true, new: true }
  );

  res.status(200).json({
    success: true,
    message: `₹${verifiedAmount.toLocaleString()} added to your wallet!`,
    balance: wallet.balance,
  });
});

module.exports = {
  getWallet,
  createWalletRazorpayOrder,
  verifyWalletRazorpayPayment,
};
