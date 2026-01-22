const crypto = require("crypto");

const tokens = new Map();

function createToken(user) {
  const token = crypto.randomBytes(32).toString("hex");
  tokens.set(token, { user, createdAt: Date.now() });
  return token;
}

function getUserByToken(token) {
  const entry = tokens.get(token);
  if (!entry) return null;
  return entry.user;
}

function deleteToken(token) {
  tokens.delete(token);
}

module.exports = { createToken, getUserByToken, deleteToken };
