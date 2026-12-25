// Slows down password guessing: 10 attempts per IP every 15 minutes.
// Kept in memory, so it resets on restart and is per server instance.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attempts = new Map();

module.exports = function loginLimiter(req, res, next) {
  const now = Date.now();

  for (const [ip, entry] of attempts) {
    if (now > entry.resetAt) attempts.delete(ip);
  }

  const entry = attempts.get(req.ip) || { count: 0, resetAt: now + WINDOW_MS };
  entry.count += 1;
  attempts.set(req.ip, entry);

  if (entry.count > MAX_ATTEMPTS) {
    res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
    return res.status(429).json({ message: "Too many attempts. Try again in a few minutes." });
  }

  next();
};
