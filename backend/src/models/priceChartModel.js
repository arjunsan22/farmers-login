const mongoose = require('mongoose');
const { Schema } = mongoose;

const priceChartSchema = new Schema({
  category: { type: String, required: true, trim: true },
  product: { type: String, required: true, trim: true },
  minPrice: { type: Number, required: true, min: 0 },
});

module.exports = mongoose.model('PriceChart', priceChartSchema);
