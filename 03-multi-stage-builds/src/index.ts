import express, { Request, Response } from "express";

const app = express();
const PORT = process.env.PORT || 3000;

// TypeScript interfaces — these exist only at compile time
interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
}

// Sample data
const users: User[] = [
  { id: 1, name: "Alice", email: "alice@example.com", role: "admin" },
  { id: 2, name: "Bob", email: "bob@example.com", role: "user" },
  { id: 3, name: "Charlie", email: "charlie@example.com", role: "user" },
];

app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.json({
    message: "Multi-stage build with TypeScript!",
    nodeEnv: process.env.NODE_ENV || "development",
    endpoints: ["/users", "/users/:id", "/health"],
  });
});

app.get("/users", (_req: Request, res: Response) => {
  res.json(users);
});

app.get("/users/:id", (req: Request, res: Response) => {
  const user = users.find((u) => u.id === parseInt(req.params.id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

app.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`[Multi-Stage App] Running on port ${PORT}`);
});
