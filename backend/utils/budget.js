const BudgetCategory = require("../models/BudgetCategory");
const Transaction = require("../models/Transaction");
const { monthKey, monthStart, addMonths } = require("./month");

const normalize = (name) => String(name || "").trim().toLowerCase();

// "Spent" is always worked out from this month's transactions, so it can never
// drift away from them when one is added or deleted.
exports.getBudgetWithSpending = async (userId) => {
  const month = monthKey();

  const [categories, expenses] = await Promise.all([
    BudgetCategory.find({ user: userId }).sort({ createdAt: 1 }),
    Transaction.find({
      userId,
      type: "expense",
      date: { $gte: monthStart(month), $lt: monthStart(addMonths(month, 1)) },
    }),
  ]);

  const totals = new Map();
  expenses.forEach((expense) => {
    const key = normalize(expense.category);
    totals.set(key, (totals.get(key) || 0) + expense.amount);
  });

  const known = new Set(categories.map((category) => normalize(category.name)));
  let unbudgeted = 0;
  totals.forEach((amount, key) => {
    if (!known.has(key)) unbudgeted += amount;
  });

  return {
    month,
    unbudgeted,
    categories: categories.map((category) => ({
      _id: category._id,
      name: category.name,
      limit: category.limit,
      spent: totals.get(normalize(category.name)) || 0,
    })),
  };
};

// Categories chosen in the plan form become budget categories.
exports.syncPlanCategories = async (userId, planCategories) => {
  const existing = await BudgetCategory.find({ user: userId });

  for (const { name, limit } of planCategories) {
    const match = existing.find((category) => normalize(category.name) === normalize(name));
    if (match) {
      match.limit = limit;
      await match.save();
    } else {
      await BudgetCategory.create({ user: userId, name, limit });
    }
  }
};
