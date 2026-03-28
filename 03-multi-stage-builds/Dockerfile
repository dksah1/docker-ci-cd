# ── Stage 1: BUILD ──────────────────────────────────
FROM node:18-alpine AS builder

WORKDIR /app

# Install ALL dependencies (including devDependencies like TypeScript)
COPY package*.json ./
RUN npm install

# Copy source code
COPY tsconfig.json ./
COPY src ./src

# Compile TypeScript → JavaScript
RUN npm run build

# ── Stage 2: PRODUCTION ────────────────────────────
FROM node:18-alpine AS production

# Set NODE_ENV for optimizations
ENV NODE_ENV=production

WORKDIR /app

# Install ONLY production dependencies
COPY package*.json ./
RUN npm install --production && npm cache clean --force

# Copy ONLY the compiled JavaScript from the builder stage
COPY --from=builder /app/dist ./dist

# Run as non-root user for security
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup
USER appuser

EXPOSE 3000

CMD ["node", "dist/index.js"]
