const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { generateToken } = require("./authController");

const PROFILE_FIELDS = [
  "age", "country", "occupation", "salaryRange", "incomeFrequency",
  "incomeSource", "obligationType", "obligationAmount",
];

exports.getMe = async (req, res) => {
  res.status(200).json({ user: req.user });
};

exports.updateMe = async (req, res) => {
  try {
    const { fullname, email } = req.body;

    if (typeof fullname !== "string" || !fullname.trim() || typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({ message: "Enter your name and a valid email." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const taken = await User.findOne({ email: cleanEmail, _id: { $ne: req.user._id } });
    if (taken) return res.status(400).json({ message: "This email is already in use." });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { fullname: fullname.trim(), email: cleanEmail },
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json({ message: "Account updated successfully.", user });
  } catch (error) {
    console.error("updateMe:", error.message);
    res.status(500).json({ message: "Failed to update account." });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const profile = {};
    PROFILE_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) profile[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profile },
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json({ message: "Profile updated successfully.", user });
  } catch (error) {
    console.error("updateProfile:", error.message);
    res.status(500).json({ message: "Failed to update profile." });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const changes = {};
    ["budgetAlerts", "goalReminders"].forEach((field) => {
      if (req.body[field] !== undefined) changes[`settings.${field}`] = Boolean(req.body[field]);
    });

    const user = await User.findByIdAndUpdate(req.user._id, { $set: changes }, { new: true }).select(
      "-password"
    );

    res.status(200).json({ message: "Settings updated successfully.", user });
  } catch (error) {
    console.error("updateSettings:", error.message);
    res.status(500).json({ message: "Failed to update settings." });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
      return res.status(400).json({ message: "Enter your current and new password." });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ message: "Use at least 8 characters for the new password." });
    }

    const user = await User.findById(req.user._id);
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(400).json({ message: "The current password is not correct." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordChangedAt = new Date();
    await user.save();

    // Other devices are logged out; this one continues with a new token.
    res.status(200).json({ message: "Password changed.", token: generateToken(user._id) });
  } catch (error) {
    console.error("changePassword:", error.message);
    res.status(500).json({ message: "Failed to change password." });
  }
};
