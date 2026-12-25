const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Setting = require("../models/Setting");

const generateToken = (exports.generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
});

exports.signup = async (req, res) => {
  try {
    const { fullname, email, password } = req.body;

    if (![fullname, email, password].every((v) => typeof v === "string" && v.trim())) {
      return res.status(400).json({
        message: "Full name, email, and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters.",
      });
    }

    const settings = await Setting.findOne({ key: "site" });
    if (settings && !settings.allowSignups) {
      return res.status(403).json({ message: "New accounts are closed for now." });
    }

    const existingUser = await User.findOne({ email: email.trim().toLowerCase() });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists with this email.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullname,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "User created successfully.",
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("auth:", error.message);
    res.status(500).json({
      message: "Signup failed.",
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (user.status === "suspended") {
      return res.status(403).json({ message: "This account is suspended." });
    }

    res.status(200).json({
      message: "Login successful.",
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("auth:", error.message);
    res.status(500).json({
      message: "Login failed.",
    });
  }
};