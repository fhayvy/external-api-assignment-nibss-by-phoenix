const Account = require('../models/account');
const Transaction = require('../models/transaction');
const {nameEnquiry, transferFunds, getTransactionStatus} = require('../services/nibssService.js');

// Check Account Balance
const checkBalance = async (req, res) => {
    try {
        const account = await Account.findOne({ customerId: req.customer })
        if (!account) {
            return res.status(404).json({ message: 'Account not found' })
        }

        res.status(200).json({
            accountNumber: account.accountNumber,
            accountName: account.accountName,
            bankName: account.bankName,
            balance: account.balance
        })

    } catch (error) {
        res.status(500).json({ message: 'Could not fetch balance', error: error.message })
    }
}

// Name Enquiry
const doNameEnquiry = async (req, res) => {
    try {
        const {accountNumber} = req.params;
        const result = await nameEnquiry(accountNumber);
        res.status(200).json({
            accountNumber: result.accountNumber,
            accountName: result.accountName,
            bankName: result.bankName
    })
    } catch (error) {
        res.status(500).json({ message: 'Name enquiry failed', error: error.message });
    }
}

// TRANSFER FUNDS
const transfer = async (req, res) => {
    try {
        const {toAccountNumber, amount, description} = req.body;
        const senderAccount = await Account.findOne({ customerId: req.customer});
        if (!senderAccount) {
            return res.status(404).json({ message: 'Your account was not found' })
        }

        // Check if sender has enough money
        if (senderAccount.balance < amount) {
            return res.status(400).json({ message: 'Insufficient funds' })
        }

        // Step 1 - Do name enquiry to get receiver details
        const receiverDetails = await nameEnquiry(toAccountNumber);

        // Step 2 - Determine if intra or inter bank transfer
        const receiverAccount = await Account.findOne({ accountNumber: toAccountNumber });
        const transferType = receiverAccount ? 'intra' : 'inter';

        // Step 3 - Execute the transfer via NibssByPhoenix
        const transferResult = await transferFunds(
            senderAccount.accountNumber,
            toAccountNumber,
            amount
        )

        // Step 4 - Update sender balance in our database
        senderAccount.balance -= amount
        await senderAccount.save()

        // Step 5 - If intra-bank, update receiver balance too
        if (transferType === 'intra' && receiverAccount) {
            receiverAccount.balance += amount
            await receiverAccount.save()
        }

        // Step 6 - Save transaction record
        await Transaction.create({
            customerId: req.customer,
            transactionId: transferResult.reference,
            from: senderAccount.accountNumber,
            to: toAccountNumber,
            receiverName: receiverDetails.accountName,
            receiverBank: receiverDetails.bankName || receiverDetails.bankCode,
            amount,
            description,
            type: transferType,
            status: transferResult.status
        })

        res.status(200).json({
            message: 'Transfer successful',
            transactionId: transferResult.reference,
            from: senderAccount.accountNumber,
            to: toAccountNumber,
            receiverName: receiverDetails.accountName,
            amount,
            status: transferResult.status
    })
    } catch (error) {
        res.status(500).json({ message: 'Transfer failed', error: error.message })
    }
}

// CHECK TRANSACTION STATUS
const checkTransactionStatus = async (req, res) => {
    try {
        const { transactionId } = req.params;
        const result = await getTransactionStatus(transactionId)
        res.status(200).json(result)
    } catch (error) {
        res.status(500).json({ message: 'Could not fetch transaction status', error: error.message })
    }
}

// GET TRANSACTION HISTORY
const getTransactionHistory = async (req, res) => {
    try {
        const transactions = await Transaction.find({
            customerId: req.customer
        }).sort({ createdAt: -1 })
        res.status(200).json({
            count: transactions.length,
            transactions
        })
    } catch (error) {
        res.status(500).json({ message: 'Could not fetch transactions', error: error.message })
    }
}


module.exports = {
    checkBalance,
    doNameEnquiry,
    transfer,
    checkTransactionStatus,
    getTransactionHistory
}