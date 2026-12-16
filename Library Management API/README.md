# Library Management API

A REST API for managing books and student issue/return records, built with Node.js, Express, MongoDB, and Mongoose. The PDF assignment is treated as the requirements source: all listed endpoints and business rules are implemented; its GitHub submission instruction is intentionally excluded.

## Project structure

```text
library-management-api/
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── src/
    ├── app.js
    ├── server.js
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── bookController.js
    │   └── issueController.js
    ├── middleware/
    │   └── errorHandler.js
    ├── models/
    │   ├── Book.js
    │   └── Issue.js
    ├── routes/
    │   ├── bookRoutes.js
    │   └── issueRoutes.js
    └── utils/
    │   └── validation.js
```

## Requirements

- Node.js 18 or newer and npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`, then set `MONGODB_URI` for your database. The example connects to a local database named `library_management`.
3. Start MongoDB if using a local database.
4. Start the API:

   ```bash
   npm run dev
   ```

   Or use `npm start` for the regular Node.js server. The API listens on `http://localhost:3000` by default. `GET /health` confirms the process is responding.

## Environment variables

```dotenv
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/library_management
```

Do not commit `.env`; it is ignored by Git. For Atlas, set `MONGODB_URI` to the connection string from your cluster.

## API endpoints

All API routes are under `/api`. JSON request bodies use `Content-Type: application/json`.

| Method | Endpoint | Success | Purpose |
|---|---|---:|---|
| POST | `/api/books` | 201 | Create a book |
| GET | `/api/books` | 200 | List books |
| GET | `/api/books/:id` | 200 | Get one book |
| PUT | `/api/books/:id` | 200 | Update one or more book fields |
| DELETE | `/api/books/:id` | 200 | Delete a book (blocked while it has active issues) |
| POST | `/api/issues` | 201 | Issue an available book to a student |
| GET | `/api/issues` | 200 | List issues with populated book details |
| PUT | `/api/issues/:id/return` | 200 | Return an issued book |
| GET | `/health` | 200 | Health check |

Errors use a JSON body with `success: false`. Invalid input/IDs and already-returned issues use 400; missing records use 404; unexpected server/database errors use 500.

## Sample requests and responses

The IDs below are examples. Replace them with IDs returned by your MongoDB database. Responses are shortened where noted; the API returns the complete stored document fields.

### 1. Create a book

```http
POST /api/books
Content-Type: application/json
```

```json
{ "title": "The Hobbit", "author": "J. R. R. Tolkien", "copies": 3 }
```

`201 Created`

```json
{
  "success": true,
  "message": "Book created.",
  "data": {
    "_id": "675abc1234567890abcdef01",
    "title": "The Hobbit",
    "author": "J. R. R. Tolkien",
    "copies": 3,
    "createdAt": "2026-12-16T10:00:00.000Z",
    "updatedAt": "2026-12-16T10:00:00.000Z"
  }
}
```

### 2. List books

```http
GET /api/books
```

`200 OK` — `data` is an array of book documents, sorted by title.

```json
{ "success": true, "count": 1, "data": [{ "_id": "675abc1234567890abcdef01", "title": "The Hobbit", "author": "J. R. R. Tolkien", "copies": 3 }] }
```

### 3. Get one book

```http
GET /api/books/675abc1234567890abcdef01
```

`200 OK`

```json
{ "success": true, "data": { "_id": "675abc1234567890abcdef01", "title": "The Hobbit", "author": "J. R. R. Tolkien", "copies": 3 } }
```

### 4. Update a book

`PUT` accepts one or more fields. Fields not supplied remain unchanged.

```http
PUT /api/books/675abc1234567890abcdef01
Content-Type: application/json
```

```json
{ "copies": 5 }
```

`200 OK`

```json
{ "success": true, "message": "Book updated.", "data": { "_id": "675abc1234567890abcdef01", "title": "The Hobbit", "author": "J. R. R. Tolkien", "copies": 5 } }
```

### 5. Delete a book

```http
DELETE /api/books/675abc1234567890abcdef01
```

`200 OK`

