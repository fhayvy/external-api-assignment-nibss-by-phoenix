const jwt = require('jsonwebtoken');
const Customer = require('../models/customer');


const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer')) {
            return res.status(401).json({ message: 'No token provided, access denied' })
        }

        const token = authHeader.split(' ')[1];

        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const customer = await Customer.findById(decoded.customerId); //you can comment this line out if you want to use the line below
        // req.customer = decoded

        if (!customer) {
            return res.status(401).json({ message: 'Customer no longer exists' }) // this too, this helps you use (const account = await Account.findOne({ customerId: req.customer.customerId }))
        };

        req.customer = customer;
        next();

    } catch (error) {
        res.status(401).json({ message: 'Invalid or expired token' })
    }
}


module.exports = protect;
