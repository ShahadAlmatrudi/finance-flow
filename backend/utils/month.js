// Months follow Saudi time (UTC+3, no daylight saving), wherever the server runs.
const OFFSET_MS = 3 * 60 * 60 * 1000;

function monthKey(date = new Date()) {
  return new Date(new Date(date).getTime() + OFFSET_MS).toISOString().slice(0, 7);
}

function monthStart(key) {
  return new Date(`${key}-01T00:00:00+03:00`);
}

function addMonths(key, count) {
  const [year, month] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + count, 1)).toISOString().slice(0, 7);
}

// The last `count` months, oldest first, ending with the current one.
function recentMonths(count) {
  const now = monthKey();
  return Array.from({ length: count }, (_, i) => addMonths(now, i - count + 1));
}

module.exports = { monthKey, monthStart, addMonths, recentMonths };
