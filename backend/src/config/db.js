const mongoose = require('mongoose');

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const connectDB = async ({ retryForever = false } = {}) => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('[MongoDB] MONGODB_URI is not configured.');
    return null;
  }

  if (!mongoose.connection.listenerCount('disconnected')) {
    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB] Connection lost; waiting for the driver to reconnect.');
    });
    mongoose.connection.on('reconnected', () => {
      console.log('[MongoDB] Connection restored.');
    });
  }

  let attempt = 0;
  while (retryForever || attempt < 3) {
    attempt += 1;
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000,
        retryWrites: true,
        w: 'majority'
      });

      console.log(`[MongoDB] Connected on attempt ${attempt}; database: ${conn.connection.name}.`);
      return conn;
    } catch (error) {
      const name = error.name || 'ConnectionError';
      const code = error.code || error.cause?.code || 'unknown';
      const reason = String(error.reason?.message || error.message || 'No additional reason')
        .replace(/mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi, 'mongodb://[redacted]');
      console.error(`[MongoDB] Connection attempt ${attempt} failed (${name}, code ${code}): ${reason}`);
      if (!retryForever && attempt >= 3) break;
      const retryDelay = retryForever
        ? Math.min(60000, 1500 * (2 ** Math.min(attempt - 1, 6)))
        : attempt * 1500;
      await wait(retryDelay);
    }
  }
  console.error('[MongoDB] Initial connection attempts failed. Check Atlas availability, network access, and the MONGODB_URI format.');
  return null;
};

module.exports = connectDB;

