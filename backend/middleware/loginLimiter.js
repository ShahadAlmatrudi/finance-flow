const crypto = require("crypto");
const LoginAttempt = require("../models/LoginAttempt");

// Slows down password guessing. Counters live in the database, so a restart
// does not clear them. Only failures count, except for signup.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_ACCOUNT = 10;
// Higher, because people on one network can share an IP.
const MAX_PER_IP = 30;

// Hashed, so the counters hold no emails or IP addresses.
const keyFor = (scope, kind, value) =>
  `${scope}:${kind}:${crypto.createHash("sha256").update(String(value)).digest("hex")}`;

// Adds one attempt in a single step, so parallel requests cannot slip through.
async function addAttempt(key, retry = true) {
  const now = new Date();
  const running = { $gt: ["$resetAt", now] };
  try {
    return await LoginAttempt.findOneAndUpdate(
      { _id: key },
      [
        {
          $set: {
            count: { $cond: [running, { $add: ["$count", 1] }, 1] },
            resetAt: { $cond: [running, "$resetAt", new Date(now.getTime() + WINDOW_MS)] },
          },
        },
      ],
      { upsert: true, returnDocument: "after", updatePipeline: true }
    );
  } catch (error) {
    // Two first attempts at the same moment: the second one now finds the counter.
    if (error.code === 11000 && retry) return addAttempt(key, false);
    throw error;
  }
}

module.exports = (scope) => async (req, res, next) => {
  const limits = [{ key: keyFor(scope, "ip", req.ip), max: MAX_PER_IP }];

  const account = req.admin?._id || req.user?._id || req.body?.email;
  if (account && scope !== "signup") {
    limits.push({
      key: keyFor(scope, "account", String(account).trim().toLowerCase()),
      max: MAX_PER_ACCOUNT,
    });
  }

  try {
    const entries = await Promise.all(limits.map(({ key }) => addAttempt(key)));
    const blocked = entries.filter((entry, i) => entry.count > limits[i].max);

    if (blocked.length > 0) {
      const resetAt = Math.max(...blocked.map((entry) => entry.resetAt.getTime()));
      res.set("Retry-After", String(Math.max(1, Math.ceil((resetAt - Date.now()) / 1000))));
      return res.status(429).json({ message: "Too many attempts. Try again in a few minutes." });
    }
  } catch (error) {
    console.error("loginLimiter:", error.message);
    return res.status(500).json({ message: "Something went wrong." });
  }

  // A correct password is not a guess, so take that attempt back.
  if (scope !== "signup") {
    res.on("finish", () => {
      if (res.statusCode >= 400) return;
      LoginAttempt.updateMany(
        { _id: { $in: limits.map(({ key }) => key) }, count: { $gt: 0 } },
        { $inc: { count: -1 } }
      ).catch((error) => console.error("loginLimiter:", error.message));
    });
  }

  next();
};
