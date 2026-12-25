const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  importPdfTransactions,
  getTransactions,
  deleteTransaction,
} = require("../controllers/transactionController");

router.use(protect);

router.post("/import-pdf", importPdfTransactions);
router.get("/", getTransactions);
router.delete("/:id", deleteTransaction);

module.exports = router;
