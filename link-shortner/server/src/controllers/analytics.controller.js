const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const analyticsService = require("../services/analytics.service");

const getLinkAnalytics = asyncHandler(async (req, res) => {
  const analytics = await analyticsService.getLinkAnalytics(
    req.params.id,
    req.user._id,
    req.query,
  );

  res
    .status(200)
    .json(new ApiResponse(200, analytics, "Analytics fetched successfully"));
});

const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await analyticsService.getDashboardStats(req.user._id);

  res
    .status(200)
    .json(new ApiResponse(200, stats, "Dashboard stats fetched successfully"));
});

const getUserAnalytics = asyncHandler(async (req, res) => {
  const analytics = await analyticsService.getUserAnalytics(
    req.user._id,
    req.query,
  );

  res
    .status(200)
    .json(
      new ApiResponse(200, analytics, "User analytics fetched successfully"),
    );
});

module.exports = { getLinkAnalytics, getDashboardStats, getUserAnalytics };
