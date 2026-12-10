const mongoose = require('mongoose');
const { env, assertEnv } = require('./env');

// Cache the connection across serverless invocations (Vercel reuses the module scope).
const cached = global.__cuncunaMongoose || (global.__cuncunaMongoose = { conn: null, promise: null });

async function connectDB() {
  if (cached.conn) return cached.conn;
  assertEnv(['MONGODB_URI']);

  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    cached.promise = mongoose
      .connect(env.MONGODB_URI, { bufferCommands: false, serverSelectionTimeoutMS: 8000 })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null; // allow retry on next request
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = { connectDB };
