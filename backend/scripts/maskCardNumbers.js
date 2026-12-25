// One-time clean-up: older versions stored full card numbers.
// Keeps the last 4 digits only and cannot be undone. Run: npm run mask-cards
require("dotenv").config();
const mongoose = require("mongoose");
const Card = require("../models/Card");

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  let changed = 0;

  for (const card of await Card.find()) {
    const digits = String(card.cardNumber).replace(/\D/g, "").slice(-4);
    if (digits !== card.cardNumber) {
      await Card.updateOne({ _id: card._id }, { cardNumber: digits });
      changed += 1;
    }
  }

  console.log(`Masked ${changed} card(s).`);
}

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
