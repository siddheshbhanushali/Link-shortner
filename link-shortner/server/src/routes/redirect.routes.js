const express = require("express");
const router = express.Router();
const redirectController = require("../controllers/redirect.controller");
const { redirectLimiter } = require("../middlewares/rateLimiter");
const validate = require("../middlewares/validate");
const { linkPasswordSchema } = require("../validators/link.validator");

router.get("/:shortCode", redirectLimiter, redirectController.redirectToOriginal);
router.post(
  "/:shortCode/verify",
  redirectLimiter,
  validate(linkPasswordSchema),
  redirectController.redirectWithPassword
);

module.exports = router;