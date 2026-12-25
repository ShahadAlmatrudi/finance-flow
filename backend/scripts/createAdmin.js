// Creates the admin account, or resets its password.
// Put ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env, then: npm run create-admin
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");

async function run() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";

  if (!email || password.length < 12) {
    throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters in .env");
  }

  await mongoose.connect(process.env.MONGO_URI);
  await Admin.findOneAndUpdate(
    { email },
    { email, password: await bcrypt.hash(password, 12) },
    { upsert: true }
  );
  console.log(`Admin ready: ${email}`);
}

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
