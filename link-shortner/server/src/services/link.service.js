const Link = require("../models/Link");
const User = require("../models/User");
const Click = require("../models/Click");
const ApiError = require("../utils/ApiError");
const { generateShortCode, isValidCustomCode } = require("../utils/shortCode");
const { LINK_STATUS, DEFAULT_PAGINATION } = require("../utils/constants");
const bcrypt = require("bcryptjs");

const createLink = async (userId, linkData) => {
  let shortCode;

  if (linkData.customAlias) {
    if (!isValidCustomCode(linkData.customAlias)) {
      throw new ApiError(400, "Invalid custom alias format");
    }

    const existing = await Link.findOne({ shortCode: linkData.customAlias });
    if (existing) {
      throw new ApiError(409, "Custom alias already taken");
    }
    shortCode = linkData.customAlias;
  } else {
    // Generate unique short code
    let isUnique = false;
    let attempts = 0;
    while (!isUnique && attempts < 10) {
      shortCode = generateShortCode();
      const existing = await Link.findOne({ shortCode });
      if (!existing) isUnique = true;
      attempts++;
    }
    if (!isUnique) {
      throw new ApiError(500, "Failed to generate unique short code");
    }
  }

  // Hash password if provided
  let hashedPassword = null;
  if (linkData.password) {
    hashedPassword = await bcrypt.hash(linkData.password, 10);
  }

  const link = await Link.create({
    originalUrl: linkData.originalUrl,
    shortCode,
    customAlias: linkData.customAlias || null,
    title: linkData.title || "",
    description: linkData.description || "",
    tags: linkData.tags || [],
    user: userId,
    expiresAt: linkData.expiresAt || null,
    password: hashedPassword,
  });

  // Increment user's total links count
  await User.findByIdAndUpdate(userId, { $inc: { totalLinks: 1 } });

  return link;
};

const getUserLinks = async (userId, query) => {
  const {
    page = DEFAULT_PAGINATION.PAGE,
    limit = DEFAULT_PAGINATION.LIMIT,
    search,
    status,
    tag,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = query;

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(
    Math.max(1, parseInt(limit)),
    DEFAULT_PAGINATION.MAX_LIMIT
  );
  const skip = (pageNum - 1) * limitNum;

  // Build filter
  const filter = { user: userId };

  if (status && Object.values(LINK_STATUS).includes(status)) {
    filter.status = status;
  }

  if (tag) {
    filter.tags = { $in: [tag] };
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { originalUrl: { $regex: search, $options: "i" } },
      { shortCode: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  // Build sort
  const allowedSortFields = [
    "createdAt",
    "totalClicks",
    "title",
    "lastClickedAt",
  ];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
  const sort = { [sortField]: sortOrder === "asc" ? 1 : -1 };

  const [links, totalCount] = await Promise.all([
    Link.find(filter).sort(sort).skip(skip).limit(limitNum).lean(),
    Link.countDocuments(filter),
  ]);

  return {
    links,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(totalCount / limitNum),
      totalCount,
      hasNext: pageNum * limitNum < totalCount,
      hasPrev: pageNum > 1,
    },
  };
};

const getLinkById = async (linkId, userId) => {
  const link = await Link.findOne({ _id: linkId, user: userId });
  if (!link) {
    throw new ApiError(404, "Link not found");
  }
  return link;
};

const getLinkByShortCode = async (shortCode) => {
  const link = await Link.findOne({ shortCode }).select("+password");
  if (!link) {
    throw new ApiError(404, "Short link not found");
  }
  return link;
};

const updateLink = async (linkId, userId, updateData) => {
  const link = await Link.findOne({ _id: linkId, user: userId });
  if (!link) {
    throw new ApiError(404, "Link not found");
  }

  const allowedUpdates = [
    "title",
    "description",
    "tags",
    "status",
    "expiresAt",
    "originalUrl",
  ];
  const updates = {};
  for (const key of allowedUpdates) {
    if (updateData[key] !== undefined) {
      updates[key] = updateData[key];
    }
  }

  const updatedLink = await Link.findByIdAndUpdate(
    linkId,
    { $set: updates },
    { new: true, runValidators: true }
  );

  return updatedLink;
};

const deleteLink = async (linkId, userId) => {
  const link = await Link.findOne({ _id: linkId, user: userId });
  if (!link) {
    throw new ApiError(404, "Link not found");
  }

  // Delete all clicks associated with this link
  await Click.deleteMany({ link: linkId });

  // Delete the link
  await Link.findByIdAndDelete(linkId);

  // Decrement user's total links and clicks count
  await User.findByIdAndUpdate(userId, {
    $inc: { totalLinks: -1, totalClicks: -link.totalClicks },
  });

  return { message: "Link deleted successfully" };
};

const deleteManyLinks = async (linkIds, userId) => {
  const links = await Link.find({ _id: { $in: linkIds }, user: userId });

  if (links.length === 0) {
    throw new ApiError(404, "No links found");
  }

  const totalClicks = links.reduce((sum, link) => sum + link.totalClicks, 0);
  const idsToDelete = links.map((link) => link._id);

  await Click.deleteMany({ link: { $in: idsToDelete } });
  await Link.deleteMany({ _id: { $in: idsToDelete } });
  await User.findByIdAndUpdate(userId, {
    $inc: { totalLinks: -links.length, totalClicks: -totalClicks },
  });

  return { deletedCount: links.length };
};

const getUserTags = async (userId) => {
  const tags = await Link.aggregate([
    { $match: { user: userId } },
    { $unwind: "$tags" },
    { $group: { _id: "$tags", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { tag: "$_id", count: 1, _id: 0 } },
  ]);
  return tags;
};

module.exports = {
  createLink,
  getUserLinks,
  getLinkById,
  getLinkByShortCode,
  updateLink,
  deleteLink,
  deleteManyLinks,
  getUserTags,
};