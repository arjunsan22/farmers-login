const mongoose = require('mongoose');
const { Schema } = mongoose;

const couponSchema = new Schema(
  {
    couponCode: { type: String, required: true, unique: true, trim: true },
    couponType: { type: String, required: true },
    description: { type: String },
    offerPrice: { type: Number, required: true, min: 0 },
    minimumPrice: { type: Number, required: true, min: 0 },
    usageLimit: { type: Number, required: true, default: 1, min: 1 },
    startOn: { type: Date, required: true },
    expireOn: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    availableCoupons: {
      type: Boolean,
      default: function () {
        const now = new Date();
        return (
          this.isActive &&
          this.usageLimit > 0 &&
          now >= this.startOn &&
          now <= this.expireOn
        );
      },
    },
    createdOn: { type: Date, default: Date.now, required: true },
    userUsage: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        usageCount: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Coupon', couponSchema);
