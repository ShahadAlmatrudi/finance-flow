const Cash = require("../models/Cash");

exports.getCash = async (req, res) => {
  try {
    const cash = await Cash.findOne({ userId: req.user._id });
    res.status(200).json({ balance: cash ? cash.balance : 0 });
  } catch (error) {
    console.error("getCash:", error.message);
    res.status(500).json({ message: "Failed to get cash" });
  }
};

exports.updateCash = async (req, res) => {
  try {
    const balance = Number(req.body.balance);

    if (!Number.isFinite(balance) || balance < 0) {
      return res.status(400).json({ message: "Enter a cash amount of 0 or more." });
    }

    const cash = await Cash.findOneAndUpdate(
      { userId: req.user._id },
      { balance },
      { new: true, upsert: true }
    );

    res.status(200).json({ balance: cash.balance });
  } catch (error) {
    console.error("updateCash:", error.message);
    res.status(500).json({ message: "Failed to update cash" });
  }
};
