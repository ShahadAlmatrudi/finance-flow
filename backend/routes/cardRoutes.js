const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { addCard, getCards, updateCard, deleteCard } = require("../controllers/cardController");

router.use(protect);

router.post("/", addCard);
router.get("/", getCards);
router.put("/:id", updateCard);
router.delete("/:id", deleteCard);

module.exports = router;
