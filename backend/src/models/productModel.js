const mongoose = require('mongoose');
const { Schema } = mongoose;

const productSchema = new Schema(
  {
    productname: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    tag: { type: String, trim: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    mainPrice: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, required: true, default: 0, min: 0 },
    productOffer: { type: Number, default: 0, min: 0, max: 100 },
    quantity: { type: Number, default: 0, min: 0 },
    productImage: { type: [String], default: [] },
    unit: { type: String, enum: ['kg', 'g', 'litre', 'ml', 'piece'] },
    unitStep: { type: Number, default: 1, min: 0.1 },
    isblocked: { type: Boolean, default: false },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    status: {
      type: String,
      enum: ['available', 'out of stock', 'discountinue', 'discontinue'],
      required: true,
      default: 'available',
    },
    reviews: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number, min: 1, max: 5 },
        comment: { type: String, trim: true },
        createdOn: { type: Date, default: Date.now },
      },
    ],
    adminApproval: {
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
      },
      message: { type: String, default: null },
      reviewedAt: { type: Date, default: null },
    },
    adminPrice: { type: Number, default: null },
    usersPrice: { type: Number, default: null },
    adminCommission: { type: Number, default: 0 },
    createdOn: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
