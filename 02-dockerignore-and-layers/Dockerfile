# ✅ GOOD Dockerfile — optimized layers
FROM node:18-alpine

WORKDIR /app

# 1. Copy only package files (layer cached unless these change)
COPY package*.json ./

# 2. Install ONLY production dependencies
RUN npm install --production

# 3. Copy source code last (this layer changes most often)
COPY . .

EXPOSE 3000

CMD ["node", "index.js"]
