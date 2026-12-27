const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({
  email: String,
  password: String,
  // Tokens issued before this moment stop working.
  passwordChangedAt: Date,
});

module.exports = mongoose.models.Admin || mongoose.model("Admin", adminSchema);