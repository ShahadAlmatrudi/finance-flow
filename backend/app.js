const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const questionnaireRoutes = require("./routes/questionnaireRoutes");
const planRoutes = require("./routes/planRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const cardRoutes = require("./routes/cardRoutes");
const cashRoutes = require("./routes/cashRoutes");
const transactionRoutes = require("./routes/transactionRoutes");

const notificationRoutes = require("./routes/notificationRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Render sits in front of the app, so the real client IP is one proxy away.
app.set("trust proxy", 1);
// Security headers. Helmet also removes x-powered-by.
app.use(helmet());

const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  "http://localhost:5173,https://finance-flow-dusky-eta.vercel.app"
)
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "100kb" }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/questionnaire", questionnaireRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/budget", budgetRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use("/api/cards", cardRoutes);
app.use("/api/cash", cashRoutes);
app.use("/api/transactions", transactionRoutes);

app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("FinanceFlow API is running");
});

module.exports = app;
