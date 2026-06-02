const express = require("express");
const router = express.Router();
const linkController = require("../controllers/link.controller");
const { protect } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate");
const { apiLimiter } = require("../middlewares/rateLimiter");
const {
  createLinkSchema,
  updateLinkSchema,
} = require("../validators/link.validator");

// All routes require authentication
router.use(protect);
router.use(apiLimiter);

router.post("/", validate(createLinkSchema), linkController.createLink);
router.get("/", linkController.getUserLinks);
router.get("/tags", linkController.getUserTags);
router.get("/:id", linkController.getLinkById);
router.patch("/:id", validate(updateLinkSchema), linkController.updateLink);
router.delete("/:id", linkController.deleteLink);
router.post("/bulk-delete", linkController.deleteManyLinks);

module.exports = router;