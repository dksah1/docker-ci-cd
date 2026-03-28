# Every Dockerfile starts with a base image
FROM node:18-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package files first (for better layer caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the source code
COPY . .

# Document which port the app uses
EXPOSE 3000

# Command to run when container starts
CMD ["node", "index.js"]
