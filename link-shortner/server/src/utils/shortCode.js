const { nanoid } = require("nanoid");

const generateShortCode = (length = 7) => {
  return nanoid(length);
};

const isValidCustomCode = (code) => {
  const regex = /^[a-zA-Z0-9_-]{3,20}$/;
  return regex.test(code);
};

module.exports = { generateShortCode, isValidCustomCode };
