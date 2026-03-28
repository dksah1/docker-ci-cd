const { createClient } = require("redis");

let client;

async function initRedis() {
  const url = process.env.REDIS_URL || "redis://localhost:6379";
  const maxRetries = 10;
  const retryDelay = 2000;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      client = createClient({ url });
      client.on("error", (err) => console.error("Redis error:", err));
      await client.connect();
      console.log(`Redis connected (attempt ${attempt})`);
      return client;
    } catch (err) {
      console.log(`Redis attempt ${attempt}/${maxRetries}: ${err.message}`);
      if (attempt === maxRetries) throw err;
      await new Promise((r) => setTimeout(r, retryDelay));
    }
  }
}

function getClient() {
  if (!client) throw new Error("Redis not initialized. Call initRedis() first.");
  return client;
}

/**
 * Cache middleware — caches GET responses in Redis
 * Usage: app.get("/route", cache(60), handler)
 */
function cache(ttlSeconds = 60) {
  return async (req, res, next) => {
    if (!client || !client.isOpen) return next();

    const key = `cache:${req.originalUrl}`;
    try {
      const cached = await client.get(key);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
    } catch (e) {
      // Cache miss or error — continue to handler
    }

    // Override res.json to cache the response
    const originalJson = res.json.bind(res);
    res.json = (data) => {
      // Cache in background (don't await)
      client.setEx(key, ttlSeconds, JSON.stringify(data)).catch(() => {});
      return originalJson(data);
    };

    next();
  };
}

module.exports = { initRedis, getClient, cache };
