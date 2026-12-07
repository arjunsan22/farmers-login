const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    firstname: { type: String, required: true, trim: true },
    lastname: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: Number, required: false, unique: true, sparse: true, default: null },
    password: { type: String, required: false },
    userImage: { type: String, default: '' },
    googleId: { type: String },
    isBlocked: { type: Boolean, default: false },
    isAdmin: { type: Boolean, default: false },
    farmName: { type: String, trim: true },
    location: { type: String, trim: true },
    district: { type: String, trim: true },
    yearsOfExperience: { type: Number },
    certificate: { type: String },
    isFarmerApplyed: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    cart: [{ type: Schema.Types.ObjectId, ref: 'Cart' }],
    wallet: { type: Number, default: 0 },
    wishlist: [{ type: Schema.Types.ObjectId, ref: 'Wishlist' }],
    orderHistory: [{ type: Schema.Types.ObjectId, ref: 'Order' }],
    createdOn: { type: Date, default: Date.now },
    referralCode: { type: String, unique: true, sparse: true },
    redeemed: { type: Boolean, default: false },
    redeemedUsers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    referredBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    searchHistory: [
      {
        category: { type: Schema.Types.ObjectId, ref: 'Category' },
        searchOn: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
