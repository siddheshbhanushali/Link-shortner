const Click = require("../models/Click");
const Link = require("../models/Link");
const User = require("../models/User");
const mongoose = require("mongoose");
const { parseUserAgent, getGeoData, getClientIp } = require("./geoip.service");

const trackClick = async (link, req) => {
  const ip = getClientIp(req);
  const userAgent = req.headers["user-agent"] || "";
  const referer = req.headers["referer"] || req.headers["referrer"] || "direct";

  const uaData = parseUserAgent(userAgent);
  const geoData = getGeoData(ip);

  const existingClick = await Click.findOne({ link: link._id, ip });
  const isUnique = !existingClick;

  const click = await Click.create({
    link: link._id,
    user: link.user,
    ip,
    userAgent,
    referer,
    ...uaData,
    ...geoData,
    isUnique,
  });

  const updateData = {
    $inc: { totalClicks: 1 },
    lastClickedAt: new Date(),
  };
  if (isUnique) {
    updateData.$inc.uniqueClicks = 1;
  }
  await Link.findByIdAndUpdate(link._id, updateData);
  await User.findByIdAndUpdate(link.user, { $inc: { totalClicks: 1 } });

  return click;
};

// ─── LINK-LEVEL ANALYTICS ───────────────────────────────────────

const getLinkAnalytics = async (linkId, userId, query = {}) => {
  // Verify ownership
  const link = await Link.findOne({ _id: linkId, user: userId });
  if (!link) {
    const ApiError = require("../utils/ApiError");
    throw new ApiError(404, "Link not found");
  }

  const { period = "7d" } = query;
  const dateFilter = getDateFilter(period);

  const baseMatch = { link: new mongoose.Types.ObjectId(linkId) };
  if (dateFilter) {
    baseMatch.createdAt = dateFilter;
  }

  const [
    clicksOverTime,
    browsers,
    os,
    devices,
    countries,
    cities,
    referrers,
    summary,
    recentClicks,
  ] = await Promise.all([
    getClicksOverTime(baseMatch, period),
    getTopField(baseMatch, "$browser"),
    getTopField(baseMatch, "$os"),
    getTopField(baseMatch, "$device"),
    getTopField(baseMatch, "$country"),
    getTopField(baseMatch, "$city", 10),
    getTopReferrers(baseMatch),
    getClickSummary(baseMatch),
    getRecentClicks(linkId, 20),
  ]);

  return {
    link: {
      _id: link._id,
      shortCode: link.shortCode,
      originalUrl: link.originalUrl,
      title: link.title,
      totalClicks: link.totalClicks,
      uniqueClicks: link.uniqueClicks,
      createdAt: link.createdAt,
    },
    period,
    summary,
    clicksOverTime,
    browsers,
    os,
    devices,
    countries,
    cities,
    referrers,
    recentClicks,
  };
};

// ─── DASHBOARD / USER-LEVEL ANALYTICS ──────────────────────────

const getDashboardStats = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [user, linkStats, recentLinks, topLinks, clicksTrend] =
    await Promise.all([
      User.findById(userId),
      getLinkStats(userObjectId),
      Link.find({ user: userId }).sort({ createdAt: -1 }).limit(5).lean(),
      Link.find({ user: userId }).sort({ totalClicks: -1 }).limit(5).lean(),
      getUserClicksTrend(userObjectId, "7d"),
    ]);

  return {
    overview: {
      totalLinks: user.totalLinks,
      totalClicks: user.totalClicks,
      activeLinks: linkStats.activeLinks,
      expiredLinks: linkStats.expiredLinks,
    },
    clicksTrend,
    recentLinks,
    topLinks,
  };
};

const getUserAnalytics = async (userId, query = {}) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const { period = "7d" } = query;
  const dateFilter = getDateFilter(period);

  const baseMatch = { user: userObjectId };
  if (dateFilter) {
    baseMatch.createdAt = dateFilter;
  }

  const [
    clicksOverTime,
    browsers,
    os,
    devices,
    countries,
    referrers,
    topLinks,
  ] = await Promise.all([
    getClicksOverTime(baseMatch, period),
    getTopField(baseMatch, "$browser"),
    getTopField(baseMatch, "$os"),
    getTopField(baseMatch, "$device"),
    getTopField(baseMatch, "$country", 10),
    getTopReferrers(baseMatch),
    getTopLinksForUser(userObjectId, dateFilter, 10),
  ]);

  return {
    period,
    clicksOverTime,
    browsers,
    os,
    devices,
    countries,
    referrers,
    topLinks,
  };
};

// ─── HELPER FUNCTIONS ──────────────────────────────────────────

