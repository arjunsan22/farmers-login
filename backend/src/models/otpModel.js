const mongoose = require('mongoose');
const { Schema } = mongoose;

const otpSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    purpose: {
      type: String,
      enum: ['signup', 'forgot_password', 'change_email', 'change_password'],
      required: true,
    },
    otpHash: { type: String, required: true },
    verified: { type: Boolean, default: false },
    attempts: { type: Number, default: 0 },
    pendingUserData: {
      firstname: String,
      lastname: String,
      email: String,
      phone: String,
      passwordHash: String,
      referralCode: String,
    },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

otpSchema.index({ email: 1, purpose: 1 });

module.exports = mongoose.model('Otp', otpSchema);
