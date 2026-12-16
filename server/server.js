const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDatabase = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const warrantyRoutes = require('./routes/warrantyRoutes');
const documentRoutes = require('./routes/documentRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim())
  : ['http://localhost:5173'];

app.use(
  cors({
    origin: allowedOrigins,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/warranties', warrantyRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/api/health', (request, response) => {
  const databaseStatus = {
    0: process.env.MONGODB_URI ? 'disconnected' : 'not configured',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  response.status(200).json({
    status: 'ok',
    message: 'WarrantyVault API is running',
    database: databaseStatus[mongoose.connection.readyState] || 'unknown',
  });
});

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }

  if (error.code === 'LIMIT_FILE_SIZE') {
    return response.status(400).json({ message: 'Receipt files must be 5 MB or smaller' });
  }

  if (error.message?.includes('Only PDF')) {
    return response.status(400).json({ message: error.message });
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ message: 'Request body must contain valid JSON' });
  }

  if (error.code === 11000) {
    return response.status(409).json({ message: 'A record with this value already exists' });
  }

  if (error.name === 'ValidationError') {
    return response.status(400).json({ message: 'Request validation failed' });
  }

  console.error('Unhandled API error:', error.name || 'UnknownError');
  return response.status(500).json({ message: 'Something went wrong' });
});

async function startServer() {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`WarrantyVault server running on http://localhost:${PORT}`);
  });
}

startServer();
