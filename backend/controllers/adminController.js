const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// POST /api/admin/login
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // Same message for both cases, so it does not reveal which emails exist.
    const admin = await Admin.findOne({ email: email.trim().toLowerCase() });
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: admin._id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      message: "Admin logged in successfully",
      token,
    });
  } catch (error) {
    console.error("admin:", error.message);
    res.status(500).json({ message: "Something went wrong." });
  }
};
// GET /api/admin/users
exports.getAllUsers = async (req, res) => {
    try {
      const users = await require("../models/User").find().select("fullname email createdAt");
      res.json(users);
    } catch (error) {
      console.error("admin:", error.message);
      res.status(500).json({ message: "Something went wrong." });
    }
  };
  // DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
    try {
      const User = require("../models/User");
  
      const user = await User.findByIdAndDelete(req.params.id);
  
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
  
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      console.error("admin:", error.message);
      res.status(500).json({ message: "Something went wrong." });
    }
  };
  // GET /api/admin/transactions
exports.getAllTransactions = async (req, res) => {
    try {
      const Transaction = require("../models/Transaction");
  
      const transactions = await Transaction.find();
  
      res.json(transactions);
    } catch (error) {
      console.error("admin:", error.message);
      res.status(500).json({ message: "Something went wrong." });
    }
  };
  // GET /api/admin/categories
exports.getCategories = async (req, res) => {
    try {
      const Category = require("../models/BudgetCategory");
  
      const categories = await Category.find();
  
      res.json(categories);
    } catch (error) {
      console.error("admin:", error.message);
      res.status(500).json({ message: "Something went wrong." });
    }
  };
  // POST /api/admin/categories
exports.createCategory = async (req, res) => {
    try {
      const Category = require("../models/BudgetCategory");
  
      const category = await Category.create({
        user: String(req.body.user || ""),
        name: String(req.body.name || ""),
        limit: Number(req.body.limit) || 0,
      });
  
      res.status(201).json({
        message: "Category created successfully",
        category
      });
    } catch (error) {
      console.error("admin:", error.message);
      res.status(500).json({ message: "Something went wrong." });
    }
  };
  // GET /api/admin/reports
exports.getReports = async (req, res) => {
    try {
      const Transaction = require("../models/Transaction");
  
      const totalTransactions = await Transaction.countDocuments();
  
      const totalAmount = await Transaction.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" }
          }
        }
      ]);
  
      res.json({
        totalTransactions,
        totalAmount: totalAmount[0]?.total || 0
      });
    } catch (error) {
      console.error("admin:", error.message);
      res.status(500).json({ message: "Something went wrong." });
    }
  };
  // GET /api/admin/settings
exports.getSettings = async (req, res) => {
    try {
      res.json({
        appName: "FinanceFlow",
        version: "1.0.0",
        status: "running"
      });
    } catch (error) {
      console.error("admin:", error.message);
      res.status(500).json({ message: "Something went wrong." });
    }
  };