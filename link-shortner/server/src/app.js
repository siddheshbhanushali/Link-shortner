const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const corsOptions = require("./config/cors");
const errorHandler = require("./middlewares/errorHandler");
const ApiError = require("./utils/ApiError");

const app = express();

// Global middlewares
app.use(helmet());
app.use(cors(corsOptions));
app.use(morgan("dev"));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// Health check
const healthCheck = (req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
};
app.get("/api/health", healthCheck);
app.get("/api/v1/health", healthCheck);

// ─── API Routes ───────────────────────────────────────────────
const authRoutes = require("./routes/auth.routes");
const linkRoutes = require("./routes/link.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const redirectRoutes = require("./routes/redirect.routes");

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/links", linkRoutes);
app.use("/api/v1/analytics", analyticsRoutes);

// ─── Redirect Route (must be LAST - catches /:shortCode) ─────
app.use("/", redirectRoutes);

// 404 handler
app.use((req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
});

// Global error handler
app.use(errorHandler);
module.exports = app;
