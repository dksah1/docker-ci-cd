const express = require("express");
const morgan = require("morgan");

const app = express();
const PORT = process.env.PORT || 3000;

// HTTP request logger
app.use(morgan("dev"));

// JSON body parser
app.use(express.json());

// In-memory todo list (to demonstrate a slightly more complex app)
let todos = [
  { id: 1, title: "Learn Docker basics", done: true },
  { id: 2, title: "Understand layers", done: false },
  { id: 3, title: "Master .dockerignore", done: false },
];

// GET all todos
app.get("/todos", (req, res) => {
  res.json(todos);
});

// GET single todo
app.get("/todos/:id", (req, res) => {
  const todo = todos.find((t) => t.id === parseInt(req.params.id));
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
});

// POST new todo
app.post("/todos", (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });

  const todo = {
    id: todos.length > 0 ? Math.max(...todos.map((t) => t.id)) + 1 : 1,
    title,
    done: false,
  };
  todos.push(todo);
  res.status(201).json(todo);
});

// PATCH toggle done
app.patch("/todos/:id", (req, res) => {
  const todo = todos.find((t) => t.id === parseInt(req.params.id));
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  todo.done = !todo.done;
  res.json(todo);
});

// DELETE todo
app.delete("/todos/:id", (req, res) => {
  const index = todos.findIndex((t) => t.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Todo not found" });
  todos.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Todo API running on port ${PORT}`);
});
