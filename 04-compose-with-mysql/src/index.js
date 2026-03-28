const express = require("express");
const { createPool } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

let pool;

// Initialize database connection
async function initDB() {
  pool = await createPool();
  console.log("Connected to MySQL!");
}

// ── Routes ─────────────────────────────────────────

app.get("/", (req, res) => {
  res.json({
    message: "Node.js + MySQL + Docker Compose",
    endpoints: {
      "GET /products": "List all products",
      "GET /products/:id": "Get product by ID",
      "POST /products": "Create product { name, price, category }",
      "PUT /products/:id": "Update product",
      "DELETE /products/:id": "Delete product",
      "GET /health": "Health check",
    },
  });
});

// GET all products
app.get("/products", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM products ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET product by ID
app.get("/products/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create product
app.post("/products", async (req, res) => {
  try {
    const { name, price, category } = req.body;
    if (!name || !price) {
      return res.status(400).json({ error: "name and price are required" });
    }
    const [result] = await pool.query(
      "INSERT INTO products (name, price, category) VALUES (?, ?, ?)",
      [name, price, category || "General"]
    );
    const [newProduct] = await pool.query(
      "SELECT * FROM products WHERE id = ?",
      [result.insertId]
    );
    res.status(201).json(newProduct[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update product
app.put("/products/:id", async (req, res) => {
  try {
    const { name, price, category } = req.body;
    const [result] = await pool.query(
      "UPDATE products SET name = COALESCE(?, name), price = COALESCE(?, price), category = COALESCE(?, category) WHERE id = ?",
      [name, price, category, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Product not found" });
    }
    const [updated] = await pool.query(
      "SELECT * FROM products WHERE id = ?",
      [req.params.id]
    );
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE product
app.delete("/products/:id", async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM products WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      status: "healthy",
      database: "connected",
      uptime: process.uptime(),
    });
  } catch (err) {
    res.status(503).json({
      status: "unhealthy",
      database: "disconnected",
      error: err.message,
    });
  }
});

// ── Start Server ───────────────────────────────────

initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Product API running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to database:", err);
    process.exit(1);
  });
