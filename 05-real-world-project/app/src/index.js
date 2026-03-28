const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const helmet = require("helmet");

const { initDB } = require("./config/db");
const { initRedis } = require("./config/redis");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──
app.use(helmet());                 // Security headers
app.use(cors());                   // CORS
app.use(morgan("combined"));      // HTTP logging
app.use(express.json());          // Parse JSON bodies

// ── Routes ──
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Root
app.get("/api", (req, res) => {
  res.json({
    service: "User Management API",
    version: "1.0.0",
    endpoints: {
      auth: {
        "POST /api/auth/register": "Register a new user",
        "POST /api/auth/login": "Login and get JWT token",
      },
      users: {
        "GET /api/users": "List all users",
        "GET /api/users/:id": "Get user by ID",
        "PUT /api/users/:id": "Update user (auth required)",
        "DELETE /api/users/:id": "Delete user (auth required)",
      },
      health: {
        "GET /api/health": "Service health check",
      },
    },
  });
});

// Health check
app.get("/api/health", async (req, res) => {
  const health = {
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    services: {},
  };

  // Check MySQL
  try {
    const pool = require("./config/db").getPool();
    await pool.query("SELECT 1");
    health.services.mysql = "connected";
  } catch (e) {
    health.services.mysql = "disconnected";
    health.status = "degraded";
  }

  // Check Redis
  try {
    const redis = require("./config/redis").getClient();
    await redis.ping();
    health.services.redis = "connected";
  } catch (e) {
    health.services.redis = "disconnected";
    health.status = "degraded";
  }

  const statusCode = health.status === "ok" ? 200 : 503;
  res.status(statusCode).json(health);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ── Start ──
async function start() {
  await initDB();
  await initRedis();

  app.listen(PORT, () => {
    console.log(`API server running on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start:", err);
  process.exit(1);
});
