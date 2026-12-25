const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getTransactions,
  addTransaction,
  importTransactions,
  deleteTransaction,
} = require("../controllers/transactionController");

router.use(protect);

router.get("/", getTransactions);
router.post("/", addTransaction);
router.post("/import", importTransactions);
router.delete("/:id", deleteTransaction);

module.exports = router;
