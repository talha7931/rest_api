const express = require('express');
const path = require('path');
const productRoutes = require('./routes/productRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(express.json({ limit: '100kb' }));
app.use('/api/products', productRoutes);
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use((_req, res) => res.status(404).json({ success: false, error: { message: 'Route not found' } }));
app.use(errorHandler);
module.exports = app;
