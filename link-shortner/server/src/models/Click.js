const mongoose = require("mongoose");
const { DEVICE_TYPES } = require("../utils/constants");

const clickSchema = new mongoose.Schema(
  {
    link: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Link",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    ip: {
      type: String,
      default: "unknown",
    },
    userAgent: {
      type: String,
      default: "",
    },
    referer: {
      type: String,
      default: "direct",
    },
    browser: {
      type: String,
      default: "unknown",
    },
    browserVersion: {
      type: String,
      default: "",
    },
    os: {
      type: String,
      default: "unknown",
    },
    osVersion: {
      type: String,
      default: "",
    },
    device: {
      type: String,
      enum: Object.values(DEVICE_TYPES),
      default: DEVICE_TYPES.UNKNOWN,
    },
    deviceModel: {
      type: String,
      default: "",
    },
    country: {
      type: String,
      default: "unknown",
    },
    region: {
      type: String,
      default: "unknown",
    },
    city: {
      type: String,
      default: "unknown",
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
    isUnique: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Compound index for unique click checking
clickSchema.index({ link: 1, ip: 1 });
// Index for time-based analytics queries
clickSchema.index({ link: 1, createdAt: 1 });
clickSchema.index({ user: 1, createdAt: 1 });

module.exports = mongoose.model("Click", clickSchema);
