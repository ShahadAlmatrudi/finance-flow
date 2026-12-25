const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { getNotifications, setRead } = require("../controllers/notificationController");

router.use(protect);

router.get("/", getNotifications);
router.put("/read", setRead);

module.exports = router;
