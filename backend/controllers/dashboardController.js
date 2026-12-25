const Plan = require("../models/Plan");
const { getBudgetWithSpending } = require("../utils/budget");

// GET /api/dashboard/summary
exports.getDashboardSummary = async (req, res) => {
  try {
    const [budget, plans] = await Promise.all([
      getBudgetWithSpending(req.user._id),
      Plan.find({ user: req.user._id }).sort({ createdAt: -1 }),
    ]);

    res.status(200).json({ ...budget, plan: plans[0] || null });
  } catch (error) {
    console.error("getDashboardSummary:", error.message);
    res.status(500).json({ message: "Failed to get dashboard summary." });
  }
};
