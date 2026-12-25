// Checks one transaction sent by the browser. Returns { value } or { error }.
module.exports = function readTransaction(input) {
  const type = input?.type;
  const amount = Number(input?.amount);
  const description = String(input?.description || "").trim().slice(0, 120);
  const category = String(input?.category || "").trim().slice(0, 60);
  const day = String(input?.date || "");

  if (type !== "income" && type !== "expense") return { error: "Choose income or expense." };
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e9) {
    return { error: "Enter an amount greater than 0." };
  }
  if (!description) return { error: "Enter a description." };

  // Noon in Saudi time keeps the date the same in every nearby time zone.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(`${day}T12:00:00+03:00`) : null;
  if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day) {
    return { error: "Enter a valid date." };
  }

  return {
    value: {
      type,
      amount: Math.round(amount * 100) / 100,
      description,
      category: category || "Other",
      date,
    },
  };
};
