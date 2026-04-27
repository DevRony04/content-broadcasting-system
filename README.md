# Content Broadcasting System (CBS)

A production-ready Node.js backend for managing, approving, and broadcasting educational content on a time-based rotation schedule.

## Prerequisites

- **Node.js** 20+ ([download](https://nodejs.org/))
- **PostgreSQL** 14+ running locally or remotely
- **npm** 9+ (ships with Node.js)

## Installation

```bash
# 1. Clone & enter the project
cd EduBroadcast

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL connection string

# 4. Generate Prisma client
npm run prisma:generate

# 5. Run database migrations
npm run prisma:migrate

# 6. Seed the database (1 principal, 2 teachers)
npm run seed

# 7. Start the server
npm run dev
```

The server starts at `http://localhost:3000`.

## Seeded Users

| Name              | Email                  | Password    | Role      |
|-------------------|------------------------|-------------|-----------|
| Dr. Sarah Williams| principal@school.com   | password123 | PRINCIPAL |
| John Doe          | teacher1@school.com    | password123 | TEACHER   |
| Jane Smith        | teacher2@school.com    | password123 | TEACHER   |

---

## API Endpoints

### Health Check

```bash
GET /api/health
```

### Authentication

#### Register
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "Alice Brown",
  "email": "alice@school.com",
  "password": "secret123",
  "role": "TEACHER"
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "teacher1@school.com",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "teacher1@school.com",
      "role": "TEACHER"
    }
  },
  "message": "Login successful"
}
```

### Content Management

> All content endpoints require `Authorization: Bearer <token>`

#### Upload Content (TEACHER only)
```bash
POST /api/content/upload
Authorization: Bearer <teacher_token>
Content-Type: multipart/form-data

Fields:
  file: <image file>           (required — jpeg/png/gif, max 10MB)
  title: "Algebra Basics"      (required)
  subject: "Mathematics"       (required)
  description: "Chapter 1"     (optional)
  startTime: "2026-04-27T08:00:00Z"  (optional, ISO-8601)
  endTime: "2026-04-27T18:00:00Z"    (optional, ISO-8601)
  rotationDuration: 5                (optional, default 5 minutes)
```

#### My Uploads (TEACHER only)
```bash
GET /api/content/my
Authorization: Bearer <teacher_token>
```

#### All Content (PRINCIPAL only)
```bash
GET /api/content/all
Authorization: Bearer <principal_token>
```

### Approval Workflow

> All approval endpoints require `Authorization: Bearer <principal_token>`

#### Approve Content
```bash
PATCH /api/approval/<content_id>/approve
Authorization: Bearer <principal_token>
```

#### Reject Content
```bash
PATCH /api/approval/<content_id>/reject
Authorization: Bearer <principal_token>
Content-Type: application/json

{
  "reason": "Image quality is too low for broadcast display"
}
```

### Broadcast (Public)

> No authentication required

#### Live Content for a Teacher
```bash
GET /api/broadcast/live/<teacher_id>
```

#### Live Content by Subject
```bash
GET /api/broadcast/live/<teacher_id>/Mathematics
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Algebra Basics",
      "subject": "Mathematics",
      "fileUrl": "uploads/abc123-algebra.jpg",
      "rotationDuration": 5,
      "uploadedBy": {
        "id": "uuid",
        "name": "John Doe"
      }
    }
  ],
  "message": "Live broadcast content retrieved"
}
```

---

## Response Format

All endpoints return a consistent JSON envelope:

```json
// Success
{
  "success": true,
  "data": { ... },
  "message": "Human-readable message"
}

// Error
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable error message"
}
```

## Content Lifecycle

```
  Upload → PENDING → Approve → APPROVED → Visible in /broadcast/live
                    → Reject  → REJECTED → Never visible
```

Only **APPROVED** content with valid `startTime` and `endTime` windows appears in broadcast results.

## Rotation Algorithm

For each subject, approved content rotates based on time:

1. Items sorted by `createdAt` (stable order)
2. A fixed **epoch** (earliest `startTime`) anchors the cycle
3. **Total cycle** = sum of all `rotationDuration` values
4. **Position** = `(now - epoch) % totalCycle`
5. Walk through items until `position` falls in an item's window

This ensures every client sees the same content at the same time — no session state needed.

## Upload Rules

| Rule          | Value                                |
|---------------|--------------------------------------|
| Allowed types | `image/jpeg`, `image/png`, `image/gif` |
| Max file size | 10 MB (10,485,760 bytes)             |
| Storage       | `uploads/` directory (local)         |
| File naming   | `{uuid}-{originalname}`             |

## Assumptions

1. **Single-server deployment** — file uploads are stored locally. For multi-server, use S3 + CDN.
2. **No email verification** — registration is immediate. Add email confirmation for production.
3. **Subject is free-text** — no predefined list. Schools can use any subject names.
4. **Time zones** — all times are stored and compared as UTC. Clients should send ISO-8601 with timezone offset.
5. **No pagination** — content lists return all records. Add cursor-based pagination for large datasets.

## Known Limitations

1. **No password reset flow** — would need email integration (nodemailer + token).
2. **No content editing** — once uploaded, content cannot be modified (only approved/rejected).
3. **No WebSocket push** — broadcast screens poll the API. Add Socket.io for real-time push.
4. **Local file storage** — not suitable for horizontal scaling. Migrate to cloud storage (S3).
5. **No rate limiting** — add `express-rate-limit` for production deployment.
6. **No audit logging** — approval actions are tracked via `approvedById`/`approvedAt` but there's no full audit trail.

## Project Structure

```
src/
├── controllers/
│   ├── auth.controller.js        # Register & login handlers
│   ├── content.controller.js     # Upload, list content
│   ├── approval.controller.js    # Approve / reject
│   └── broadcast.controller.js   # Public live feed
├── routes/
│   ├── auth.routes.js
│   ├── content.routes.js
│   ├── approval.routes.js
│   └── broadcast.routes.js
├── services/
│   ├── auth.service.js           # Password hashing, JWT signing
│   ├── content.service.js        # CRUD for content
│   ├── approval.service.js       # State machine logic
│   └── schedule.service.js       # ★ Rotation algorithm
├── middlewares/
│   ├── auth.middleware.js        # JWT verification
│   ├── rbac.middleware.js        # Role check factory
│   ├── upload.middleware.js      # Multer config
│   └── validate.middleware.js    # Request validation
├── utils/
│   ├── response.util.js         # { success, data, message } helpers
│   └── errors.util.js           # Custom error classes
├── lib/
│   └── prisma.js                # Singleton Prisma client
├── prisma/
│   ├── schema.prisma            # Database schema
│   └── seed.js                  # Seed data
├── app.js                       # Express app configuration
└── server.js                    # Entry point
```

## License

MIT
