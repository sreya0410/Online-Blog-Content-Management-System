const mongoose = require('mongoose');

/**
 * Connects to MongoDB database using Mongoose
 * The connection string is retrieved from environment variables (MONGO_URI)
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds instead of hanging
    });

    console.log(`✅ MongoDB Connected successfully: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error('💡 Tip: Make sure MongoDB is running locally or provide a valid MongoDB Atlas URI in server/.env');
    // If not in test environment, we log the error;
    // In production, an exit code 1 stops the server if DB is essential.
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
    return null;
  }
};

module.exports = connectDB;
