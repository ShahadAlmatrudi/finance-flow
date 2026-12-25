const Plan = require("../models/Plan");
const { syncPlanCategories } = require("../utils/budget");

// Checks the plan form. Returns { value } or { error }.
function readPlan(body) {
  const text = (value) => String(value || "").trim();

  const value = {
    goalType: text(body.goalType),
    goalName: text(body.goalName).slice(0, 80),
    targetAmount: Number(body.targetAmount),
    targetDate: text(body.targetDate),
    monthlySaving: Number(body.monthlySaving),
    savingAccount: text(body.savingAccount),
    autoTransfer: Boolean(body.autoTransfer),
    emergencyFund: Boolean(body.emergencyFund),
    categories: (Array.isArray(body.categories) ? body.categories : [])
      .slice(0, 50)
      .map((category) => ({
        name: text(category?.name).slice(0, 60),
        limit: Number(category?.limit),
      })),
  };

  if (!value.goalType || !value.goalName || !value.targetDate || !value.savingAccount) {
    return { error: "All plan fields are required." };
  }
  if (!(value.targetAmount > 0) || !(value.monthlySaving > 0)) {
    return { error: "Enter amounts greater than 0." };
  }
  if (value.categories.some((category) => !category.name || !(category.limit > 0))) {
    return { error: "Every category needs a name and a limit." };
  }

  return { value };
}

// POST /api/plans
exports.createPlan = async (req, res) => {
  try {
    const { value, error } = readPlan(req.body);
    if (error) return res.status(400).json({ message: error });

    const plan = await Plan.create({ ...value, user: req.user._id });
    await syncPlanCategories(req.user._id, value.categories);

    res.status(201).json({ message: "Plan created.", plan });
  } catch (error) {
    console.error("createPlan:", error.message);
    res.status(500).json({ message: "Failed to create plan." });
  }
};

// GET /api/plans
exports.getPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ plans });
  } catch (error) {
    console.error("getPlans:", error.message);
    res.status(500).json({ message: "Failed to get plans." });
  }
};

// PUT /api/plans/:id
exports.updatePlan = async (req, res) => {
  try {
    const { value, error } = readPlan(req.body);
    if (error) return res.status(400).json({ message: error });

    const plan = await Plan.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      value,
      { new: true, runValidators: true }
    );
    if (!plan) return res.status(404).json({ message: "Plan not found." });

    await syncPlanCategories(req.user._id, value.categories);
    res.status(200).json({ message: "Plan updated.", plan });
  } catch (error) {
    console.error("updatePlan:", error.message);
    res.status(500).json({ message: "Failed to update plan." });
  }
};

// POST /api/plans/:id/savings
// A negative amount takes money back out of the goal.
exports.addSavings = async (req, res) => {
  try {
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount === 0) {
      return res.status(400).json({ message: "Enter an amount." });
    }

    const plan = await Plan.findOne({ _id: req.params.id, user: req.user._id });
    if (!plan) return res.status(404).json({ message: "Plan not found." });

    if (plan.savedAmount + amount < 0) {
      return res.status(400).json({ message: "You cannot take out more than you saved." });
    }

    plan.savedAmount = Math.round((plan.savedAmount + amount) * 100) / 100;
    if (amount > 0) plan.lastSavedAt = new Date();
    await plan.save();

    res.status(200).json({ message: "Savings updated.", plan });
  } catch (error) {
    console.error("addSavings:", error.message);
    res.status(500).json({ message: "Failed to update savings." });
  }
};

// DELETE /api/plans/:id
exports.deletePlan = async (req, res) => {
  try {
    const plan = await Plan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!plan) return res.status(404).json({ message: "Plan not found." });

    res.status(200).json({ message: "Plan deleted." });
  } catch (error) {
    console.error("deletePlan:", error.message);
    res.status(500).json({ message: "Failed to delete plan." });
  }
};
