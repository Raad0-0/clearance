const { getUserByToken } = require("../tokenStore");

function requireAuth(req, res, next) {
  const token = req.get("X-Auth-Token");
  if (!token) {
    return res.status(401).json({ message: "No token" });
  }

  const user = getUserByToken(token);
  if (!user) {
    return res.status(401).json({ message: "Invalid token" });
  }

  req.user = user;
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    requireAuth(req, res, () => {
      if (req.user.role !== role) {
        return res.status(403).json({ message: "Forbidden" });
      }
      next();
    });
  };
}

module.exports = { requireAuth, requireRole };
