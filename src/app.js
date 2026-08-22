const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes'); // aapke existing routes
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL, // frontend ka URL - credentials ke sath specific origin zaroori hai
    credentials: true, // cookies frontend se aane/jane deta hai
  })
);
app.use(express.json());
app.use(cookieParser()); // req.cookies.refreshToken access karne ke liye zaroori

app.get('/', (req, res) => {
  res.send('API is running...');
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

// Hamesha SABSE AAKHIR mein - saare errors yahan catch hote hain
app.use(errorHandler);

module.exports = app;
