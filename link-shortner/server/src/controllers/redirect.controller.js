const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const linkService = require("../services/link.service");
const { trackClick } = require("../services/analytics.service");
const bcrypt = require("bcryptjs");
const env = require("../config/env");

const redirectToOriginal = asyncHandler(async (req, res) => {
  const { shortCode } = req.params;

  const link = await linkService.getLinkByShortCode(shortCode);

  // Check if link is accessible
  if (!link.isAccessible()) {
    if (link.isExpired()) {
      throw new ApiError(410, "This link has expired");
    }
    throw new ApiError(403, "This link is not active");
  }

  // Check if link is password protected
  if (link.password) {
    const acceptsHtml = req.headers.accept && req.headers.accept.includes("text/html");
    if (acceptsHtml) {
      return res.redirect(`${env.CORS_ORIGIN}/s/${shortCode}`);
    }

    // Return info that password is required
    return res.status(200).json(
      new ApiResponse(
        200,
        {
          requiresPassword: true,
          shortCode: link.shortCode,
        },
        "This link is password protected"
      )
    );
  }

  // Track the click (fire and forget - don't await to speed up redirect)
  trackClick(link, req).catch((err) =>
    console.error("Click tracking error:", err.message)
  );

  // Redirect
  return res.redirect(301, link.originalUrl);
});

const redirectWithPassword = asyncHandler(async (req, res) => {
  const { shortCode } = req.params;
  const { password } = req.body;

  if (!password) {
    throw new ApiError(400, "Password is required");
  }

  const link = await linkService.getLinkByShortCode(shortCode);

  if (!link.isAccessible()) {
    if (link.isExpired()) {
      throw new ApiError(410, "This link has expired");
    }
    throw new ApiError(403, "This link is not active");
  }

  if (!link.password) {
    // Not password protected, just redirect
    trackClick(link, req).catch((err) =>
      console.error("Click tracking error:", err.message)
    );
    return res.status(200).json(
      new ApiResponse(200, { redirectUrl: link.originalUrl }, "Redirecting")
    );
  }

  const isMatch = await bcrypt.compare(password, link.password);
  if (!isMatch) {
    throw new ApiError(401, "Incorrect password");
  }

  // Track click
  trackClick(link, req).catch((err) =>
    console.error("Click tracking error:", err.message)
  );

  return res.status(200).json(
    new ApiResponse(200, { redirectUrl: link.originalUrl }, "Password verified")
  );
});

module.exports = { redirectToOriginal, redirectWithPassword };