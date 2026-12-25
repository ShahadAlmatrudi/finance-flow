const express = require("express");
const router = express.Router();
const { protectAdmin } = require("../middleware/authMiddleware");
const loginLimiter = require("../middleware/loginLimiter");
const {
  adminLogin,
  getAllUsers,
  getAllTransactions,
  getCategories,
  createCategory,
  getReports,
  getSettings,
} = require("../controllers/adminController");

router.post("/login", loginLimiter, adminLogin);

// Everything below needs an admin token.
router.use(protectAdmin);

router.get("/users", getAllUsers);
router.get("/transactions", getAllTransactions);
router.get("/categories", getCategories);
router.post("/categories", createCategory);
router.get("/reports", getReports);
router.get("/settings", getSettings);

module.exports = router;
