const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  kycType: {
    type: String,
    enum: ['bvn', 'nin'],
    required: true
  },
  kycID: {
    type: String,
    required: true,
    unique: true
  },
  dob: {
    type: String,
    required: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  accountNumber: {
    type: String,
    default: null
  }
}, { timestamps: true })

module.exports = mongoose.model('Customer', customerSchema)