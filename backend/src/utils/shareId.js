const crypto = require("crypto");

function createShareId() {
  return crypto.randomBytes(9).toString("base64url");
}

module.exports = createShareId;
