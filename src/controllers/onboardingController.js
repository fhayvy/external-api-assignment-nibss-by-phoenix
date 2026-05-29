const Customer = require('../models/customer');
const Account = require('../models/account');
const { validateBVN, validateNIN, createNibssAccount } = require('../services/nibssService');

const verifyAndCreateAccount = async (req, res) => {
    try {
        const customer =  req.customer;
        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' })
        }

        // Check if customer already has an account
        if (customer.accountNumber) {
            return res.status(400).json({ message: 'Customer already has an account' })
        }

        // Step 1 - Validate their BVN or NIN with NibssByPhoenix
        let identityCheck;
        if (customer.kycType === 'bvn') {
            identityCheck = await validateBVN(customer.kycID)
            if (!identityCheck.success) {
                return res.status(400).json({ message: 'Identity verification failed' })
            }
        } else {
            identityCheck = await validateNIN(customer.kycID)
            if (!identityCheck.message) {
                return res.status(400).json({ message: 'Identity verification failed' })
            }
        }

        // Step 2 - Create account on NibssByPhoenix
        const nibssAccount = await createNibssAccount(
            customer.kycType,
            customer.kycID,
            customer.dob
        )
        console.log(nibssAccount)

        // Step 3 - Save account in our database
        const account = await Account.create({
            customerId: customer._id,
            accountNumber: nibssAccount.account.accountNumber,
            bankCode: nibssAccount.account.bankCode,
            accountName: nibssAccount.account.accountName,
            bankName: process.env.BANK_NAME,
            balance: nibssAccount.account.balance
        })
        console.log(account)

         // Step 4 - Update customer record with account number and mark as verified
         customer.isVerified = true
         customer.accountNumber = nibssAccount.account.accountNumber
         await customer.save()

        res.status(201).json({
        message: 'Account created successfully',
        accountNumber: account.accountNumber,
        accountName: account.accountName,
        bankName: account.bankName,
        balance: account.balance
        })

    } catch (error) {
        console.log(error.message)
        res.status(500).json({  message: 'Onboarding failed', error: error.message })
    }
}


module.exports = {verifyAndCreateAccount}