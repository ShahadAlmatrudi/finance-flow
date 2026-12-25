const BudgetCategory = require("../models/BudgetCategory");
const { getBudgetWithSpending } = require("../utils/budget");

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/budget
exports.getBudget = async (req, res) => {
  try {
    res.status(200).json(await getBudgetWithSpending(req.user._id));
  } catch (error) {
    res.status(500).json({ message: "Failed to get budget." });
  }
};

// POST /api/budget/categories
exports.addCategory = async (req, res) => {
  try {
    const { name, limit } = req.body;

    if (typeof name !== "string" || !name.trim() || !limit || Number(limit) <= 0) {
      return res.status(400).json({ message: "Category name and a valid limit are required." });
    }

    const exists = await BudgetCategory.findOne({
      user: req.user._id,
      name: { $regex: new RegExp(`^${escapeRegExp(name.trim())}$`, "i") },
    });

    if (exists) {
      return res.status(400).json({ message: "This category already exists." });
    }

    const category = await BudgetCategory.create({
      user: req.user._id,
      name: name.trim(),
      limit: Number(limit),
    });

    res.status(201).json({ message: "Category added.", category });
  } catch (error) {
    res.status(500).json({ message: "Failed to add category." });
  }
};

// PUT /api/budget/categories/:id
exports.updateCategory = async (req, res) => {
  try {
    const category = await BudgetCategory.findOne({ _id: req.params.id, user: req.user._id });

    if (!category) {
      return res.status(404).json({ message: "Category not found." });
    }

    const limit = Number(req.body.limit);
    if (!Number.isFinite(limit) || limit <= 0) {
      return res.status(400).json({ message: "Enter a limit greater than 0." });
    }
    category.limit = limit;

    await category.save();
    res.status(200).json({ message: "Category updated.", category });
  } catch (error) {
    res.status(500).json({ message: "Failed to update category." });
  }
};

// DELETE /api/budget/categories/:id
exports.deleteCategory = async (req, res) => {
  try {
    const category = await BudgetCategory.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!category) {
      return res.status(404).json({ message: "Category not found." });
    }

    res.status(200).json({ message: "Category deleted." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete category." });
  }
};