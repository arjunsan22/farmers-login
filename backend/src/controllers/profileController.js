const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/userModel');
const Address = require('../models/addressModel');
const Otp = require('../models/otpModel');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { generateOtp, hashOtp } = require('../utils/otp');
const { sendOtpEmail } = require('../utils/email');
const { signToken, verifyToken } = require('../utils/jwt');

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const sanitizeUser = (user) => ({
  _id: user._id,
  firstname: user.firstname,
  lastname: user.lastname,
  email: user.email,
  phone: user.phone,
  userImage: user.userImage || '',
  farmName: user.farmName || '',
  location: user.location || '',
  district: user.district || '',
  yearsOfExperience: user.yearsOfExperience ?? null,
  certificate: user.certificate || '',
  isFarmerApplyed: Boolean(user.isFarmerApplyed),
  isVerified: Boolean(user.isVerified),
  wallet: user.wallet || 0,
  referralCode: user.referralCode || null,
  hasPassword: Boolean(user.password),
  createdAt: user.createdAt,
});

const getProfile = asyncHandler(async (req, res) => {
  const [user, addresses] = await Promise.all([
    User.findById(req.user._id),
    Address.find({ userId: req.user._id, is_blocked: false }).sort({ createdAt: -1 }).lean(),
  ]);

  res.status(200).json({
    success: true,
    user: sanitizeUser(user),
    addresses,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { firstname, lastname, phone } = req.body;
  const userId = req.user._id;

  const updateData = { firstname, lastname };

  if (phone) {
    const numPhone = Number(phone);
    const existingPhone = await User.findOne({ phone: numPhone, _id: { $ne: userId } });
    if (existingPhone) {
      throw new AppError('This phone number is already registered to another account', 409, 'PHONE_EXISTS');
    }
    updateData.phone = numPhone;
  }

  if (req.file && req.file.path) {
    updateData.userImage = req.file.path;
  }

  const updated = await User.findByIdAndUpdate(userId, updateData, { new: true });
  if (!updated) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: sanitizeUser(updated),
  });
});

const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ userId: req.user._id, is_blocked: false })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({ success: true, addresses });
});

const addAddress = asyncHandler(async (req, res) => {
  const address = await Address.create({
    userId: req.user._id,
    ...req.body,
  });

  res.status(201).json({
    success: true,
    message: 'Address added successfully',
    address,
  });
});

const updateAddress = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid address ID', 400, 'INVALID_ID');
  }

  const address = await Address.findOneAndUpdate(
    { _id: id, userId: req.user._id, is_blocked: false },
    req.body,
    { new: true, runValidators: true }
  );

  if (!address) {
    throw new AppError('Address not found', 404, 'ADDRESS_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Address updated successfully',
    address,
  });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid address ID', 400, 'INVALID_ID');
  }

  const address = await Address.findOneAndUpdate(
    { _id: id, userId: req.user._id },
    { is_blocked: true },
    { new: true }
  );

  if (!address) {
    throw new AppError('Address not found', 404, 'ADDRESS_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Address removed successfully',
  });
});

const sendSecurityOtp = (purpose) =>
  asyncHandler(async (req, res) => {
    const email = req.user.email;
    const existing = await Otp.findOne({ email, purpose });
    if (existing) {
      const elapsed = Date.now() - new Date(existing.updatedAt).getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        const wait = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        throw new AppError(`Please wait ${wait}s before requesting another OTP`, 429, 'RATE_LIMIT');
      }
    }

    const otp = generateOtp();
    await Otp.findOneAndUpdate(
      { email, purpose },
      {
        email,
        purpose,
        otpHash: hashOtp(otp),
        verified: false,
        attempts: 0,
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const sent = await sendOtpEmail(email, otp, purpose);
    if (!sent) {
      throw new AppError('Failed to send OTP email', 500, 'EMAIL_FAILED');
    }

    res.status(200).json({
      success: true,
      message: `OTP sent to ${email}`,
    });
  });

const verifySecurityOtp = (purpose) =>
  asyncHandler(async (req, res) => {
    const email = req.user.email;
    const { otp } = req.body;

    const record = await Otp.findOne({ email, purpose });
    if (!record || record.expiresAt < new Date()) {
      if (record) await Otp.deleteOne({ _id: record._id });
      throw new AppError('OTP expired or not found. Please request a new one.', 400, 'OTP_EXPIRED');
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      throw new AppError('Too many invalid OTP attempts. Please resend OTP.', 429, 'OTP_LOCKED');
    }

    if (hashOtp(otp) !== record.otpHash) {
      record.attempts += 1;
      await record.save();
      throw new AppError('Invalid OTP. Please try again.', 400, 'INVALID_OTP');
    }

    record.verified = true;
    await record.save();

    const changeToken = signToken(
      { userId: req.user._id.toString(), otpId: record._id.toString(), purpose },
      '10m'
    );

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      changeToken,
    });
  });

const confirmNewEmail = asyncHandler(async (req, res) => {
  const { newEmail, changeToken } = req.body;

  let decoded;
  try {
    decoded = verifyToken(changeToken);
  } catch {
    throw new AppError('Verification expired. Please verify OTP again.', 400, 'TOKEN_EXPIRED');
  }

  if (decoded.purpose !== 'change_email' || decoded.userId !== req.user._id.toString()) {
    throw new AppError('Invalid email change verification', 400, 'INVALID_TOKEN');
  }

  const record = await Otp.findOne({
    _id: decoded.otpId,
    purpose: 'change_email',
    verified: true,
  });

  if (!record || record.expiresAt < new Date()) {
    throw new AppError('OTP verification expired. Please try again.', 400, 'OTP_EXPIRED');
  }

  if (newEmail === req.user.email) {
    throw new AppError('New email must be different from your current email', 400, 'SAME_EMAIL');
  }

  const existingEmail = await User.findOne({ email: newEmail, _id: { $ne: req.user._id } });
  if (existingEmail) {
    throw new AppError('This email is already in use by another account', 409, 'EMAIL_EXISTS');
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { email: newEmail } },
    { new: true }
  );

  await Otp.deleteOne({ _id: record._id });

  res.status(200).json({
    success: true,
    message: 'Email updated successfully',
    user: sanitizeUser(updated),
  });
});

const confirmNewPassword = asyncHandler(async (req, res) => {
  const { changeToken, newPassword } = req.body;

  let decoded;
  try {
    decoded = verifyToken(changeToken);
  } catch {
    throw new AppError('Verification expired. Please verify OTP again.', 400, 'TOKEN_EXPIRED');
  }

  if (decoded.purpose !== 'change_password' || decoded.userId !== req.user._id.toString()) {
    throw new AppError('Invalid password change verification', 400, 'INVALID_TOKEN');
  }

  const record = await Otp.findOne({
    _id: decoded.otpId,
    purpose: 'change_password',
    verified: true,
  });

  if (!record || record.expiresAt < new Date()) {
    throw new AppError('OTP verification expired. Please try again.', 400, 'OTP_EXPIRED');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await User.updateOne({ _id: req.user._id }, { $set: { password: passwordHash } });
  await Otp.deleteOne({ _id: record._id });

  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
  });
});

module.exports = {
  getProfile,
  updateProfile,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  sendChangeEmailOtp: sendSecurityOtp('change_email'),
  verifyChangeEmailOtp: verifySecurityOtp('change_email'),
  confirmNewEmail,
  sendChangePasswordOtp: sendSecurityOtp('change_password'),
  verifyChangePasswordOtp: verifySecurityOtp('change_password'),
  confirmNewPassword,
};
