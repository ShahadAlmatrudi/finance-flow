const express = require("express");
const { signup, login } = require("../controllers/authController");

const loginLimiter = require("../middleware/loginLimiter");
const router = express.Router();

router.post("/signup", loginLimiter("signup"), signup);
router.post("/login", loginLimiter("login"), login);

module.exports = router;