const Plan = require("../models/Plan");
const Transaction = require("../models/Transaction");
const { getBudgetWithSpending } = require("../utils/budget");
const { monthKey, monthStart, recentMonths } = require("../utils/month");

const money = (value) => `SAR ${Number(value).toLocaleString("en-US")}`;

// GET /api/analytics/summary
exports.getAnalyticsSummary = async (req, res) => {
  try {
    const months = recentMonths(6);

    const [budget, plans, transactions] = await Promise.all([
      getBudgetWithSpending(req.user._id),
      Plan.find({ user: req.user._id }).sort({ createdAt: -1 }),
      Transaction.find({ userId: req.user._id, date: { $gte: monthStart(months[0]) } }),
    ]);

    const monthly = months.map((month) => ({ month, income: 0, expense: 0 }));
    transactions.forEach((transaction) => {
      const row = monthly.find((item) => item.month === monthKey(transaction.date));
      if (row) row[transaction.type] += transaction.amount;
    });

    const thisMonth = monthly[monthly.length - 1];
    const lastMonth = monthly[monthly.length - 2];
    const plan = plans[0] || null;
    const spentCategories = budget.categories
      .filter((category) => category.spent > 0)
      .sort((a, b) => b.spent - a.spent);

    const insights = [];

    budget.categories
      .filter((category) => category.limit > 0 && category.spent > category.limit)
      .forEach((category) =>
        insights.push({
          title: `${category.name} is over budget`,
          text: `You spent ${money(category.spent)} against a limit of ${money(category.limit)}.`,
        })
      );

    if (lastMonth.expense > 0 && thisMonth.expense > 0) {
      const change = Math.round((thisMonth.expense / lastMonth.expense - 1) * 100);
      if (change !== 0) {
        insights.push({
          title: change > 0 ? "Spending is up" : "Spending is down",
          text: `You have spent ${Math.abs(change)}% ${change > 0 ? "more" : "less"} so far than in all of last month.`,
        });
      }
    }

    if (budget.unbudgeted > 0) {
      insights.push({
        title: "Spending without a limit",
        text: `${money(budget.unbudgeted)} went to categories that are not in your budget.`,
      });
    }

    if (thisMonth.income > thisMonth.expense) {
      insights.push({
        title: "More in than out",
        text: `${money(thisMonth.income - thisMonth.expense)} is left from this month's income.`,
      });
    }

    res.status(200).json({
      ...budget,
      monthly,
      totalSpending: thisMonth.expense,
      totalIncome: thisMonth.income,
      topCategory: spentCategories[0] || null,
      goalName: plan ? plan.goalName : null,
      goalProgress: plan
        ? Math.min(Math.round((plan.savedAmount / plan.targetAmount) * 100), 100)
        : 0,
      insights: insights.slice(0, 5),
    });
  } catch (error) {
    console.error("getAnalyticsSummary:", error.message);
    res.status(500).json({ message: "Failed to get analytics summary." });
  }
};
