const mongoose = require('mongoose');
const Chat = require('../models/chatModel');
const Order = require('../models/orderModel');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getChats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const chats = await Chat.find({ $or: [{ buyer: userId }, { seller: userId }] })
    .populate('buyer', 'firstname lastname userImage')
    .populate('seller', 'firstname lastname userImage farmName')
    .populate('orderId', 'orderId Status finalAmount createdOn')
    .sort({ updatedAt: -1 })
    .lean();

  res.status(200).json({ success: true, chats });
});

const getOrCreateChatForOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400, 'INVALID_ID');
  }

  const order = await Order.findById(orderId).populate({
    path: 'orderedItems.product',
    select: 'userId productname',
  });

  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  const farmerItem = order.orderedItems.find((item) => item.product && item.product.userId);
  if (!farmerItem) {
    throw new AppError(
      'Direct farmer chat is only available for orders containing farmer products',
      400,
      'NO_FARMER_IN_ORDER'
    );
  }

  const seller = farmerItem.product.userId;
  const buyer = order.userId;
  const uid = req.user._id.toString();

  if (uid !== buyer.toString() && uid !== seller.toString()) {
    throw new AppError('Unauthorized to access chat for this order', 403, 'FORBIDDEN');
  }

  let chat = await Chat.findOne({ orderId, buyer, seller });
  if (!chat) {
    chat = await Chat.create({ orderId, buyer, seller, messages: [] });
  }

  res.status(200).json({
    success: true,
    chatId: chat._id,
  });
});

const getChatById = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(chatId)) {
    throw new AppError('Invalid chat ID', 400, 'INVALID_ID');
  }

  const chat = await Chat.findById(chatId)
    .populate('buyer', 'firstname lastname userImage')
    .populate('seller', 'firstname lastname userImage farmName')
    .populate('orderId', 'orderId Status finalAmount')
    .populate('messages.sender', 'firstname lastname userImage')
    .lean();

  if (!chat) {
    throw new AppError('Chat not found', 404, 'CHAT_NOT_FOUND');
  }

  const uid = req.user._id.toString();
  if (chat.buyer._id.toString() !== uid && chat.seller._id.toString() !== uid) {
    throw new AppError('You are not a participant in this chat', 403, 'FORBIDDEN');
  }

  res.status(200).json({
    success: true,
    chat,
  });
});

const postMessage = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const { text } = req.body;

  if (!mongoose.Types.ObjectId.isValid(chatId)) {
    throw new AppError('Invalid chat ID', 400, 'INVALID_ID');
  }

  const chat = await Chat.findById(chatId);
  if (!chat) {
    throw new AppError('Chat not found', 404, 'CHAT_NOT_FOUND');
  }

  const uid = req.user._id.toString();
  if (chat.buyer.toString() !== uid && chat.seller.toString() !== uid) {
    throw new AppError('You are not authorized to send messages in this chat', 403, 'FORBIDDEN');
  }

  chat.messages.push({ sender: req.user._id, text, sentAt: new Date() });
  await chat.save();

  const savedMsg = chat.messages[chat.messages.length - 1];
  const payload = {
    _id: savedMsg._id,
    chatId: chat._id.toString(),
    sender: {
      _id: req.user._id.toString(),
      firstname: req.user.firstname,
      lastname: req.user.lastname,
      userImage: req.user.userImage || '',
    },
    text: savedMsg.text,
    sentAt: savedMsg.sentAt,
  };

  const io = req.app.get('io');
  if (io) {
    io.to(chatId).emit('newMessage', payload);
  }

  res.status(201).json({
    success: true,
    message: payload,
  });
});

module.exports = {
  getChats,
  getOrCreateChatForOrder,
  getChatById,
  postMessage,
};
