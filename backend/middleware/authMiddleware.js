const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Admin = require("../models/Admin");

function readToken(req) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  return scheme === "Bearer" && token ? token : null;
}

function verify(token) {
  return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
}

// True when the password changed after this token was issued.
function isOutdated(decoded, account) {
  return Boolean(
    account.passwordChangedAt &&
      decoded.iat < Math.floor(account.passwordChangedAt.getTime() / 1000)
  );
}

// Signed-in users only. Sets req.user.
exports.protect = async (req, res, next) => {
  const token = readToken(req);
  if (!token) return res.status(401).json({ message: "Please log in first." });

  try {
    const decoded = verify(token);
    if (decoded.role === "admin") {
      return res.status(403).json({ message: "Use a user account for this page." });
    }

    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "This account no longer exists." });

    if (user.status === "suspended") {
      return res.status(401).json({ message: "This account is suspended." });
    }
    if (isOutdated(decoded, user)) {
      return res.status(401).json({ message: "Your password changed. Please log in again." });
    }

    req.user = user;
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please log in again." });
  }

  next();
};

// Admins only. A valid user token is not enough.
exports.protectAdmin = async (req, res, next) => {
  const token = readToken(req);
  if (!token) return res.status(401).json({ message: "Please log in as an admin first." });

  try {
    const decoded = verify(token);
    if (decoded.role !== "admin") {
      return res.status(403).json({ message: "Admins only." });
    }

    const admin = await Admin.findById(decoded.id).select("-password");
    if (!admin) return res.status(401).json({ message: "This admin account no longer exists." });

    if (isOutdated(decoded, admin)) {
      return res.status(401).json({ message: "The admin password changed. Please log in again." });
    }

    req.admin = admin;
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please log in again." });
  }

  next();
};
