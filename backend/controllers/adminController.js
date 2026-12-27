const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const BudgetCategory = require("../models/BudgetCategory");
const Card = require("../models/Card");
const Cash = require("../models/Cash");
const Plan = require("../models/Plan");
const Questionnaire = require("../models/Questionnaire");
const Setting = require("../models/Setting");
const Transaction = require("../models/Transaction");
const User = require("../models/User");
const { monthKey, monthStart, recentMonths } = require("../utils/month");

const fail = (res, where, error) => {
  console.error(`${where}:`, error.message);
  res.status(500).json({ message: "Something went wrong." });
};

const publicUser = ({ _id, fullname, email, status, createdAt }) => ({
  _id,
  fullname,
  email,
  status: status || "active",
  createdAt,
});

const adminToken = (admin) =>
  jwt.sign({ id: admin._id, role: "admin" }, process.env.JWT_SECRET, { expiresIn: "8h" });

// POST /api/admin/login
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // Same message for both cases, so it does not reveal which emails exist.
    const admin = await Admin.findOne({ email: email.trim().toLowerCase() });
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    res.json({ message: "Admin logged in successfully", token: adminToken(admin) });
  } catch (error) {
    fail(res, "adminLogin", error);
  }
};

// GET /api/admin/overview
exports.getOverview = async (req, res) => {
  try {
    const months = recentMonths(6);
    const [users, transactionCount, recent] = await Promise.all([
      User.find().select("fullname email status createdAt").sort({ createdAt: -1 }),
      Transaction.countDocuments(),
      Transaction.find({ date: { $gte: monthStart(months[5]) } }).select("amount type"),
    ]);

    res.json({
      totalUsers: users.length,
      suspendedUsers: users.filter((user) => user.status === "suspended").length,
      transactionCount,
      transactionsThisMonth: recent.length,
      signups: months.map((month) => ({
        month,
        count: users.filter((user) => monthKey(user.createdAt) === month).length,
      })),
      newestUsers: users.slice(0, 5).map(publicUser),
    });
  } catch (error) {
    fail(res, "getOverview", error);
  }
};

// GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("fullname email status createdAt")
      .sort({ createdAt: -1 });
    res.json(users.map(publicUser));
  } catch (error) {
    fail(res, "getAllUsers", error);
  }
};

// PUT /api/admin/users/:id/status
exports.setUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (status !== "active" && status !== "suspended") {
      return res.status(400).json({ message: "Choose active or suspended." });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(publicUser(user));
  } catch (error) {
    fail(res, "setUserStatus", error);
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Everything the user saved goes with the account.
    await Promise.all([
      Transaction.deleteMany({ userId: user._id }),
      Card.deleteMany({ userId: user._id }),
      Cash.deleteMany({ userId: user._id }),
      Plan.deleteMany({ user: user._id }),
      BudgetCategory.deleteMany({ user: user._id }),
      Questionnaire.deleteMany({ user: user._id }),
    ]);
    await User.findByIdAndDelete(user._id);

    res.json({ message: "User deleted" });
  } catch (error) {
    fail(res, "deleteUser", error);
  }
};

// GET /api/admin/transactions, the newest 500
exports.getAllTransactions = async (req, res) => {
  try {
    const [transactions, users] = await Promise.all([
      Transaction.find().sort({ date: -1 }).limit(500),
      User.find().select("fullname"),
    ]);
    const names = new Map(users.map((user) => [String(user._id), user.fullname]));

    res.json(
      transactions.map(({ _id, userId, type, amount, category, description, source, date }) => ({
        _id,
        user: names.get(String(userId)) || "Deleted user",
        type,
        amount,
        category,
        description,
        source,
        date,
      }))
    );
  } catch (error) {
    fail(res, "getAllTransactions", error);
  }
};

// GET /api/admin/categories, how people use them
exports.getCategories = async (req, res) => {
  try {
    const [categories, transactions] = await Promise.all([
      BudgetCategory.find().select("name limit"),
      Transaction.find({ type: "expense" }).select("category amount"),
    ]);

    const rows = new Map();
    const rowFor = (name) => {
      const label = String(name || "Other").trim();
      const key = label.toLowerCase();
      if (!rows.has(key)) {
        rows.set(key, { name: label, budgets: 0, limitTotal: 0, transactions: 0, spent: 0 });
      }
      return rows.get(key);
    };

    categories.forEach(({ name, limit }) => {
      const row = rowFor(name);
      row.budgets += 1;
      row.limitTotal += limit;
    });
    transactions.forEach(({ category, amount }) => {
      const row = rowFor(category);
      row.transactions += 1;
      row.spent += amount;
    });

    res.json(
      [...rows.values()]
        .map(({ limitTotal, ...row }) => ({
          ...row,
          averageLimit: row.budgets ? Math.round(limitTotal / row.budgets) : 0,
        }))
        .sort((a, b) => b.spent - a.spent)
    );
  } catch (error) {
    fail(res, "getCategories", error);
  }
};

// GET /api/admin/reports, the last 12 months
exports.getReports = async (req, res) => {
  try {
    const months = recentMonths(12);
    const transactions = await Transaction.find({ date: { $gte: monthStart(months[0]) } }).select(
      "type amount category date"
    );

    const monthly = months.map((month) => ({ month, income: 0, expense: 0, count: 0 }));
    const byCategory = new Map();

    transactions.forEach(({ type, amount, category, date }) => {
      const row = monthly.find((item) => item.month === monthKey(date));
      if (!row) return;
      row[type] += amount;
      row.count += 1;
      if (type === "expense") {
        const name = category || "Other";
        byCategory.set(name, (byCategory.get(name) || 0) + amount);
      }
    });

    res.json({
      monthly,
      categories: [...byCategory]
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 8),
    });
  } catch (error) {
    fail(res, "getReports", error);
  }
};

// GET /api/admin/settings
exports.getSettings = async (req, res) => {
  try {
    const settings = await Setting.findOne({ key: "site" });
    res.json({ allowSignups: settings ? settings.allowSignups : true });
  } catch (error) {
    fail(res, "getSettings", error);
  }
};

// PUT /api/admin/settings
exports.updateSettings = async (req, res) => {
  try {
    const allowSignups = Boolean(req.body.allowSignups);
    await Setting.findOneAndUpdate({ key: "site" }, { allowSignups }, { new: true, upsert: true });
    res.json({ allowSignups });
  } catch (error) {
    fail(res, "updateSettings", error);
  }
};

// PUT /api/admin/password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (typeof currentPassword !== "string" || typeof newPassword !== "string" || newPassword.length < 12) {
      return res.status(400).json({ message: "Use at least 12 characters for the new password." });
    }

    const admin = await Admin.findById(req.admin._id);
    if (!(await bcrypt.compare(currentPassword, admin.password))) {
      return res.status(400).json({ message: "The current password is not correct." });
    }

    admin.password = await bcrypt.hash(newPassword, 12);
    admin.passwordChangedAt = new Date();
    await admin.save();

    // Other admin sessions end; this one continues with a new token.
    res.json({ message: "Password changed.", token: adminToken(admin) });
  } catch (error) {
    fail(res, "changePassword", error);
  }
};
