const Plan = require("../models/Plan");
const Card = require("../models/Card");
const User = require("../models/User");
const { getBudgetWithSpending } = require("../utils/budget");
const { monthKey } = require("../utils/month");

const money = (value) => `SAR ${Number(value).toLocaleString("en-US")}`;

// Built from the user's real numbers on every request. The ids stay the same
// for the same event, so "read" can be remembered.
async function buildNotifications(user) {
  const [budget, plans, cards] = await Promise.all([
    getBudgetWithSpending(user._id),
    Plan.find({ user: user._id }).sort({ createdAt: -1 }),
    Card.find({ userId: user._id }),
  ]);

  const list = [];
  const month = budget.month;

  if (user.settings?.budgetAlerts !== false) {
    budget.categories.forEach(({ _id, name, limit, spent }) => {
      if (limit > 0 && spent > limit) {
        list.push({
          id: `over-${_id}-${month}`,
          type: "budget",
          title: `${name} is over budget`,
          message: `You spent ${money(spent)} this month. The limit is ${money(limit)}.`,
        });
      } else if (limit > 0 && spent >= limit * 0.8) {
        list.push({
          id: `near-${_id}-${month}`,
          type: "budget",
          title: `${name} is close to its limit`,
          message: `${money(limit - spent)} left of ${money(limit)} this month.`,
        });
      }
    });
  }

  if (user.settings?.goalReminders !== false) {
    plans.forEach((plan) => {
      if (plan.savedAmount >= plan.targetAmount) {
        list.push({
          id: `done-${plan._id}`,
          type: "goal",
          title: `You reached your goal: ${plan.goalName}`,
          message: `${money(plan.savedAmount)} saved.`,
        });
      } else if (!plan.lastSavedAt || monthKey(plan.lastSavedAt) !== month) {
        list.push({
          id: `save-${plan._id}-${month}`,
          type: "goal",
          title: `Nothing saved for ${plan.goalName} this month`,
          message: `Your plan is ${money(plan.monthlySaving)} a month.`,
        });
      }
    });
  }

  if (budget.categories.length === 0) {
    list.push({
      id: "setup-budget",
      type: "setup",
      title: "Set your first budget",
      message: "Add a category with a monthly limit to follow your spending.",
    });
  }
  if (cards.length === 0) {
    list.push({
      id: "setup-card",
      type: "setup",
      title: "Add a card",
      message: "Transactions can then update its balance.",
    });
  }

  const read = new Set(user.readNotifications || []);
  return list.map((item) => ({ ...item, read: read.has(item.id) }));
}

// GET /api/notifications
exports.getNotifications = async (req, res) => {
  try {
    res.status(200).json(await buildNotifications(req.user));
  } catch (error) {
    console.error("getNotifications:", error.message);
    res.status(500).json({ message: "Failed to get notifications." });
  }
};

// PUT /api/notifications/read
exports.setRead = async (req, res) => {
  try {
    const { ids, read } = req.body;
    if (!Array.isArray(ids) || ids.length > 200) {
      return res.status(400).json({ message: "Choose notifications to update." });
    }

    const changed = new Set(ids.map((id) => String(id).slice(0, 80)));
    const kept = (req.user.readNotifications || []).filter((id) => !changed.has(id));
    const readNotifications = (read ? [...kept, ...changed] : kept).slice(-300);

    const user = await User.findByIdAndUpdate(req.user._id, { readNotifications }, { new: true });
    res.status(200).json(await buildNotifications(user));
  } catch (error) {
    console.error("setRead:", error.message);
    res.status(500).json({ message: "Failed to update notifications." });
  }
};
