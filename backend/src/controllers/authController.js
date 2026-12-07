const bcrypt = require("bcryptjs");
const User = require("../models/userModel");
const Otp = require("../models/otpModel");
const Wallet = require("../models/walletModel");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { generateOtp, hashOtp } = require("../utils/otp");
const { sendOtpEmail } = require("../utils/email");
const { generateUniqueReferralCode } = require("../utils/referral");
const {
  USER_COOKIE_NAME,
  signToken,
  verifyToken,
  setAuthCookie,
  clearAuthCookie,
} = require("../utils/jwt");

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const sanitizeUser = (user) => ({
  _id: user._id,
  firstname: user.firstname,
  lastname: user.lastname,
  email: user.email,
  phone: user.phone,
  userImage: user.userImage || "",
  isFarmerApplyed: Boolean(user.isFarmerApplyed),
  isVerified: Boolean(user.isVerified),
  wallet: user.wallet || 0,
  referralCode: user.referralCode || null,
  hasPassword: Boolean(user.password),
  createdAt: user.createdAt,
});

const applyReferralBonus = async (newUser, referralCode) => {
  if (!referralCode) return false;
  const normalizedCode = referralCode.trim().toUpperCase();
  if (!normalizedCode) return false;

  const referrer = await User.findOne({ referralCode: normalizedCode });
  if (!referrer) return false;
  if (referrer._id.toString() === newUser._id.toString()) return false;
  if (
    referrer.redeemedUsers.some(
      (id) => id.toString() === newUser._id.toString(),
    )
  ) {
    return false;
  }

  await Wallet.findOneAndUpdate(
    { userId: referrer._id },
    {
      $inc: { balance: 200 },
      $push: {
        transactions: {
          amount: 200,
          type: "credit",
          description: `Referral bonus for inviting ${newUser.firstname} ${newUser.lastname}`,
          date: new Date(),
        },
      },
    },
    { upsert: true, new: true },
  );

  referrer.wallet = (referrer.wallet || 0) + 200;
  referrer.redeemedUsers.push(newUser._id);
  await referrer.save();

  await Wallet.findOneAndUpdate(
    { userId: newUser._id },
    {
      $inc: { balance: 200 },
      $push: {
        transactions: {
          amount: 200,
          type: "credit",
          description: "Welcome bonus for using referral code",
          date: new Date(),
        },
      },
    },
    { upsert: true, new: true },
  );

  newUser.wallet = (newUser.wallet || 0) + 200;
  newUser.referredBy = referrer._id;
  await newUser.save();

  return true;
};

