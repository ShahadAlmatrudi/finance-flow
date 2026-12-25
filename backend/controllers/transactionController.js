const Transaction = require("../models/Transaction");
const Card = require("../models/Card");
const Cash = require("../models/Cash");

async function applyBalanceChange(transaction, reverse = false) {
  const amount = Number(transaction.amount);
  let change = transaction.type === "income" ? amount : -amount;
  if (reverse) change = -change;

  if (transaction.source === "card" && transaction.cardId) {
    await Card.findOneAndUpdate(
      { _id: transaction.cardId, userId: transaction.userId },
      { $inc: { balance: change } }
    );
  }

  if (transaction.source === "cash") {
    await Cash.findOneAndUpdate(
      { userId: transaction.userId },
      { $inc: { balance: change } },
      { new: true, upsert: true }
    );
  }
}

// Prototype: returns three sample transactions, it does not read the PDF.
exports.importPdfTransactions = async (req, res) => {
  try {
    const { source, cardId } = req.body;
    const userId = req.user._id;

    if (source !== "card" && source !== "cash") {
      return res.status(400).json({ message: "Choose card or cash as the source." });
    }

    let card = null;
    if (source === "card") {
      card = await Card.findOne({ _id: String(cardId || ""), userId });
      if (!card) return res.status(404).json({ message: "Card not found" });
    }

    const base = { userId, source, cardId: card ? card._id : null, date: new Date() };

    const transactions = await Transaction.insertMany([
      { ...base, type: "expense", amount: 35, category: "Food", description: "Simulated restaurant transaction" },
      { ...base, type: "expense", amount: 120, category: "Shopping", description: "Simulated shopping transaction" },
      { ...base, type: "income", amount: 500, category: "Allowance", description: "Simulated income transaction" },
    ]);

    for (const transaction of transactions) {
      await applyBalanceChange(transaction);
    }

    res.status(201).json({ message: "PDF import simulated successfully", transactions });
  } catch (error) {
    console.error("importPdfTransactions:", error.message);
    res.status(500).json({ message: "Failed to import transactions" });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id }).sort({ date: -1 });
    res.status(200).json(transactions);
  } catch (error) {
    console.error("getTransactions:", error.message);
    res.status(500).json({ message: "Failed to get transactions" });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    // Delete first, so a repeated request cannot reverse the balance twice.
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) return res.status(404).json({ message: "Transaction not found" });

    await applyBalanceChange(transaction, true);

    res.status(200).json({ message: "Transaction deleted and balance reversed successfully" });
  } catch (error) {
    console.error("deleteTransaction:", error.message);
    res.status(500).json({ message: "Failed to delete transaction" });
  }
};
