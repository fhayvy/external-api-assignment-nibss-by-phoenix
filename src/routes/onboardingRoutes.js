const express = require('express')
const router = express.Router()
const protect = require('../middleware/auth')
const { verifyAndCreateAccount } = require('../controllers/onboardingController')

router.post('/verify-and-create', protect, verifyAndCreateAccount)

module.exports = router