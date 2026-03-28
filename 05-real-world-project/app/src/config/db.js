const mysql = require("mysql2/promise");

let pool;

async function initDB() {
  const config = {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "rootpassword",
    database: process.env.DB_NAME || "realworld",
    waitForConnections: true,
    connectionLimit: 20,
    queueLimit: 0,
  };

  const maxRetries = 15;
  const retryDelay = 3000;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      pool = mysql.createPool(config);
      await pool.query("SELECT 1");
      console.log(`MySQL connected (attempt ${attempt})`);
      return pool;
    } catch (err) {
      console.log(`MySQL attempt ${attempt}/${maxRetries}: ${err.message}`);
      if (attempt === maxRetries) throw err;
      await new Promise((r) => setTimeout(r, retryDelay));
    }
  }
}

function getPool() {
  if (!pool) throw new Error("Database not initialized. Call initDB() first.");
  return pool;
}

module.exports = { initDB, getPool };
