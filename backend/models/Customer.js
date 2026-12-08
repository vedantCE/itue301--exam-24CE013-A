const mongoose = require('mongoose');

// Customer schema (collection name forced to "Customer" as required by the exam)
const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'] },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: { type: String, required: [true, 'Password is required'], select: false },
    phone: { type: String },
    role: {
      type: String,
      enum: ['customer', 'agent', 'admin'],
      default: 'customer',
    },
  },
  { timestamps: true, collection: 'Customer' }
);

module.exports = mongoose.model('Customer', customerSchema);
