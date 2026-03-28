# Example 5 — Real-World Project

A production-ready **User Management REST API** with:
- **Node.js / Express** — API server
- **MySQL 8** — Persistent database
- **Redis** — Session store & caching
- **Nginx** — Reverse proxy, rate limiting, static file serving

---

## Architecture

```
                    ┌──────────────┐
        :80/:443   │              │
  User ──────────▶ │    Nginx     │ (reverse proxy + rate limit)
                    │              │
                    └──────┬───────┘
                           │ :3000
                    ┌──────┴───────┐
                    │   Node.js    │
                    │   Express    │ (REST API)
                    │   App × 2   │ (2 replicas for HA)
                    └──┬───────┬──┘
                       │       │
              :3306 ┌──┴──┐ ┌──┴──┐ :6379
                    │MySQL│ │Redis│
                    └──┬──┘ └─────┘
                       │
                ┌──────┴──────┐
                │   Volume    │
                │ (persisted) │
                └─────────────┘
```

---

## Quick Start

```bash
# Start the entire stack
docker compose up -d --build

# Check status
docker compose ps

# Test through Nginx (port 80)
curl http://localhost/api/health
curl http://localhost/api/users

# Register a user
curl -X POST http://localhost/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "john", "email": "john@example.com", "password": "secret123"}'

# Login
curl -X POST http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com", "password": "secret123"}'

# View logs
docker compose logs -f app

# Stop everything
docker compose down
```

---

## Project Structure

```
05-real-world-project/
├── docker-compose.yml          # Orchestrates all services
├── .env.example                # Environment variable template
├── app/                        # Node.js application
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── index.js            # Express server entry
│       ├── config/db.js        # MySQL connection pool
│       ├── config/redis.js     # Redis client
│       ├── middleware/auth.js   # JWT authentication
│       ├── routes/auth.js      # Register, Login, Logout
│       └── routes/users.js     # CRUD endpoints
├── nginx/
│   ├── nginx.conf              # Nginx configuration
│   └── Dockerfile
└── mysql/
    └── init.sql                # Database schema + seeds
```

---

## Services Explained

| Service | Role | Port |
|---------|------|------|
| `nginx` | Reverse proxy, load balancer, rate limiter | 80 (host) |
| `app` | Node.js REST API (2 replicas) | 3000 (internal) |
| `mysql` | Relational database | 3306 (internal), 3307 (host) |
| `redis` | Caching & session storage | 6379 (internal) |

---

## Key Concepts Demonstrated

1. **Reverse Proxy** — Nginx sits in front and forwards `/api/*` to Node.js
2. **Replicas** — 2 copies of the app for high availability
3. **Connection Pooling** — Efficient MySQL connections using pool
4. **Redis Caching** — GET requests are cached for 60s
5. **JWT Auth** — Stateless authentication with JSON Web Tokens
6. **Health Checks** — All services have health checks
7. **Named Volumes** — MySQL data persists across restarts
8. **Multi-stage Build** — App image is small and secure
9. **Non-root User** — Containers run as unprivileged users
