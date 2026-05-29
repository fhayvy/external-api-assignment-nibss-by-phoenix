const jwt = require('jsonwebtoken');
const Customer = require('../models/customer')


const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer')) {
            return res.status(401).json({ message: 'No token provided, access denied' })
        }

        const token = authHeader.split(' ')[1];

        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const customer = await Customer.findById(decoded.customerId);
        if (!customer) {
            return res.status(401).json({ message: 'Customer no longer exists' })
        };

        req.customer = customer;
        next();

    } catch (error) {
        res.status(401).json({ message: 'Invalid or expired token' })
    }
}


module.exports = protect;