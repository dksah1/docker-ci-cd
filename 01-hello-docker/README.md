# Example 1 — Hello Docker 🐳

Your very first Dockerized Node.js app.

## What You'll Learn
- Writing a `Dockerfile`
- Building an image
- Running a container
- Port mapping (`-p`)
- Stopping & removing containers

---

## Step-by-Step

### 1. Understand the App

A simple Express server that returns "Hello from Docker!" on `GET /`.

### 2. Understand the Dockerfile

```dockerfile
# Every Dockerfile starts with a base image
FROM node:18-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package files first (for layer caching — more in Example 2)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the source code
COPY . .

# Tell Docker which port the app listens on (documentation only)
EXPOSE 3000

# The command to run when the container starts
CMD ["node", "index.js"]
```

### 3. Build the Image

```bash
docker build -t hello-docker .
```

- `-t hello-docker` → tags/names the image
- `.` → build context (current directory)

### 4. Run the Container

```bash
docker run -d -p 3000:3000 --name my-app hello-docker
```

- `-d` → detached (runs in background)
- `-p 3000:3000` → maps host port 3000 → container port 3000
- `--name my-app` → gives the container a friendly name

### 5. Test It

```bash
curl http://localhost:3000
# → {"message":"Hello from Docker!","timestamp":"..."}

curl http://localhost:3000/health
# → {"status":"ok","uptime":...}
```

### 6. Useful Commands

```bash
docker logs my-app          # View app logs
docker exec -it my-app sh   # Open shell inside container
docker stop my-app           # Stop the container
docker rm my-app             # Remove the container
docker rmi hello-docker      # Remove the image
```

---

## Key Concepts

| Concept | Explanation |
|---------|------------|
| `FROM` | Base image to build on top of. `node:18-alpine` is tiny (~50MB) |
| `WORKDIR` | Sets the current directory inside the container |
| `COPY` | Copies files from host → container |
| `RUN` | Executes a command during **build** time |
| `EXPOSE` | Documents which port the app uses (doesn't actually publish it) |
| `CMD` | The command to run when the container **starts** |
| `-p host:container` | Actually maps the port so you can access it from your machine |

## Try This
1. Change the message in `index.js`, rebuild, and run again
2. Try mapping to a different host port: `-p 8080:3000`
3. Run `docker images` to see the image size
