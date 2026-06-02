const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/analytics.controller");
const { protect } = require("../middlewares/auth.middleware");
const { apiLimiter } = require("../middlewares/rateLimiter");

router.use(protect);
router.use(apiLimiter);

router.get("/dashboard", analyticsController.getDashboardStats);
router.get("/overview", analyticsController.getUserAnalytics);
router.get("/link/:id", analyticsController.getLinkAnalytics);

module.exports = router;
