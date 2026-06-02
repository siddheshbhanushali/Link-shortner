const rateLimit = require("express-rate-limit");

const createRateLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      statusCode: 429,
      success: false,
      message: message || "Too many requests, please try again later",
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

const authLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutes
  20,
  "Too many auth attempts, please try again after 15 minutes",
);

const apiLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutes
  100,
  "Too many requests, please try again later",
);

const redirectLimiter = createRateLimiter(
  1 * 60 * 1000, // 1 minute
  60,
  "Too many redirect requests",
);

module.exports = { authLimiter, apiLimiter, redirectLimiter };
