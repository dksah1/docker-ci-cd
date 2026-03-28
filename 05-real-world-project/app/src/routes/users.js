const express = require("express");
const { getPool } = require("../config/db");
const { authenticate } = require("../middleware/auth");
const { cache } = require("../config/redis");

const router = express.Router();

// GET /api/users — List all users (public, cached for 30s)
router.get("/", cache(30), async (req, res) => {
  try {
    const pool = getPool();
    const [users] = await pool.query(
      "SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(users);
  } catch (err) {
    console.error("List users error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/users/:id — Get user by ID (public, cached for 30s)
router.get("/:id", cache(30), async (req, res) => {
  try {
    const pool = getPool();
    const [users] = await pool.query(
      "SELECT id, username, email, role, created_at FROM users WHERE id = ?",
      [req.params.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(users[0]);
  } catch (err) {
    console.error("Get user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/users/:id — Update user (auth required, own profile or admin)
router.put("/:id", authenticate, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    // Users can only update their own profile (unless admin)
    if (req.user.id !== userId && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not authorized" });
    }

    const { username, email } = req.body;
    const pool = getPool();

    const [result] = await pool.query(
      "UPDATE users SET username = COALESCE(?, username), email = COALESCE(?, email) WHERE id = ?",
      [username, email, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const [updated] = await pool.query(
      "SELECT id, username, email, role, created_at FROM users WHERE id = ?",
      [userId]
    );

    // Invalidate cache
    try {
      const redis = require("../config/redis").getClient();
      await redis.del(`cache:/api/users`);
      await redis.del(`cache:/api/users/${userId}`);
    } catch (e) {
      // Cache invalidation is best-effort
    }

    res.json(updated[0]);
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/users/:id — Delete user (auth required, admin only)
router.delete("/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const pool = getPool();
    const [result] = await pool.query("DELETE FROM users WHERE id = ?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
