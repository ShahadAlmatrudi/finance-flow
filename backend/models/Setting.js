const mongoose = require("mongoose");

// One document holds the site-wide settings.
const settingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: "site" },
  allowSignups: { type: Boolean, default: true },
});

module.exports = mongoose.model("Setting", settingSchema);
