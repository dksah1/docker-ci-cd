# Example 2 — .dockerignore & Layer Caching

Learn how Docker builds images in **layers** and how to optimize builds.

## What You'll Learn
- How Docker layer caching works
- Why `.dockerignore` matters
- Optimizing Dockerfile instruction order
- Comparing image sizes

---

## How Docker Layers Work

Every instruction in a Dockerfile creates a **layer**:

```
FROM node:18-alpine          ← Layer 1 (base image)
WORKDIR /app                  ← Layer 2
COPY package*.json ./         ← Layer 3
RUN npm install               ← Layer 4 (slow — cached if package.json unchanged)
COPY . .                      ← Layer 5 (busted when ANY source file changes)
```

**Key rule:** Docker reuses cached layers from top to bottom.  
The moment one layer changes, **all layers below it are rebuilt**.

### Why This Order Matters

```dockerfile
# ❌ BAD — npm install runs on EVERY code change
COPY . .
RUN npm install

# ✅ GOOD — npm install only runs when package.json changes
COPY package*.json ./
RUN npm install
COPY . .
```

---

## .dockerignore

Like `.gitignore` but for Docker builds. Files listed here are **excluded from the build context**.

Without it, `docker build` sends everything (including `node_modules/`, `.git/`, logs) to the Docker daemon.

See the `.dockerignore` file in this folder.

---

## Try It

### Build without .dockerignore
```bash
# Temporarily rename .dockerignore
mv .dockerignore .dockerignore.bak

# Build and note the build context size
docker build -t layers-bad .
# → "Sending build context to Docker daemon  XXX MB"

# Restore it
mv .dockerignore.bak .dockerignore
```

### Build with .dockerignore
```bash
docker build -t layers-good .
# → "Sending build context to Docker daemon  ~few KB"
```

### Observe Layer Caching
```bash
# First build (slow)
docker build -t layers-demo .

# Change index.js, build again (fast — npm install is cached!)
echo "// comment" >> index.js
docker build -t layers-demo .

# Change package.json, build again (slow — cache busted at COPY package*.json)
```

---

## Dockerfile Comparison (Bad vs Good)

```dockerfile
# ❌ Dockerfile.bad — no optimization
FROM node:18                   # Full image (~900MB)
COPY . .                       # Copies everything, busts cache
RUN npm install                # Reinstalls on every change
CMD ["node", "index.js"]

# ✅ Dockerfile (this example) — optimized
FROM node:18-alpine            # Alpine image (~50MB)
WORKDIR /app
COPY package*.json ./          # Only package files
RUN npm install --production   # --production skips devDependencies
COPY . .                       # Source code last
CMD ["node", "index.js"]
```

## Key Takeaways
1. **Order matters** — put rarely-changing things first
2. **Use `.dockerignore`** — exclude `node_modules`, `.git`, logs
3. **Use `alpine` images** — 50MB vs 900MB+
4. **Use `--production`** — skip dev dependencies in final image
