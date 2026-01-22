const { Router } = require("express");
const { pool } = require("../db/pool");
const { createToken, getUserByToken, deleteToken } = require("../tokenStore");

const router = Router();

router.post("/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: "Missing credentials" });
  }

  const q = `
    SELECT u.id, u.username, u.role, u.department_id, d.name AS department_name
    FROM users u
    LEFT JOIN departments d ON d.id = u.department_id
    WHERE u.username = $1 AND u.password = $2
    LIMIT 1
  `;
  
  const { rows } = await pool.query(q, [username, password]);
  const user = rows[0];
  
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // FIX: Map snake_case to camelCase
  const userPayload = {
    id: user.id,
    username: user.username,
    role: user.role,
    departmentId: user.department_id,  // ← CHANGE THIS LINE
    departmentName: user.department_name || null
  };

  const token = createToken(userPayload);

  res.json({
    message: "Logged in",
    user: userPayload,
    token
  });
});


router.get("/me", (req, res) => {
  const token = req.get("X-Auth-Token");
  if (!token) {
    return res.json({ user: null });
  }
  const user = getUserByToken(token);
  res.json({ user });  // ← user includes departmentId from token store
});

router.post("/logout", (req, res) => {
  const token = req.get("X-Auth-Token");
  if (token) deleteToken(token);
  res.json({ message: "Logged out" });
});

module.exports = router;