const signup = asyncHandler(async (req, res) => {
  const { firstname, lastname, email, phone, password, referralCode } =
    req.body;

  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    throw new AppError(
      "An account with this email already exists",
      409,
      "EMAIL_EXISTS",
    );
  }

  const numericPhone = Number(phone);
  const existingPhone = await User.findOne({ phone: numericPhone });
  if (existingPhone) {
    throw new AppError(
      "An account with this phone number already exists",
      409,
      "PHONE_EXISTS",
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const otp = generateOtp();

  await Otp.findOneAndUpdate(
    { email, purpose: "signup" },
    {
      email,
      purpose: "signup",
      otpHash: hashOtp(otp),
      verified: false,
      attempts: 0,
      pendingUserData: {
        firstname,
        lastname,
        email,
        phone,
        passwordHash,
        referralCode: referralCode ? referralCode.trim().toUpperCase() : "",
      },
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const sent = await sendOtpEmail(email, otp, "signup");
  if (!sent) {
    throw new AppError(
      "Failed to send verification email. Please try again.",
      500,
      "EMAIL_FAILED",
    );
  }

  res.status(200).json({
    success: true,
    message: "Verification OTP sent to your email",
    email,
  });
});

const verifySignupOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const otpRecord = await Otp.findOne({ email, purpose: "signup" });
  if (!otpRecord || !otpRecord.pendingUserData) {
    throw new AppError(
      "OTP expired or not found. Please sign up again.",
      400,
      "OTP_EXPIRED",
    );
  }

  if (otpRecord.expiresAt < new Date()) {
    await Otp.deleteOne({ _id: otpRecord._id });
    throw new AppError(
      "OTP has expired. Please request a new one.",
      400,
      "OTP_EXPIRED",
    );
  }

  if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
    throw new AppError(
      "Too many invalid OTP attempts. Please resend OTP.",
      429,
      "OTP_LOCKED",
    );
  }

  if (hashOtp(otp) !== otpRecord.otpHash) {
    otpRecord.attempts += 1;
    await otpRecord.save();
    throw new AppError(
      "Invalid OTP. Please check and try again.",
      400,
      "INVALID_OTP",
    );
  }

  const pending = otpRecord.pendingUserData;

  const [dupEmail, dupPhone] = await Promise.all([
    User.findOne({ email: pending.email }),
    User.findOne({ phone: Number(pending.phone) }),
  ]);

  if (dupEmail) {
    await Otp.deleteOne({ _id: otpRecord._id });
    throw new AppError("Email already registered", 409, "EMAIL_EXISTS");
  }
  if (dupPhone) {
    await Otp.deleteOne({ _id: otpRecord._id });
    throw new AppError("Phone number already registered", 409, "PHONE_EXISTS");
  }

  const newUser = new User({
    firstname: pending.firstname,
    lastname: pending.lastname,
    email: pending.email,
    phone: Number(pending.phone),
    password: pending.passwordHash,
    referralCode: await generateUniqueReferralCode(),
  });
  await newUser.save();

  let referralSuccess = false;
  if (pending.referralCode) {
    referralSuccess = await applyReferralBonus(newUser, pending.referralCode);
  }

  await Otp.deleteOne({ _id: otpRecord._id });

  const token = signToken({ id: newUser._id.toString(), role: "user" });
  setAuthCookie(res, USER_COOKIE_NAME, token);

  res.status(201).json({
    success: true,
    message: "Account verified and created successfully",
    user: sanitizeUser(newUser),
    referralSuccess,
  });
});

const resendSignupOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const otpRecord = await Otp.findOne({ email, purpose: "signup" });
  if (!otpRecord || !otpRecord.pendingUserData) {
    throw new AppError(
      "No pending registration found. Please sign up again.",
      400,
      "NO_PENDING_SIGNUP",
    );
  }

  const elapsed = Date.now() - new Date(otpRecord.updatedAt).getTime();
  if (elapsed < RESEND_COOLDOWN_MS) {
    const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
    throw new AppError(
      `Please wait ${waitSeconds}s before requesting another OTP`,
      429,
      "RATE_LIMIT",
    );
  }

  const otp = generateOtp();
  otpRecord.otpHash = hashOtp(otp);
  otpRecord.attempts = 0;
  otpRecord.expiresAt = new Date(Date.now() + OTP_TTL_MS);
  await otpRecord.save();

  const sent = await sendOtpEmail(email, otp, "signup");
  if (!sent) {
    throw new AppError(
      "Failed to resend verification email",
      500,
      "EMAIL_FAILED",
    );
  }

  res.status(200).json({
    success: true,
    message: "A new OTP has been sent to your email",
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, isAdmin: false });
  if (!user) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  if (user.isBlocked) {
    throw new AppError(
      "Your account has been blocked by admin",
      403,
      "USER_BLOCKED",
    );
  }

  if (!user.password) {
    throw new AppError(
      "This account uses Google Sign-In. Please continue with Google or reset your password.",
      400,
      "GOOGLE_ACCOUNT_ONLY",
    );
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  const token = signToken({ id: user._id.toString(), role: "user" });
  setAuthCookie(res, USER_COOKIE_NAME, token);

  res.status(200).json({
    success: true,
    message: "Logged in successfully",
    user: sanitizeUser(user),
  });
});

const googleCallback = asyncHandler(async (req, res) => {
  const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")[0]
    .trim();
  if (!req.user) {
    return res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
  }

  const token = signToken({ id: req.user._id.toString(), role: "user" });
  setAuthCookie(res, USER_COOKIE_NAME, token);
  res.redirect(`${frontendUrl}/auth/google/success`);
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user ? sanitizeUser(req.user) : null,
  });
});

