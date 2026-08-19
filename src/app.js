const express = require('express');
const cors = require('cors');
const productRoutes = require('./routes/product.routes');
const errorHandler = require('./middleware/error.middleware');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/products', productRoutes);

// Global Error Handler
app.use(errorHandler);

module.exports = app;