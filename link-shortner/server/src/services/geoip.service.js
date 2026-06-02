const geoip = require("geoip-lite");
const UAParser = require("ua-parser-js");
const { DEVICE_TYPES } = require("../utils/constants");

const parseUserAgent = (userAgentString) => {
  const parser = new UAParser(userAgentString);
  const result = parser.getResult();

  let deviceType = DEVICE_TYPES.UNKNOWN;
  const deviceTypeStr = result.device?.type;

  if (deviceTypeStr === "mobile") {
    deviceType = DEVICE_TYPES.MOBILE;
  } else if (deviceTypeStr === "tablet") {
    deviceType = DEVICE_TYPES.TABLET;
  } else if (!deviceTypeStr || deviceTypeStr === "undefined") {
    // If no device type detected, likely desktop
    deviceType = DEVICE_TYPES.DESKTOP;
  }

  return {
    browser: result.browser?.name || "unknown",
    browserVersion: result.browser?.version || "",
    os: result.os?.name || "unknown",
    osVersion: result.os?.version || "",
    device: deviceType,
    deviceModel: result.device?.model || "",
  };
};

const getGeoData = (ip) => {
  // Clean IP for local development
  const cleanIp = ip === "::1" || ip === "127.0.0.1" ? null : ip;

  if (!cleanIp) {
    return {
      country: "localhost",
      region: "localhost",
      city: "localhost",
      latitude: null,
      longitude: null,
    };
  }

  const geo = geoip.lookup(cleanIp);

  if (!geo) {
    return {
      country: "unknown",
      region: "unknown",
      city: "unknown",
      latitude: null,
      longitude: null,
    };
  }

  return {
    country: geo.country || "unknown",
    region: geo.region || "unknown",
    city: geo.city || "unknown",
    latitude: geo.ll?.[0] || null,
    longitude: geo.ll?.[1] || null,
  };
};

const getClientIp = (req) => {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.headers["x-real-ip"] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    "unknown"
  );
};

module.exports = { parseUserAgent, getGeoData, getClientIp };
