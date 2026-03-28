# Example 3 — Multi-Stage Builds

Build **tiny, secure** production images by separating build and runtime stages.

## What You'll Learn
- Multi-stage Dockerfile syntax
- Separating build tools from runtime
- Dramatically reducing image size
- Using TypeScript in Docker (compile → run JS only)

---

## The Problem

A typical Node.js build needs:
- TypeScript compiler
- Build tools, dev dependencies
- Source `.ts` files

But at **runtime** you only need:
- Node.js
- Compiled `.js` files
- Production dependencies

Multi-stage builds let you **use one stage to build, another to run**.

---

## How It Works

```dockerfile
# ── Stage 1: BUILD ──────────────────
FROM node:18-alpine AS builder
# Install ALL dependencies (including devDeps like TypeScript)
# Compile TypeScript → JavaScript

# ── Stage 2: PRODUCTION ────────────
FROM node:18-alpine AS production
# Copy ONLY the compiled JS and production node_modules
# Result: tiny image with no build tools
```

---

## Build & Run

```bash
# Build the multi-stage image
docker build -t multistage-app .

# Check the image size (compare with single-stage!)
docker images multistage-app

# Run it
docker run -d -p 3000:3000 --name multistage multistage-app

# Test
curl http://localhost:3000
curl http://localhost:3000/users
```

## Compare Image Sizes

```bash
# Build single-stage version
docker build -f Dockerfile.single -t single-stage-app .

# Build multi-stage version
docker build -t multistage-app .

# Compare
docker images | grep stage
# single-stage-app    ~300MB   (includes TypeScript, devDeps, source)
# multistage-app      ~80MB    (only JS, production deps)
```

---

## Key Takeaways
1. Use `AS <name>` to name build stages
2. Use `COPY --from=<stage>` to copy artifacts between stages
3. Final image only contains the last stage
4. Perfect for TypeScript, Go, Rust — any compiled language
