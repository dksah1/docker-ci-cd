const mysql = require("mysql2/promise");

/**
 * Creates a MySQL connection pool with retry logic.
 * When starting with Docker Compose, MySQL might not be ready
 * immediately — so we retry the connection.
 */
async function createPool() {
  const config = {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "rootpassword",
    database: process.env.DB_NAME || "myapp",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };

  const maxRetries = 10;
  const retryDelay = 3000; // 3 seconds

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const pool = mysql.createPool(config);
      // Test the connection
      await pool.query("SELECT 1");
      console.log(
        `Database connected (attempt ${attempt}/${maxRetries})`
      );
      return pool;
    } catch (err) {
      console.log(
        `DB connection attempt ${attempt}/${maxRetries} failed: ${err.message}`
      );
      if (attempt === maxRetries) {
        throw new Error(
          `Could not connect to MySQL after ${maxRetries} attempts`
        );
      }
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
    }
  }
}

module.exports = { createPool };
