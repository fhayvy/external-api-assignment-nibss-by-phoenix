const mongoose = require('mongoose')

const accountSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  accountNumber: {
    type: String,
    required: true,
    unique: true
  },
  bankCode: {
    type: String,
    required: true
  },
  accountName: {
    type: String,
    required: true
  },
  balance: {
    type: Number,
    default: 15000
  },
  bankName: {
    type: String,
    required: true
  }
}, { timestamps: true })

module.exports = mongoose.model('Account', accountSchema)