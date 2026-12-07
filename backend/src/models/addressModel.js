const mongoose = require('mongoose');
const { Schema } = mongoose;

const addressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
      index: true,
    },
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    StreetMark: { type: String, trim: true, default: '' },
    state: { type: String, required: true, trim: true },
    pincode: { type: Number, required: true },
    Phone: { type: String, required: true, trim: true },
    SecondPhone: { type: String, required: true, trim: true },
    Houseno: { type: String, required: true, trim: true },
    is_blocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Address', addressSchema);
