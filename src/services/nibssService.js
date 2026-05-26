const axios = require('axios');

const NIBSS_BASE_URL = 'https://nibssbyphoenix.onrender.com'

// This function gets a fresh JWT token from NIBSS using your credentials
const getNibssToken = async () => {
    const response = await axios.post(`${NIBSS_BASE_URL}/api/auth/token`, {
        apiKey: process.env.BANK_API_KEY,
        apiSecret: process.env.BANK_API_SECRET
    })
    return response.data.token
}

// Validate BVN 
const validateBVN = async (bvn) => {
    const token = await getNibssToken();
    const response = await axios.post(`${NIBSS_BASE_URL}/api/validateBvn`, 
        { bvn },
        { headers: { Authorization: `Bearer ${token}` } }
    )
    return response.data
}

// Validate NIN
const validateNIN = async (nin) => {
    const token = await getNibssToken();
    const response = await axios.post(`${NIBSS_BASE_URL}/api/validateNin`, 
        { nin },
        { headers: { Authorization: `Bearer ${token}` } }
    )
    return response.data
}

// Create account on NibssByPhoenix
const createNibssAccount = async (kycType, kycID, dob) => {
    const token = await getNibssToken();
    const response = await axios.post(`${NIBSS_BASE_URL}/api/account/create`,
        { kycType, kycID, dob },
        { headers: { Authorization: `Bearer ${token}` } }
    )
    return response.data
}

// Account Name Enquiry
const nameEnquiry = async (accountNumber) => {
    const token = await getNibssToken();
    const response = await axios.get(`${NIBSS_BASE_URL}/api/account/name-enquiry/${accountNumber}`,
        { headers: { Authorization: `Bearer ${token}` } }
    )
    return response.data
}

// Transfer
const transferFunds = async (from, to, amount) => {
    const token = await getNibssToken();
    const response = await axios.post(`${NIBSS_BASE_URL}/api/transfer`,
        { from, to, amount },
        { headers: { Authorization: `Bearer ${token}` } }
    )
    return response.data
}

// Transaction status
const getTransactionStatus = async (transactionId) => {
  const token = await getNibssToken()
  const response = await axios.get(`${NIBSS_BASE_URL}/api/transaction/${transactionId}`,
    { headers: { Authorization: `Bearer ${token}` } }
  )
  return response.data
}


module.exports = {
  validateBVN,
  validateNIN,
  createNibssAccount,
  nameEnquiry,
  transferFunds,
  getTransactionStatus
}