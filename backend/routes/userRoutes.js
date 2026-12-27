const express = require("express");
const {
  getMe,
  updateMe,
  updateProfile,
  updateSettings,
  changePassword,
} = require("../controllers/userController");

const loginLimiter = require("../middleware/loginLimiter");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me", protect, getMe);
router.put("/me", protect, updateMe);
router.put("/profile", protect, updateProfile);
router.put("/settings", protect, updateSettings);
router.put("/password", protect, loginLimiter("password"), changePassword);

module.exports = router;