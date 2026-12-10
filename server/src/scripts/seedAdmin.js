/**
 * Creates (or updates the password of) the admin user from env vars.
 * Usage: npm run seed:admin
 */
const mongoose = require('mongoose');
const { assertEnv } = require('../config/env');
const { connectDB } = require('../config/db');
const User = require('../models/User');

async function run() {
  assertEnv(['MONGODB_URI', 'ADMIN_EMAIL', 'ADMIN_PASSWORD']);
  const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Cuncuna Admin';

  if (password.length < 8) throw new Error('ADMIN_PASSWORD debe tener al menos 8 caracteres');

  await connectDB();
  const passwordHash = await User.hashPassword(password);
  const user = await User.findOneAndUpdate(
    { email },
    { email, name, passwordHash, role: 'admin' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`✅ Admin listo: ${user.email}`);
}

run()
  .catch((err) => {
    console.error('❌', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
