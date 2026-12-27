# StudyFlow API

StudyFlow API is a task board backend built with Express 5 and ES modules that manages tasks in memory without an external database. Team members: Muratbek Ibrai (leader), Omar, Nurzhan, Arnur.

## Requirements & Setup

- Node.js: 22.x or newer (LTS recommended)
- Install dependencies: `npm ci`
- Start in watch mode: `npm run dev`
- Start in production mode: `npm start`
- Port: defaults to `3000`; override via the `PORT` environment variable (for example, `PORT=4000 npm run dev`)

## Architecture Overview

The backend follows a layered MVC-style layout with ES modules (`import` / `export`):

- `app.js` configures middleware, static client serving, API routes, 404 handling, and the 4-argument error handler, then exports the Express app.
- `server.js` imports `app.js` and starts the HTTP server with `app.listen`.
- `routes/` maps URLs to controller functions.
- `controllers/` validates `req.body` and `req.query`, coordinates model calls, and returns HTTP responses.
- `models/` holds the in-memory task array and CRUD/query helpers.
- `middleware/` provides request logging (method, URL, status code, duration in ms), `Number()` ID validation, JSON 404 handling, and centralized error formatting without stack traces.

## Endpoints

| Method | Path             | Request Body                                                                                                                                           | Success Code | Error Codes   |
| ------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ | ------------- |
| GET    | `/api/tasks`     | None (optional query: `search`, `limit`)                                                                                                               | 200          | 400, 500      |
| GET    | `/api/tasks/:id` | None                                                                                                                                                   | 200          | 400, 404, 500 |
| POST   | `/api/tasks`     | `{ "title": "string", "status": "todo \| in_progress \| done", "description"?: "string", "priority"?: "low \| medium \| high", "dueDate"?: "string" }` | 201          | 400, 500      |
| PUT    | `/api/tasks/:id` | `{ "title": "string", "status": "todo \| in_progress \| done", "description"?: "string", "priority"?: "low \| medium \| high", "dueDate"?: "string" }` | 200          | 400, 404, 500 |
| PATCH  | `/api/tasks/:id` | `{ "title"?: "string", "status"?: "todo \| in_progress \| done" }`                                                                                     | 200          | 400, 404, 500 |
| DELETE | `/api/tasks/:id` | None                                                                                                                                                   | 204          | 400, 404, 500 |

## Query Parameters & Validation Rules

- `GET /api/tasks?search=<text>&limit=<n>`: filters tasks case-insensitively and slices up to `limit` items (`400` if `limit` is negative or non-integer).
- `/:id` routes: parsed with `Number()`, rejected with `400` if not a positive integer.
- `POST` / `PUT` / `PATCH`: validate object shape, required/provided fields, non-empty `title`, and allowed `status` values (`400` on invalid input; `404` when updating/deleting a missing ID).
- Every route branch sends exactly one response; unknown routes return JSON `404`, and unhandled errors return JSON without exposing stack traces.

## Folder Structure

- `src/` — application entrypoints (`app.js`, `server.js`) and layered backend source directories.
- `routes/` — Express Router definitions mounted at `/api/tasks`.
- `controllers/` — request validation, query/body handling, and HTTP status responses.
- `models/` — in-memory task store and data access functions.
- `middleware/` — request logger, ID validator, 404 handler, and centralized error middleware.

## Example Request & Response

```bash
curl -i http://localhost:3000/api/tasks/999
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"error":"Task with id 999 not found"}
```
