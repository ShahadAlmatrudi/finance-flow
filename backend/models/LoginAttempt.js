const mongoose = require("mongoose");

// One counter per IP or account. MongoDB removes it after resetAt.
const loginAttemptSchema = new mongoose.Schema({
  _id: String,
  count: { type: Number, default: 0 },
  resetAt: { type: Date, index: { expireAfterSeconds: 0 } },
});

module.exports = mongoose.model("LoginAttempt", loginAttemptSchema);
