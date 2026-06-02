const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { protect } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate");
const { authLimiter } = require("../middlewares/rateLimiter");
const {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
} = require("../validators/auth.validator");

router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  authController.register
);

router.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  authController.login
);

router.post("/refresh-token", authController.refreshToken);

router.post("/logout", protect, authController.logout);

router.get("/me", protect, authController.getMe);

router.patch(
  "/profile",
  protect,
  validate(updateProfileSchema),
  authController.updateProfile
);

router.post(
  "/change-password",
  protect,
  validate(changePasswordSchema),
  authController.changePassword
);

module.exports = router;