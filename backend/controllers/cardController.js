const Card = require("../models/Card");

// Only the last four digits are ever stored or returned.
const lastFour = (value) => String(value ?? "").replace(/\D/g, "").slice(-4);

const toPublicCard = (card) => ({
  _id: card._id,
  cardName: card.cardName,
  cardNumber: lastFour(card.cardNumber),
  balance: card.balance,
  primary: Boolean(card.primary),
});

exports.addCard = async (req, res) => {
  try {
    const { cardNumber, cardName, balance, primary } = req.body;
    const digits = lastFour(cardNumber);

    if (digits.length !== 4) {
      return res.status(400).json({ message: "Enter the last 4 digits of the card." });
    }

    if (primary) {
      await Card.updateMany({ userId: req.user._id }, { primary: false });
    }

    const card = await Card.create({
      userId: req.user._id,
      cardNumber: digits,
      cardName: String(cardName || "My Card"),
      balance: Number(balance) || 0,
      primary: Boolean(primary),
    });

    res.status(201).json(toPublicCard(card));
  } catch (error) {
    console.error("addCard:", error.message);
    res.status(500).json({ message: "Failed to add card" });
  }
};

exports.getCards = async (req, res) => {
  try {
    const cards = await Card.find({ userId: req.user._id });
    res.status(200).json(cards.map(toPublicCard));
  } catch (error) {
    console.error("getCards:", error.message);
    res.status(500).json({ message: "Failed to get cards" });
  }
};

exports.updateCard = async (req, res) => {
  try {
    const card = await Card.findOne({ _id: req.params.id, userId: req.user._id });
    if (!card) return res.status(404).json({ message: "Card not found" });

    // Only these fields can change; the owner never can.
    if (req.body.cardName !== undefined) card.cardName = String(req.body.cardName);
    if (req.body.balance !== undefined) card.balance = Number(req.body.balance) || 0;

    if (req.body.primary !== undefined) {
      if (req.body.primary) {
        await Card.updateMany({ userId: req.user._id }, { primary: false });
      }
      card.primary = Boolean(req.body.primary);
    }

    await card.save();
    res.status(200).json(toPublicCard(card));
  } catch (error) {
    console.error("updateCard:", error.message);
    res.status(500).json({ message: "Failed to update card" });
  }
};

exports.deleteCard = async (req, res) => {
  try {
    const card = await Card.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!card) return res.status(404).json({ message: "Card not found" });

    res.status(200).json({ message: "Card deleted successfully" });
  } catch (error) {
    console.error("deleteCard:", error.message);
    res.status(500).json({ message: "Failed to delete card" });
  }
};
