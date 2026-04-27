# 📺 Content Broadcasting System (CBS)

![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg?logo=node.js)
![Express.js](https://img.shields.io/badge/Express.js-Fast-lightgrey.svg?logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-blue.svg?logo=postgresql)
![Prisma ORM](https://img.shields.io/badge/Prisma-ORM-1B222D.svg?logo=prisma)
![Swagger](https://img.shields.io/badge/Swagger-OpenAPI_3.0-85EA2D.svg?logo=swagger)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

A robust, production-ready Node.js backend for managing, approving, and broadcasting educational content on a deterministic, time-based rotation schedule.

---

## ✨ Key Features

- **🔐 Role-Based Access Control (RBAC):** Secure authentication with JWT. Segregates capabilities between `TEACHER` and `PRINCIPAL` roles.
- **📚 Content Management:** Teachers can upload images (JPG/PNG/GIF) with specific scheduling metadata.
- **✅ Approval Workflow:** Principals can review, approve, or reject uploaded content.
- **🔄 Deterministic Rotation Algorithm:** A custom, time-based mathematical scheduling algorithm ensures screens globally sync and display the correct live content without stateful sessions.
- **📖 Interactive API Documentation:** Fully documented via **Swagger (OpenAPI 3.0)**, available at `/api-docs`.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 20+
- **PostgreSQL** 14+
- **npm** 9+

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/DevRony04/content-broadcasting-system.git
cd content-broadcasting-system

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env and set your DATABASE_URL

# 4. Generate Prisma Client & Run Migrations
npm run prisma:generate
npm run prisma:migrate

# 5. Seed the database with default users
npm run seed

# 6. Start the development server
npm run dev
```

The server will start at `http://localhost:3000` (or your configured port).
Live deployment is available at: 👉 **[https://content-broadcasting-system-fi5u.onrender.com/](https://content-broadcasting-system-fi5u.onrender.com/)**

---

## 👥 Seeded Users (for testing)

Upon running `npm run seed`, the following users are created automatically:

| Role        | Name               | Email                  | Password      |
|-------------|--------------------|------------------------|---------------|
| `PRINCIPAL` | Dr. Sarah Williams | principal@school.com   | `password123` |
| `TEACHER`   | John Doe           | teacher1@school.com    | `password123` |
| `TEACHER`   | Jane Smith         | teacher2@school.com    | `password123` |

---

## 📚 API Documentation

This project uses **Swagger UI** for beautiful, interactive API documentation. 

Once the server is running locally or using the live deployment, navigate to:  
👉 **[https://content-broadcasting-system-fi5u.onrender.com/api-docs](https://content-broadcasting-system-fi5u.onrender.com/api-docs)**

From there, you can view all endpoints, request/response schemas, and interact with the API directly.
**Tip:** To access protected endpoints, use the `/api/auth/login` endpoint, copy the returned token, and click the green **Authorize** button at the top of the Swagger UI.

---

## 🔄 Content Lifecycle & Rotation Logic

### The Workflow
```text
Upload ──> PENDING ──> Approve ──> APPROVED ──> Visible in Live Broadcast
                   └──> Reject ──> REJECTED ──> Never visible
```
*Only **APPROVED** content within valid `startTime` and `endTime` windows will appear in the broadcast feed.*

### Deterministic Rotation Algorithm
For each subject, approved content rotates automatically:
1. Items are sorted sequentially by their creation date.
2. A **base time** is established from the creation date of the first item.
3. The **total cycle duration** is calculated (summing the `rotationDuration` of all items).
4. A **current position** is calculated using modular arithmetic: `(currentTime - baseTime) % totalCycle`.
5. The algorithm walks through the items to determine which item's window the `currentPosition` falls into.

This ensures all client displays perfectly synchronize content switches without relying on web sockets or maintaining active server state.

---

## 📁 Project Architecture

```text
src/
├── config/
│   └── swagger.js                # OpenAPI 3.0 configuration
├── controllers/                  # Route handlers (auth, content, approval, broadcast)
├── lib/
│   └── prisma.js                 # Singleton Prisma client instance
├── middlewares/                  # JWT auth, RBAC, Multer upload, Body validation
├── prisma/                       
│   ├── schema.prisma             # Database models
│   └── seed.js                   # Database seeder
├── routes/                       # Express route definitions
├── services/                     # Core business logic & rotation algorithm
├── utils/                        # Error classes & response formatters
├── app.js                        # Express application setup & middleware chain
└── server.js                     # Application entry point
```

---

## ⚙️ Technical Constraints & Assumptions

- **Uploads:** Currently uses local file storage (`/uploads`). Accepts `image/jpeg`, `image/png`, `image/gif` up to 10MB. For high-scale production, this should be migrated to AWS S3 or a similar block storage provider.
- **Timezones:** All times are stored in UTC. Clients must send ISO-8601 formatted date strings.
- **Data Fetching:** Currently returns all records. Cursor-based pagination should be implemented for large-scale deployments.

---

## 📄 License

This project is licensed under the **MIT License**.
