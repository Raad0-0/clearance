const { getUserByToken } = require("../tokenStore");

function requireToken(role) {
  return (req, res, next) => {
    const token = req.get("X-Auth-Token");
    if (!token) return res.status(401).json({ message: "No token" });

    const user = getUserByToken(token);
    if (!user) return res.status(401).json({ message: "Invalid token" });

    if (role && user.role !== role) {
      return res.status(403).json({ message: "Forbidden" });
    }

    req.user = user;
    next();
  };
}

module.exports = { requireToken };
