
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Middleware: parse incoming JSON requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. In-memory task storage, initialised from task.json
const dataPath = path.join(__dirname, "task.json");
const initialData = JSON.parse(fs.readFileSync(dataPath, "utf8"));

let tasks = initialData.tasks.map(task => ({ ...task }));

// Generate unique IDs starting after the highest existing ID
let nextId = Math.max(0, ...tasks.map(task => task.id)) + 1;

// 3. Validate task input
function validateTask(req, res, next) {
    const { title, description, completed } = req.body || {};

    if (typeof title !== "string" || title.trim() === "") {
        return res.status(400).json({
            error: "Title is required and must be a non-empty string"
        });
    }

    if (typeof description !== "string") {
        return res.status(400).json({
            error: "Description must be a string"
        });
    }

    if (typeof completed !== "boolean") {
        return res.status(400).json({
            error: "Completed must be a boolean"
        });
    }

    next();
}

// Validate task ID from URL
function getTaskId(req, res) {
    const id = req.params.id;

    if (!/^[1-9]\d*$/.test(id)) {
        res.status(400).json({
            error: "Task ID must be a positive integer"
        });
        return null;
    }

    return Number(id);
}

// 4. POST /tasks - Create a new task
app.post("/tasks", validateTask, (req, res) => {
    const { title, description, completed } = req.body;

    const newTask = {
        id: nextId++,
        title: title.trim(),
        description: description.trim(),
        completed
    };

    tasks.push(newTask);

    return res.status(201).json(newTask);
});

// 5. GET /tasks - Retrieve all tasks
// Supports filtering using ?completed=true or false
app.get("/tasks", (req, res) => {
    const { completed } = req.query;

    if (
        completed !== undefined &&
        completed !== "true" &&
        completed !== "false"
    ) {
        return res.status(400).json({
            error: "Completed must be true or false"
        });
    }

    let result = tasks;

    if (completed !== undefined) {
        const status = completed === "true";
        result = tasks.filter(task => task.completed === status);
    }

    return res.status(200).json(result);
});

// 6. GET /tasks/:id - Retrieve a task by ID
app.get("/tasks/:id", (req, res) => {
    const id = getTaskId(req, res);

    if (id === null) return;

    const task = tasks.find(task => task.id === id);

    if (!task) {
        return res.status(404).json({
            error: "Task not found"
        });
    }

    return res.status(200).json(task);
});

// 7. PUT /tasks/:id - Update an existing task
app.put("/tasks/:id", validateTask, (req, res) => {
    const id = getTaskId(req, res);

    if (id === null) return;

    const task = tasks.find(task => task.id === id);

    if (!task) {
        return res.status(404).json({
            error: "Task not found"
        });
    }

    task.title = req.body.title.trim();
    task.description = req.body.description.trim();
    task.completed = req.body.completed;

    return res.status(200).json(task);
});

// 8. DELETE /tasks/:id - Delete a task
app.delete("/tasks/:id", (req, res) => {
    const id = getTaskId(req, res);

    if (id === null) return;

    const index = tasks.findIndex(task => task.id === id);

    if (index === -1) {
        return res.status(404).json({
            error: "Task not found"
        });
    }

    const deletedTask = tasks.splice(index, 1)[0];

    return res.status(200).json(deletedTask);
});

// 9. Handle unknown routes
app.use((req, res) => {
    return res.status(404).json({
        error: "Route not found"
    });
});

// 10. Handle unexpected errors, including malformed JSON
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            error: "Invalid JSON request body"
        });
    }

    console.error(err);

    return res.status(500).json({
        error: "Internal server error"
    });
});

// 11. Start server only when app.js is executed directly.
// When imported by Supertest, no persistent server is started.
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is listening on port ${PORT}`);
    });
}

// Export Express app for Airtribe tests and Supertest
module.exports = app;
