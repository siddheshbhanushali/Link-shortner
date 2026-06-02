const Joi = require("joi");

const createLinkSchema = Joi.object({
  originalUrl: Joi.string().uri().required().messages({
    "string.uri": "Please provide a valid URL",
    "any.required": "Original URL is required",
  }),
  customAlias: Joi.string()
    .pattern(/^[a-zA-Z0-9_-]{3,20}$/)
    .optional()
    .messages({
      "string.pattern.base":
        "Custom alias must be 3-20 characters (letters, numbers, hyphens, underscores)",
    }),
  title: Joi.string().trim().max(100).optional().allow(""),
  description: Joi.string().trim().max(500).optional().allow(""),
  tags: Joi.array().items(Joi.string().trim().max(30)).max(10).optional(),
  expiresAt: Joi.date().iso().greater("now").optional().allow(null).messages({
    "date.greater": "Expiration date must be in the future",
  }),
  password: Joi.string().min(4).max(50).optional().allow(null),
});

const updateLinkSchema = Joi.object({
  title: Joi.string().trim().max(100).optional().allow(""),
  description: Joi.string().trim().max(500).optional().allow(""),
  tags: Joi.array().items(Joi.string().trim().max(30)).max(10).optional(),
  status: Joi.string().valid("active", "inactive").optional(),
  expiresAt: Joi.date().iso().greater("now").optional().allow(null),
  originalUrl: Joi.string().uri().optional(),
});

const linkPasswordSchema = Joi.object({
  password: Joi.string().required().messages({
    "any.required": "Password is required to access this link",
  }),
});

module.exports = { createLinkSchema, updateLinkSchema, linkPasswordSchema };