```json
{ "success": true, "message": "Book deleted.", "data": { "id": "675abc1234567890abcdef01" } }
```

An active issue blocks deletion with `400 Bad Request`.

### 6. Issue a book

```http
POST /api/issues
Content-Type: application/json
```

```json
{ "studentName": "Asha Sharma", "bookId": "675abc1234567890abcdef01" }
```

`201 Created` — issuing atomically decreases the book's copies by one. The created issue embeds the populated `bookId` document.

```json
{
  "success": true,
  "message": "Book issued.",
  "data": {
    "_id": "675def1234567890abcdef02",
    "studentName": "Asha Sharma",
    "bookId": { "_id": "675abc1234567890abcdef01", "title": "The Hobbit", "author": "J. R. R. Tolkien", "copies": 2 },
    "status": "Issued",
    "issueDate": "2026-12-16T10:05:00.000Z"
  }
}
```

An unknown book or a book with no available copies returns `404 Not Found`.

### 7. List issue records

```http
GET /api/issues
```

`200 OK` — every `bookId` is populated with the book's title, author, and current copies.

```json
{
  "success": true,
  "count": 1,
  "data": [{
    "_id": "675def1234567890abcdef02",
    "studentName": "Asha Sharma",
    "bookId": { "_id": "675abc1234567890abcdef01", "title": "The Hobbit", "author": "J. R. R. Tolkien", "copies": 2 },
    "status": "Issued",
    "issueDate": "2026-12-16T10:05:00.000Z"
  }]
}
```

### 8. Return a book

```http
PUT /api/issues/675def1234567890abcdef02/return
```

`200 OK` — status becomes `Returned` and the associated book's copies increase by one.

```json
{
  "success": true,
  "message": "Book returned.",
  "data": {
    "_id": "675def1234567890abcdef02",
    "studentName": "Asha Sharma",
    "bookId": { "_id": "675abc1234567890abcdef01", "title": "The Hobbit", "author": "J. R. R. Tolkien", "copies": 3 },
    "status": "Returned",
    "issueDate": "2026-12-16T10:05:00.000Z"
  }
}
```

Repeating this request returns `400 Bad Request` and does not increase copies again. A nonexistent issue returns `404 Not Found`.

## Postman testing guide

1. Start MongoDB and run `npm run dev`.
2. In Postman, create a collection named **Library Management API** and set a collection variable `baseUrl` to `http://localhost:3000`.
3. Add the requests from the endpoint table. Use `{{baseUrl}}/api/...` for each URL and choose the listed method.
4. For JSON bodies, select **Body → raw → JSON** and copy the examples above.
5. Create a book and copy its returned `_id`. Use it as `bookId` in the issue request.
6. Copy the issue `_id` and use it for the return request. Send the return request twice to confirm the second request returns 400 and does not add a copy.
7. Verify stock with `GET {{baseUrl}}/api/books/:id` before issuing, after issuing, and after returning.
8. Try validation cases: missing title, blank author, negative/non-integer copies, malformed IDs, an unknown book ID, an unavailable book, and deleting a book with an active issue.

## Validation and business logic

- `title`, `author`, `studentName`, and `bookId` are required. Text values are trimmed and cannot be blank.
- `copies` is required when creating a book and must be a non-negative integer. Updates may supply any non-empty subset of the book fields.
- Mongoose stores issue status as `Issued` by default and issue date as the current date. Clients cannot directly set either field when creating an issue.
- Issue creation uses a conditional MongoDB decrement (`copies >= 1`) to prevent negative stock under concurrent requests. If issue-record creation fails, it restores the decremented copy.
- Returning uses a conditional status transition from `Issued` to `Returned`; only the request that wins that transition restores one copy. If the book update fails, the issue status is rolled back.
- Books with active issue records cannot be deleted, preserving the ability to return them.
- Errors are normalized to JSON by the central error handler. Mongoose validation and invalid values return 400; unexpected errors return 500.

## Notes

This assignment API has no authentication or authorization because the specification does not require them. For an internet-facing deployment, configure access control and restrict CORS origins for the intended client.
