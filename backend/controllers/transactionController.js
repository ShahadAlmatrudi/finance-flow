const Transaction = require("../models/Transaction");
const Card = require("../models/Card");
const Cash = require("../models/Cash");
const readTransaction = require("../utils/transactionInput");

const MAX_IMPORT_ROWS = 500;

async function changeBalance({ userId, source, cardId }, amount) {
  if (amount === 0) return;

  if (source === "card") {
    await Card.findOneAndUpdate({ _id: cardId, userId }, { $inc: { balance: amount } });
  } else {
    await Cash.findOneAndUpdate(
      { userId },
      { $inc: { balance: amount } },
      { new: true, upsert: true }
    );
  }
}

const signedAmount = ({ type, amount }) => (type === "income" ? amount : -amount);

// Where the money moved: cash, or one of the user's own cards.
async function readAccount(body, userId) {
  if (body.source === "cash") return { account: { userId, source: "cash", cardId: null } };
  if (body.source !== "card") return { error: "Choose card or cash." };

  const card = await Card.findOne({ _id: String(body.cardId || ""), userId });
  if (!card) return { error: "Choose one of your cards." };
  return { account: { userId, source: "card", cardId: card._id } };
}

// GET /api/transactions
exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id }).sort({ date: -1 });
    res.status(200).json(transactions);
  } catch (error) {
    console.error("getTransactions:", error.message);
    res.status(500).json({ message: "Failed to get transactions" });
  }
};

// POST /api/transactions
exports.addTransaction = async (req, res) => {
  try {
    const { value, error } = readTransaction(req.body);
    if (error) return res.status(400).json({ message: error });

    const { account, error: accountError } = await readAccount(req.body, req.user._id);
    if (accountError) return res.status(400).json({ message: accountError });

    const transaction = await Transaction.create({ ...account, ...value });
    await changeBalance(account, signedAmount(value));

    res.status(201).json(transaction);
  } catch (error) {
    console.error("addTransaction:", error.message);
    res.status(500).json({ message: "Failed to add transaction" });
  }
};

// POST /api/transactions/import
exports.importTransactions = async (req, res) => {
  try {
    const { rows, updateBalance } = req.body;

    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ message: "There are no transactions to import." });
    }
    if (rows.length > MAX_IMPORT_ROWS) {
      return res.status(400).json({ message: `Import up to ${MAX_IMPORT_ROWS} rows at a time.` });
    }

    const { account, error: accountError } = await readAccount(req.body, req.user._id);
    if (accountError) return res.status(400).json({ message: accountError });

    const parsed = [];
    for (const [index, row] of rows.entries()) {
      const { value, error } = readTransaction(row);
      if (error) return res.status(400).json({ message: `Row ${index + 1}: ${error}` });
      parsed.push(value);
    }

    // Importing the same statement twice must not add it twice. Counting keeps
    // two genuine, identical purchases on the same day.
    const keyOf = (t) =>
      [new Date(t.date).toISOString().slice(0, 10), t.type, t.amount, t.description.toLowerCase()].join("|");

    const saved = new Map();
    const existing = await Transaction.find({ ...account });
    existing.forEach((t) => saved.set(keyOf(t), (saved.get(keyOf(t)) || 0) + 1));

    const fresh = parsed.filter((row) => {
      const left = saved.get(keyOf(row)) || 0;
      if (left > 0) saved.set(keyOf(row), left - 1);
      return left === 0;
    });

    if (fresh.length > 0) {
      const affectsBalance = Boolean(updateBalance);
      await Transaction.insertMany(fresh.map((row) => ({ ...account, ...row, affectsBalance })));

      if (affectsBalance) {
        await changeBalance(
          account,
          fresh.reduce((sum, row) => sum + signedAmount(row), 0)
        );
      }
    }

    res.status(201).json({ added: fresh.length, skipped: parsed.length - fresh.length });
  } catch (error) {
    console.error("importTransactions:", error.message);
    res.status(500).json({ message: "Failed to import transactions" });
  }
};

// DELETE /api/transactions/:id
exports.deleteTransaction = async (req, res) => {
  try {
    // Delete first, so a repeated request cannot reverse the balance twice.
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!transaction) return res.status(404).json({ message: "Transaction not found" });

    if (transaction.affectsBalance !== false) {
      await changeBalance(transaction, -signedAmount(transaction));
    }

    res.status(200).json({ message: "Transaction deleted" });
  } catch (error) {
    console.error("deleteTransaction:", error.message);
    res.status(500).json({ message: "Failed to delete transaction" });
  }
};
