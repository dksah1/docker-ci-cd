# Docker: Basics to Advanced — with Node.js & MySQL

A hands-on guide that takes you from **zero to production** using Docker.  
Each folder is a self-contained example you can build and run.

---

## Prerequisites

| Tool | Minimum Version |
|------|----------------|
| Docker Engine | 24+ |
| Docker Compose | v2+ (comes with Docker Desktop) |
| Node.js (local dev only) | 18+ |

```bash
docker --version
docker compose version
```

---

## Roadmap

| # | Folder | What You Learn |
|---|--------|---------------|
| 1 | `01-hello-docker/` | Your first Dockerfile, images, containers, port mapping |
| 2 | `02-dockerignore-and-layers/` | `.dockerignore`, layer caching, build optimization |
| 3 | `03-multi-stage-builds/` | Smaller production images with multi-stage builds |
| 4 | `04-compose-with-mysql/` | Docker Compose, MySQL, environment variables, volumes |
| 5 | `05-real-world-project/` | REST API + MySQL + Redis + Nginx reverse proxy |
| 6 | `06-production-deployment/` | Health checks, logging, secrets, CI/CD, Swarm/K8s intro |

---

## Quick Start

```bash
# Jump into any example
cd 01-hello-docker

# Build & run (each folder has its own instructions)
docker build -t hello-docker .
docker run -p 3000:3000 hello-docker
```

---

## Core Docker Concepts (Cheat Sheet)

### Images vs Containers
- **Image** = A read-only template (like a class in OOP)
- **Container** = A running instance of an image (like an object)

### Essential Commands
```bash
# Images
docker build -t <name>:<tag> .        # Build image from Dockerfile
docker images                          # List images
docker rmi <image>                     # Remove image
docker pull <image>                    # Pull from registry

# Containers
docker run -d -p 3000:3000 <image>    # Run detached, map port
docker ps                              # List running containers
docker ps -a                           # List ALL containers
docker stop <container>                # Stop container
docker rm <container>                  # Remove container
docker logs <container>                # View logs
docker exec -it <container> sh         # Shell into container

# Volumes & Networks
docker volume ls                       # List volumes
docker volume create <name>            # Create named volume
docker network ls                      # List networks
docker network create <name>           # Create network

# Clean up
docker system prune -a                 # Remove everything unused
docker volume prune                    # Remove unused volumes
```

Now dive into the examples! Start with `01-hello-docker/`.