const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res, USER_COOKIE_NAME);
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email, isAdmin: false });
  if (!user) {
    throw new AppError(
      "No account found with this email address",
      404,
      "USER_NOT_FOUND",
    );
  }

  if (user.isBlocked) {
    throw new AppError("This account is blocked by admin", 403, "USER_BLOCKED");
  }

  const otp = generateOtp();
  await Otp.findOneAndUpdate(
    { email, purpose: "forgot_password" },
    {
      email,
      purpose: "forgot_password",
      otpHash: hashOtp(otp),
      verified: false,
      attempts: 0,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const sent = await sendOtpEmail(email, otp, "forgot_password");
  if (!sent) {
    throw new AppError("Failed to send reset OTP email", 500, "EMAIL_FAILED");
  }

  res.status(200).json({
    success: true,
    message: "Password reset OTP sent to your email",
    email,
  });
});

const verifyForgotPasswordOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const otpRecord = await Otp.findOne({ email, purpose: "forgot_password" });
  if (!otpRecord || otpRecord.expiresAt < new Date()) {
    if (otpRecord) await Otp.deleteOne({ _id: otpRecord._id });
    throw new AppError(
      "OTP expired or not found. Please request a new one.",
      400,
      "OTP_EXPIRED",
    );
  }

  if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
    throw new AppError(
      "Too many invalid OTP attempts. Please resend OTP.",
      429,
      "OTP_LOCKED",
    );
  }

  if (hashOtp(otp) !== otpRecord.otpHash) {
    otpRecord.attempts += 1;
    await otpRecord.save();
    throw new AppError("Invalid OTP. Please try again.", 400, "INVALID_OTP");
  }

  otpRecord.verified = true;
  await otpRecord.save();

  const resetToken = signToken(
    { email, otpId: otpRecord._id.toString(), purpose: "reset_password" },
    "10m",
  );

  res.status(200).json({
    success: true,
    message: "OTP verified. You can now set a new password.",
    resetToken,
  });
});

const resendForgotPasswordOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email, isAdmin: false });
  if (!user) {
    throw new AppError(
      "No account found with this email",
      404,
      "USER_NOT_FOUND",
    );
  }

  const existing = await Otp.findOne({ email, purpose: "forgot_password" });
  if (existing) {
    const elapsed = Date.now() - new Date(existing.updatedAt).getTime();
    if (elapsed < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      throw new AppError(
        `Please wait ${waitSeconds}s before requesting another OTP`,
        429,
        "RATE_LIMIT",
      );
    }
  }

  const otp = generateOtp();
  await Otp.findOneAndUpdate(
    { email, purpose: "forgot_password" },
    {
      email,
      purpose: "forgot_password",
      otpHash: hashOtp(otp),
      verified: false,
      attempts: 0,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const sent = await sendOtpEmail(email, otp, "forgot_password");
  if (!sent) {
    throw new AppError("Failed to resend OTP email", 500, "EMAIL_FAILED");
  }

  res.status(200).json({
    success: true,
    message: "Password reset OTP resent successfully",
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { email, resetToken, newPassword } = req.body;

  let decoded;
  try {
    decoded = verifyToken(resetToken);
  } catch {
    throw new AppError(
      "Reset link/session expired. Please verify OTP again.",
      400,
      "RESET_EXPIRED",
    );
  }

  if (decoded.purpose !== "reset_password" || decoded.email !== email) {
    throw new AppError(
      "Invalid password reset verification",
      400,
      "INVALID_RESET_TOKEN",
    );
  }

  const otpRecord = await Otp.findOne({
    _id: decoded.otpId,
    email,
    purpose: "forgot_password",
    verified: true,
  });

  if (!otpRecord || otpRecord.expiresAt < new Date()) {
    throw new AppError(
      "Reset verification expired. Please request a new OTP.",
      400,
      "OTP_EXPIRED",
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  const result = await User.updateOne(
    { email, isAdmin: false },
    { $set: { password: passwordHash } },
  );

  if (result.matchedCount === 0) {
    throw new AppError("User account not found", 404, "USER_NOT_FOUND");
  }

  await Otp.deleteOne({ _id: otpRecord._id });

  res.status(200).json({
    success: true,
    message: "Password reset successfully. You can now log in.",
  });
});

module.exports = {
  signup,
  verifySignupOtp,
  resendSignupOtp,
  login,
  googleCallback,
  getMe,
  logout,
  forgotPassword,
  verifyForgotPasswordOtp,
  resendForgotPasswordOtp,
  resetPassword,
};
