const { pool } = require("../src/db/pool");

async function getUserId(username) {
  const { rows } = await pool.query("SELECT id FROM users WHERE username = $1 LIMIT 1", [username]);
  return rows[0]?.id || null;
}

module.exports = { getUserId };