function getDateFilter(period) {
  const now = new Date();
  const periodMap = {
    "24h": 1,
    "7d": 7,
    "30d": 30,
    "90d": 90,
    "1y": 365,
    all: null,
  };

  const days = periodMap[period];
  if (days === null || days === undefined) return null;

  const start = new Date(now);
  start.setDate(start.getDate() - days);
  return { $gte: start };
}

function getGroupByFormat(period) {
  if (period === "24h") {
    return {
      year: { $year: "$createdAt" },
      month: { $month: "$createdAt" },
      day: { $dayOfMonth: "$createdAt" },
      hour: { $hour: "$createdAt" },
    };
  }
  return {
    year: { $year: "$createdAt" },
    month: { $month: "$createdAt" },
    day: { $dayOfMonth: "$createdAt" },
  };
}

async function getClicksOverTime(baseMatch, period) {
  const groupBy = getGroupByFormat(period);

  const results = await Click.aggregate([
    { $match: baseMatch },
    {
      $group: {
        _id: groupBy,
        totalClicks: { $sum: 1 },
        uniqueClicks: {
          $sum: { $cond: ["$isUnique", 1, 0] },
        },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1, "_id.hour": 1 } },
  ]);

  return results.map((item) => {
    let date;
    if (item._id.hour !== undefined) {
      date = new Date(
        item._id.year,
        item._id.month - 1,
        item._id.day,
        item._id.hour,
      );
    } else {
      date = new Date(item._id.year, item._id.month - 1, item._id.day);
    }
    return {
      date: date.toISOString(),
      totalClicks: item.totalClicks,
      uniqueClicks: item.uniqueClicks,
    };
  });
}

async function getTopField(baseMatch, field, limit = 5) {
  return Click.aggregate([
    { $match: baseMatch },
    {
      $group: {
        _id: field,
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    { $limit: limit },
    {
      $project: {
        name: "$_id",
        count: 1,
        _id: 0,
      },
    },
  ]);
}

async function getTopReferrers(baseMatch) {
  return Click.aggregate([
    { $match: baseMatch },
    {
      $group: {
        _id: {
          $cond: [
            { $eq: ["$referer", "direct"] },
            "Direct",
            {
              $let: {
                vars: {
                  parts: { $split: ["$referer", "/"] },
                },
                in: { $arrayElemAt: ["$$parts", 2] },
              },
            },
          ],
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    { $limit: 10 },
    {
      $project: {
        name: { $ifNull: ["$_id", "Unknown"] },
        count: 1,
        _id: 0,
      },
    },
  ]);
}

async function getClickSummary(baseMatch) {
  const result = await Click.aggregate([
    { $match: baseMatch },
    {
      $group: {
        _id: null,
        totalClicks: { $sum: 1 },
        uniqueClicks: { $sum: { $cond: ["$isUnique", 1, 0] } },
      },
    },
  ]);

  return result[0] || { totalClicks: 0, uniqueClicks: 0 };
}

async function getRecentClicks(linkId, limit = 20) {
  return Click.find({ link: linkId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("browser os device country city referer isUnique createdAt ip")
    .lean();
}

async function getLinkStats(userObjectId) {
  const result = await Link.aggregate([
    { $match: { user: userObjectId } },
    {
      $group: {
        _id: null,
        activeLinks: {
          $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] },
        },
        inactiveLinks: {
          $sum: { $cond: [{ $eq: ["$status", "inactive"] }, 1, 0] },
        },
        expiredLinks: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $ne: ["$expiresAt", null] },
                  { $lt: ["$expiresAt", new Date()] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  return result[0] || { activeLinks: 0, inactiveLinks: 0, expiredLinks: 0 };
}

async function getUserClicksTrend(userObjectId, period) {
  const dateFilter = getDateFilter(period);
  const baseMatch = { user: userObjectId };
  if (dateFilter) baseMatch.createdAt = dateFilter;

  return getClicksOverTime(baseMatch, period);
}

async function getTopLinksForUser(userObjectId, dateFilter, limit = 10) {
  const match = { user: userObjectId };
  if (dateFilter) match.createdAt = dateFilter;

  return Click.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$link",
        clicks: { $sum: 1 },
      },
    },
    { $sort: { clicks: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: "links",
        localField: "_id",
        foreignField: "_id",
        as: "linkInfo",
      },
    },
    { $unwind: "$linkInfo" },
    {
      $project: {
        _id: "$linkInfo._id",
        shortCode: "$linkInfo.shortCode",
        originalUrl: "$linkInfo.originalUrl",
        title: "$linkInfo.title",
        clicks: 1,
      },
    },
  ]);
}

module.exports = {
  trackClick,
  getLinkAnalytics,
  getDashboardStats,
  getUserAnalytics,
};
