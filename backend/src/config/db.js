const mongoose = require('mongoose');

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const connectDB = async () => {
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const uri = process.env.MONGODB_URI;
      if (!uri) throw new Error('MONGODB_URI is not configured.');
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
      console.error(`[MongoDB] Connection attempt ${attempt}/${maxAttempts} failed (${name}, code ${code}): ${reason}`);
      if (attempt < maxAttempts) await wait(attempt * 1500);
    }
  }
  console.error('[MongoDB] All connection attempts failed. Check Atlas availability, network access, and the MONGODB_URI format.');
  return null;
};

module.exports = connectDB;

