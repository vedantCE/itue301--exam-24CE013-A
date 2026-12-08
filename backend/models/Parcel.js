const mongoose = require('mongoose');

// Parcel schema (collection name forced to "Parcel")
const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    destinationCity: { type: String, required: true },
    weightKg: { type: Number, required: true, min: 0.1, max: 30 },
    serviceType: { type: String, enum: ['standard', 'express'], default: 'standard' },
    charge: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true, collection: 'Parcel' }
);

// Compound index for the "my parcels, newest first" query
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema);
