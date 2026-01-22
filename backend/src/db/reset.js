
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { pool } = require("./pool");

async function run() {
  const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  const seed = fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8");

  await pool.query(schema);
  await pool.query(seed);

  await pool.end();
  console.log("✅ DB reset done.");
}

run().catch(async (e) => {
  console.error(e);
  await pool.end();
  process.exit(1);
});
