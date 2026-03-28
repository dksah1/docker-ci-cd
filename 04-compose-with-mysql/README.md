# Example 4 — Docker Compose + MySQL

Connect your Node.js app to a **MySQL database** using Docker Compose.

## What You'll Learn
- Docker Compose basics (`docker-compose.yml`)
- Multi-container applications
- Service networking (containers talking to each other)
- Environment variables & `.env` files
- Named volumes for data persistence
- Database initialization scripts
- `depends_on` and health checks
- Database migrations

---

## Architecture

```
┌─────────────┐       ┌─────────────┐
│   Node.js   │──────▶│    MySQL     │
│   App API   │ :3306 │   Database   │
│   :3000     │       │             │
└─────────────┘       └──────┬──────┘
                             │
                      ┌──────┴──────┐
                      │   Volume    │
                      │ (persisted) │
                      └─────────────┘
```

---

## Quick Start

```bash
# Start everything
docker compose up -d

# Watch logs
docker compose logs -f

# Wait for MySQL to be ready, then test
curl http://localhost:3000
curl http://localhost:3000/products
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name": "Docker Handbook", "price": 29.99, "category": "Books"}'

# Stop everything
docker compose down

# Stop AND remove the database volume (full reset)
docker compose down -v
```

---

## Docker Compose Explained

```yaml
services:
  app:                          # Service name (also the hostname!)
    build: .                    # Build from Dockerfile in current dir
    ports:
      - "3000:3000"            # Expose port to host
    environment:                # Environment variables
      DB_HOST: mysql            # ← "mysql" is the service name = hostname
      DB_PORT: 3306
    depends_on:                 # Start order
      mysql:
        condition: service_healthy  # Wait for MySQL to be healthy

  mysql:
    image: mysql:8.0            # Use official MySQL image
    volumes:
      - mysql_data:/var/lib/mysql              # Persist data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql  # Auto-run on first start
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: myapp

volumes:
  mysql_data:                   # Named volume declaration
```

---

## Key Concepts

### Service Networking
- Docker Compose creates a **network** automatically
- Services can reach each other by **service name** as hostname
- `app` connects to MySQL via `mysql:3306` (not `localhost`!)

### Named Volumes
- `mysql_data:/var/lib/mysql` persists data across container restarts
- Without a volume, data is lost when the container is removed
- `docker compose down` keeps volumes; `docker compose down -v` removes them

### Health Checks
- `depends_on` alone only waits for the container to **start**
- With `condition: service_healthy`, it waits until MySQL is **actually ready**

### Init Scripts
- Files in `/docker-entrypoint-initdb.d/` run automatically on **first start**
- Perfect for creating tables, seeding data

---

## Useful Commands

```bash
docker compose up -d              # Start in background
docker compose down               # Stop all services
docker compose down -v            # Stop + delete volumes
docker compose logs -f app        # Follow logs for app service
docker compose exec mysql mysql -u root -p  # MySQL shell
docker compose ps                 # Status of services
docker compose restart app        # Restart one service
docker compose build --no-cache   # Rebuild without cache
```

## Environment Variables

Copy the example `.env` file and customize:
```bash
cp .env.example .env
```

Sensitive values (passwords) should never be committed to git.
