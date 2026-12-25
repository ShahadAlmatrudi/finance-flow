const express = require("express");
const { signup, login } = require("../controllers/authController");

const loginLimiter = require("../middleware/loginLimiter");
const router = express.Router();

router.post("/signup", loginLimiter, signup);
router.post("/login", loginLimiter, login);

module.exports = router;