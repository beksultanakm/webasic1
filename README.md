# Assignment 1: Expenses API (pure Node.js)

A small REST-style JSON API built with Node.js built-in modules only (`http`, `fs/promises`, `path`, `url`, `crypto`). No Express, no runtime dependencies. Data is stored in `data/expenses.json`.

| | |
|---|---|
| Student | Akmakhan Beksultan |
| Group | SE-2530 |
| Last digit of student ID | 9 |
| Variant | 9: Expenses, `/api/expenses`, filter by `category` |

## Resource fields

| Field | Type | Required | Rule |
|---|---|---|---|
| `description` | string | yes | non-empty |
| `amount` | number | yes | greater than 0 |
| `category` | string | yes | non-empty |
| `date` | string | no | valid date, `YYYY-MM-DD` |
| `id` | string | set by server | `crypto.randomUUID()` |
| `createdAt`, `updatedAt` | string | set by server | ISO 8601 |

Values for `id`, `createdAt`, `updatedAt` and any unknown fields sent by the client are ignored.

## Install and run

Requires Node.js 22 or newer.

```bash
npm install      # no dependencies, creates package-lock.json
npm start        # node src/server.js
npm run dev      # node --watch src/server.js (restarts on file changes)
```

The server listens on `process.env.PORT`, or on `3000` if it is not set:

```bash
PORT=4000 npm start
```

## Project structure

```
src/
  server.js    creates the HTTP server, request logger, top-level error handling
  router.js    parses the URL, matches method + path (with :id), 404 and 405
  handlers.js  one function per endpoint
  storage.js   readAll() / writeAll() with fs/promises
  validate.js  validation rules for the Expenses variant
  utils.js     sendJson(), sendError(), parseBody(), HttpError
data/
  expenses.json                        sample records
postman/
  assignment1.postman_collection.json  Postman collection (v2.1)
```

## Endpoints

| Method | Path | Action | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | |
| GET | `/api/expenses` | List all, optional `?category=` filter | 200 | |
| GET | `/api/expenses/:id` | Get one expense | 200 | 404 |
| POST | `/api/expenses` | Create an expense | 201 + `Location` | 400 |
| PUT | `/api/expenses/:id` | Replace an expense (all required fields) | 200 | 400, 404 |
| PATCH | `/api/expenses/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/expenses/:id` | Delete an expense | 204 | 404 |

An unknown path returns 404. A known path with an unsupported method returns 405 with an `Allow` header. An unexpected error returns 500 with a generic message.

### curl examples

Replace `<id>` with an id from the list response.

```bash
# API info
curl http://localhost:3000/

# List all expenses
curl http://localhost:3000/api/expenses

# Filter by category (case-insensitive exact match)
curl "http://localhost:3000/api/expenses?category=food"

# Get one expense
curl http://localhost:3000/api/expenses/<id>

# Create
curl -X POST http://localhost:3000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"description":"Coffee","amount":900,"category":"food","date":"2026-12-20"}'

# Replace
curl -X PUT http://localhost:3000/api/expenses/<id> \
  -H "Content-Type: application/json" \
  -d '{"description":"Coffee and cake","amount":1800,"category":"food","date":"2026-12-20"}'

# Partial update
curl -X PATCH http://localhost:3000/api/expenses/<id> \
  -H "Content-Type: application/json" \
  -d '{"amount":2000}'

# Delete
curl -X DELETE http://localhost:3000/api/expenses/<id>
```

## Response format

```json
{ "data": { "id": "...", "description": "Coffee", "amount": 900, "category": "food" } }
{ "count": 2, "data": [ ... ] }
{ "error": { "status": 400, "message": "Validation failed", "details": ["amount must be a number greater than 0"] } }
```

Every JSON response has the header `Content-Type: application/json; charset=utf-8`. A 204 response has an empty body.

## Logging

Every request is logged when the response finishes:

```
[2026-12-20T09:59:46.067Z] POST /api/expenses 201 - 3ms
```

## Testing

Import `postman/assignment1.postman_collection.json` into Postman. It contains one request for each of the 7 endpoints and 4 error cases (invalid JSON, validation error, 404, 405). Run "Create expense" first: it saves the new id into the `expenseId` collection variable, which the other requests use.

## AI usage statement

<!-- Write this honestly before you submit. For example: -->
I used Claude (Anthropic) to help plan the project structure, draft the code and README, and prepare for the defense. I reviewed, tested and can explain every part of the code.
