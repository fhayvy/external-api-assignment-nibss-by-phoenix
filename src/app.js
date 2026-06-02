const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const onboardingRoutes = require('./routes/onboardingRoutes');
const bankingRoutes = require('./routes/bankingRoutes');


dotenv.config();

// Connect to database
connectDB();

const app = express();
app.use(express.json());

const PORT = process.env.PORT;

app.get('/', (req, res) => {
  res.json({ message: 'Fav Bank API is running!' })
});

app.use('/api/auth', authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/banking', bankingRoutes);


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})

module.exports = app;