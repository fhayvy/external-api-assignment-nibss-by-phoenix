const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const {
    checkBalance,
    doNameEnquiry,
    transfer,
    checkTransactionStatus,
    getTransactionHistory
} = require('../controllers/bankingController');


router.get('/balance', protect, checkBalance);
router.get('/name-enquiry/:accountNumber', protect, doNameEnquiry);
router.post('/transfer', protect, transfer);
router.get('/transaction/:transactionId', protect, checkTransactionStatus);
router.get('/transactions', protect, getTransactionHistory);

module.exports = router;