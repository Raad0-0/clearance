const { pool } = require("../src/db/pool");

module.exports = async () => {
  await pool.end();
};
