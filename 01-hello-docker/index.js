const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

// Simple route
app.get("/", (req, res) => {
  res.json({
    message: "Hello from Docker! 🐳",
    timestamp: new Date().toISOString(),
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage().rss,
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
