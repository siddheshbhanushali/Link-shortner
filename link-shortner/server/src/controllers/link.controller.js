const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const linkService = require("../services/link.service");
const env = require("../config/env");

const createLink = asyncHandler(async (req, res) => {
  const link = await linkService.createLink(req.user._id, req.body);

  const response = {
    ...link.toObject(),
    shortUrl: `${env.BASE_URL}/${link.shortCode}`,
  };

  res
    .status(201)
    .json(new ApiResponse(201, response, "Link created successfully"));
});

const getUserLinks = asyncHandler(async (req, res) => {
  const result = await linkService.getUserLinks(req.user._id, req.query);

  // Add shortUrl to each link
  const links = result.links.map((link) => ({
    ...link,
    shortUrl: `${env.BASE_URL}/${link.shortCode}`,
  }));

  res.status(200).json(
    new ApiResponse(
      200,
      { links, pagination: result.pagination },
      "Links fetched successfully"
    )
  );
});

const getLinkById = asyncHandler(async (req, res) => {
  const link = await linkService.getLinkById(req.params.id, req.user._id);

  const response = {
    ...link.toObject(),
    shortUrl: `${env.BASE_URL}/${link.shortCode}`,
  };

  res
    .status(200)
    .json(new ApiResponse(200, response, "Link fetched successfully"));
});

const updateLink = asyncHandler(async (req, res) => {
  const link = await linkService.updateLink(
    req.params.id,
    req.user._id,
    req.body
  );

  const response = {
    ...link.toObject(),
    shortUrl: `${env.BASE_URL}/${link.shortCode}`,
  };

  res
    .status(200)
    .json(new ApiResponse(200, response, "Link updated successfully"));
});

const deleteLink = asyncHandler(async (req, res) => {
  await linkService.deleteLink(req.params.id, req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, null, "Link deleted successfully"));
});

const deleteManyLinks = asyncHandler(async (req, res) => {
  const { ids } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res
      .status(400)
      .json(new ApiResponse(400, null, "Please provide an array of link IDs"));
  }

  const result = await linkService.deleteManyLinks(ids, req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, result, "Links deleted successfully"));
});

const getUserTags = asyncHandler(async (req, res) => {
  const tags = await linkService.getUserTags(req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, tags, "Tags fetched successfully"));
});

module.exports = {
  createLink,
  getUserLinks,
  getLinkById,
  updateLink,
  deleteLink,
  deleteManyLinks,
  getUserTags,
};