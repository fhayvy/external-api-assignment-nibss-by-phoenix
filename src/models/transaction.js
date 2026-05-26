const mongoose = require('mongoose')

const transactionSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  from: {
    type: String,
    required: true
  },
  to: {
    type: String,
    required: true
  },
  receiverName: {
    type: String,
    required: true
  },
  receiverBank: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    default: 'Transfer'
  },
  type: {
    type: String,
    enum: ['intra', 'inter'],
    required: true
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILED', 'PENDING'],
    default: 'PENDING'
  }
}, { timestamps: true })

module.exports = mongoose.model('Transaction', transactionSchema)