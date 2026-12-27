const express = require("express");
const router = express.Router();
const { protectAdmin } = require("../middleware/authMiddleware");
const loginLimiter = require("../middleware/loginLimiter");
const admin = require("../controllers/adminController");

router.post("/login", loginLimiter("admin-login"), admin.adminLogin);

// Everything below needs an admin token.
router.use(protectAdmin);

router.get("/overview", admin.getOverview);
router.get("/users", admin.getAllUsers);
router.put("/users/:id/status", admin.setUserStatus);
router.delete("/users/:id", admin.deleteUser);
router.get("/transactions", admin.getAllTransactions);
router.get("/categories", admin.getCategories);
router.get("/reports", admin.getReports);
router.get("/settings", admin.getSettings);
router.put("/settings", admin.updateSettings);
router.put("/password", loginLimiter("admin-password"), admin.changePassword);

module.exports = router;
