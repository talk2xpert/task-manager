# Task Manager API

A lightweight RESTful API for creating, retrieving, updating, filtering, and deleting tasks. Built with **Node.js** and **Express**, with the supplied Airtribe test suite retained.

## Contents

- [Features](#features)
- [Technology](#technology)
- [Prerequisites](#prerequisites)
- [Getting started](#getting-started)
- [Running the tests](#running-the-tests)
- [API reference](#api-reference)
- [Task data model](#task-data-model)
- [Storage behaviour](#storage-behaviour)
- [Troubleshooting and development notes](#troubleshooting-and-development-notes)
- [Project structure](#project-structure)

## Features

- Create a task with a title, description, and completion status.
- Retrieve all tasks or retrieve one task by its ID.
- Filter the task list by completion status.
- Update an existing task.
- Delete a task.
- Validate request data and return appropriate HTTP status codes for invalid input and missing tasks.

## Technology

- **Runtime:** Node.js
- **Web framework:** Express.js
- **Testing:** Tap and Supertest

## Prerequisites

- Node.js 18 or later
- npm

Check your installed versions:

```bash
node --version
npm --version
```

## Getting started

### 1. Clone the repository

Replace `YOUR_GITHUB_USERNAME` and `YOUR_REPOSITORY_NAME` with your GitHub username and the repository name you want to use.

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPOSITORY_NAME.git
cd YOUR_REPOSITORY_NAME
```

For example, if your GitHub username is `your-username` and your repository is `task-manager`, use:

```bash
git clone https://github.com/your-username/task-manager.git
cd task-manager
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the API

```bash
node app.js
```

The API listens at:

```text
http://localhost:3000
```

Keep the terminal running while making requests. Stop the server with `Ctrl+C`.

## Running the tests

Run the supplied test suite with:

```bash
npm run test
```

The test suite covers task creation, validation, listing, retrieval by ID, updates, and deletion.

The project test script runs the test file directly with Node.js. The test file itself uses Tap and Supertest; this approach preserves and executes the supplied test cases.

## API reference

Base URL: `http://localhost:3000`

| Method | Endpoint | Purpose | Successful response |
|---|---|---|---|
| `GET` | `/tasks` | Retrieve all tasks | `200 OK` |
| `GET` | `/tasks/:id` | Retrieve a task by ID | `200 OK` |
| `POST` | `/tasks` | Create a task | `201 Created` |
| `PUT` | `/tasks/:id` | Update a task | `200 OK` |
| `DELETE` | `/tasks/:id` | Delete a task | `200 OK` |

### Retrieve all tasks

```http
GET /tasks
```

Optional completion filter:

```http
GET /tasks?completed=true
GET /tasks?completed=false
```

### Retrieve one task

```http
GET /tasks/1
```

### Create a task

```http
POST /tasks
Content-Type: application/json
```

Request body:

```json
{
  "title": "Complete assignment",
  "description": "Implement the Task Manager API",
  "completed": false
}
```

Example using `curl`:

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Complete assignment","description":"Implement the Task Manager API","completed":false}'
```

### Update a task

```http
PUT /tasks/1
Content-Type: application/json
```

Request body:

```json
{
  "title": "Review assignment",
  "description": "Review and test the Task Manager API",
  "completed": true
}
```

### Delete a task

```http
DELETE /tasks/1
```

## Task data model

A task has the following structure:

| Field | Type | Description |
|---|---|---|
| `id` | Number | Unique task identifier, assigned by the API |
| `title` | String | Task title; must not be empty |
| `description` | String | Task description |
| `completed` | Boolean | Whether the task is complete |

Example:

```json
{
  "id": 1,
  "title": "Set up environment",
  "description": "Install Node.js, npm, and git",
  "completed": true
}
```

## Error handling

The API uses HTTP status codes to communicate request outcomes:

| Status | Meaning |
|---|---|
| `400 Bad Request` | Invalid request data or invalid task ID |
| `404 Not Found` | The requested task or route does not exist |
| `500 Internal Server Error` | Unexpected server-side error |

## Storage behaviour

The API loads its initial task list from `task.json` when the application starts and manages subsequent changes in memory. **Changes made through the API are not written back to `task.json`**, so they are reset when the server restarts.

## Troubleshooting and development notes

### Tap CLI did not complete on Node.js 26

During development on Node.js `v26.13.0`, invoking the Tap command-line runner (`tap test/server.test.js --disable-coverage`) did not complete. The runner reported no tests found and eventually terminated the test process with `SIGKILL`.

The test file was then executed directly with Node.js:

```bash
node test/server.test.js
```

This successfully ran all 10 supplied test cases and all 19 assertions. To make the standard project command work in this environment, the `test` script in `package.json` was set to:

```json
"test": "node test/server.test.js"
```

The tests continue to use Tap and Supertest. This changes how the test file is launched; it does not remove or skip the supplied assertions.

## Project structure

```text
YOUR_REPOSITORY_NAME/
├── app.js                 # Express application and API routes
├── task.json              # Initial task data
├── package.json           # Project metadata, dependencies, and scripts
├── package-lock.json      # Locked dependency versions
└── test/
    └── server.test.js     # Supplied API tests
```

## Notes

- The API expects JSON request bodies for task creation and updates.
- Task IDs are generated by the application.
- The supplied `test/server.test.js` file is retained as the assignment test suite.
