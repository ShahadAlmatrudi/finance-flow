const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { getCash, updateCash } = require("../controllers/cashController");

router.use(protect);

router.get("/", getCash);
router.put("/", updateCash);

module.exports = router;
