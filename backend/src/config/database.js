import mongoose from 'mongoose';

const connectionStatus = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDatabaseStatus() {
  return connectionStatus[mongoose.connection.readyState] ?? 'disconnected';
}

export async function connectDatabase() {
  const { MONGODB_URI } = process.env;

  if (!MONGODB_URI) {
    console.warn('MONGODB_URI is not configured; starting with the database disconnected.');
    return false;
  }

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.info('Connected to MongoDB.');
    return true;
  } catch (error) {
    console.error('Unable to connect to MongoDB:', error.message);
    return false;
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
