const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  createPlan,
  getPlans,
  updatePlan,
  addSavings,
  deletePlan,
} = require("../controllers/planController");

router.use(protect);

router.post("/", createPlan);
router.get("/", getPlans);
router.put("/:id", updatePlan);
router.post("/:id/savings", addSavings);
router.delete("/:id", deletePlan);

module.exports = router;
