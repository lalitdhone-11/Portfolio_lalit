import mongoose from 'mongoose';

const STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.info('[database] MongoDB connected');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[database] MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[database] MongoDB disconnected');
  });
}

export function getDatabaseStatus() {
  const stateCode = mongoose.connection.readyState;
  return {
    state: STATE_LABELS[stateCode] || 'unknown',
    ready: stateCode === 1,
  };
}

export async function connectDatabase(uri) {
  if (!uri) {
    console.warn('[database] MONGODB_URI not configured; skipping MongoDB connection.');
    return { connected: false, reason: 'MONGODB_URI not configured' };
  }

  registerConnectionListeners();

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    return { connected: true };
  } catch (err) {
    console.error('[database] Failed to connect to MongoDB:', err.message);
    return { connected: false, reason: err.message };
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
