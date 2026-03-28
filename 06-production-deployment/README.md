# Example 6 — Production Deployment

Everything you need to take your Dockerized app from **dev to production**.

## What You'll Learn
- Docker image tagging & versioning
- Pushing to Docker Hub / GitHub Container Registry
- Docker secrets management
- Production `docker-compose.prod.yml`
- Logging strategies
- CI/CD pipeline (GitHub Actions)
- Docker Swarm basics
- Kubernetes intro

---

## 1. Image Tagging & Versioning

Never use `:latest` in production. Use semantic versions:

```bash
# Build with version tag
docker build -t myapp:1.0.0 -t myapp:latest .

# Tag for a registry
docker tag myapp:1.0.0 yourdockerhubuser/myapp:1.0.0

# Push to Docker Hub
docker login
docker push yourdockerhubuser/myapp:1.0.0

# Push to GitHub Container Registry (GHCR)
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin
docker tag myapp:1.0.0 ghcr.io/yourusername/myapp:1.0.0
docker push ghcr.io/yourusername/myapp:1.0.0
```

---

## 2. Run Production Locally

```bash
# Use production override
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Check everything is healthy
docker compose ps

# Test
curl http://localhost/api/health
```

---

## 3. Docker Secrets (Swarm Mode)

Instead of environment variables for passwords:

```bash
# Initialize Swarm (single node for dev)
docker swarm init

# Create secrets
echo "super-secret-db-password" | docker secret create db_password -
echo "my-jwt-secret-key-12345" | docker secret create jwt_secret -

# Deploy as a stack
docker stack deploy -c docker-compose.yml -c docker-compose.prod.yml myapp

# Check services
docker stack services myapp
docker stack ps myapp
```

---

## 4. CI/CD with GitHub Actions

See `.github/workflows/deploy.yml` — a complete pipeline that:
1. Runs tests
2. Builds Docker image
3. Pushes to GHCR
4. Deploys to production server via SSH

---

## 5. Logging Best Practices

```bash
# View logs with timestamps
docker compose logs -f --timestamps app

# Limit log size per container (in docker-compose.yml)
# logging:
#   driver: "json-file"
#   options:
#     max-size: "10m"
#     max-file: "3"

# Ship logs to ELK/Loki (advanced)
# Use fluentd or promtail sidecar containers
```

---

## 6. Monitoring

```bash
# Quick stats for all containers
docker stats

# Per-container resource usage
docker stats app-1 app-2 mysql redis
```

---

## 7. Kubernetes Intro

Once you outgrow Docker Compose, the next step is Kubernetes.
See the `k8s/` directory for basic manifests:

```bash
# Apply to a K8s cluster
kubectl apply -f k8s/namespace.yml
kubectl apply -f k8s/
kubectl get pods -n myapp
```

---

## Production Checklist

- [ ] Use specific image tags (never `:latest`)
- [ ] Multi-stage builds for smaller images
- [ ] Non-root user in containers
- [ ] Health checks on all services
- [ ] Resource limits (CPU/memory)
- [ ] Log rotation configured
- [ ] Secrets not in environment variables (use Docker secrets or vault)
- [ ] `.dockerignore` present
- [ ] Network segmentation (frontend/backend)
- [ ] Volumes for data persistence
- [ ] Backup strategy for database volumes
- [ ] SSL/TLS termination at Nginx
- [ ] CI/CD pipeline for automated deploys
- [ ] Monitoring & alerting set up
