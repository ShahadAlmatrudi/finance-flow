const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");

// Returns what is wrong with the password, or null. There is no default password.
exports.passwordProblem = (password) => {
  if (typeof password !== "string" || password.trim().length < 12) {
    return "Use at least 12 characters.";
  }
  // bcrypt ignores everything after 72 bytes.
  if (Buffer.byteLength(password) > 72) return "This password is too long.";
  return null;
};

exports.findAdmin = async (email) => {
  const admins = await Admin.find({ email });
  if (admins.length > 1) {
    throw new Error("Several admin accounts use this email. Delete the extra ones first.");
  }
  return admins[0] || null;
};

// Creates the admin, or resets the password and ends the open sessions.
exports.setAdminPassword = async (email, password) => {
  const problem = exports.passwordProblem(password);
  if (problem) throw new Error(problem);

  const admin = (await exports.findAdmin(email)) || new Admin({ email });
  admin.password = await bcrypt.hash(password, 12);
  admin.passwordChangedAt = new Date();
  await admin.save();
};
