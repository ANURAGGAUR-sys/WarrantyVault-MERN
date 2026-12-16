const mongoose = require('mongoose');

async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn(
      'MongoDB is not configured. Add MONGODB_URI to server/.env to enable database features.',
    );
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB Atlas connected successfully');
    return true;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    return false;
  }
}

module.exports = connectDatabase;
