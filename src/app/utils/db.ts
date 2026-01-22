import mongoose from 'mongoose';
import config from '../config';

// Track connection state for logging
let isConnected = false;

const connectDB = async (): Promise<void> => {
  // Mongoose connection options
  const options: mongoose.ConnectOptions = {
    // TODO: Add connection pooling options for production
    // maxPoolSize: 10,
    // minPoolSize: 5,
    serverSelectionTimeoutMS: 5000, // Timeout for server selection
    socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
  };

  try {
    await mongoose.connect(config.mongodbUri, options);
    isConnected = true;
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    // Exit process on initial connection failure
    // In production, you might want to implement retry logic here
    process.exit(1);
  }
};

// Connection event handlers for monitoring
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
  isConnected = false;
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected from MongoDB');
  isConnected = false;

  // Attempt to reconnect after 5 seconds
  // This handles temporary network issues
  if (config.env !== 'test') {
    console.log('Attempting to reconnect in 5 seconds...');
    setTimeout(() => {
      connectDB();
    }, 5000);
  }
});

// Graceful shutdown handling
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed through app termination');
    process.exit(0);
  } catch (error) {
    console.error('Error during MongoDB disconnect:', error);
    process.exit(1);
  }
});

// Helper to check connection status
export const isDBConnected = (): boolean => isConnected;

export default connectDB;
