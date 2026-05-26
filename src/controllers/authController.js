const Customer = require('../models/Customer')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// REGISTER
const register = async (req, res) => {
    try {
        const {firstName, lastName, email, password, kycType, kycID, dob} = req.body;

        // Does Customer already exist?
        const existingCustomer = await Customer.findOne({ email });
        if (existingCustomer) {
            return res.status(400).json({ message: 'Email already registered' })
        };

        // Has kyc been used before
        const existingKYC = await Customer.findOne({ kycID });
        if (existingKYC) {
            return res.status(400).json({ message: 'BVN/NIN already linked to an account' })
        };

        const hashedPassword = await bcrypt.hash(password, 10);

        const customer = await Customer.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            kycType,
            kycID,
            dob
        })
        res.status(201).json({
        message: 'Registration successful. Please complete KYC verification.',
        customerId: customer._id
    })
    } catch (error) {
        res.status(500).json({ message: 'Registration failed', error: error.message })
    }
}


// LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Does customer exist
        const customer = await Customer.findOne({ email });
        if (!customer) {
            return res.status(400).json({ message: 'Customer not found'})
        };

        // Check if req.body.password is the same as the hashed password
        const isPasswordCorrect = await bcrypt.compare(password, customer.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({ message: 'Invalid credentials' })
        }

        const token = jwt.sign(
            { customerId: customer._id, email: customer.email },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        )

        res.status(200).json({
            message: 'Login successful',
            token,
            customer: {
                firstName: customer.firstName,
                lastName: customer.lastName,
                email: customer.email,
                isVerified: customer.isVerified,
                accountNumber: customer.accountNumber
            }
        })
    } catch (error) {
        res.status(500).json({ message: 'Login failed', error: error.message })
    }
}



module.exports = { register, login }