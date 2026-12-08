const mongoose = require('mongoose');

// Hub schema (collection name forced to "Hub")
const hubSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Hub name is required'] },
    city: { type: String, required: [true, 'City is required'] },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      match: [/^\d{6}$/, 'Pincode must be exactly 6 digits'],
    },
    isOperational: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'Hub' }
);

module.exports = mongoose.model('Hub', hubSchema);
