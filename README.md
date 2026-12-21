# Real-Time Chat Application

A high-performance, real-time chat application built using a modern full-stack Turborepo architecture. Users can create chat rooms, join via unique slugs, and instantly communicate with others in real-time.

## 🚀 Tech Stack

This project is built with a highly scalable monorepo setup using **pnpm** workspaces and **Turborepo**.

### Frontend
- **Next.js (App Router)** - React framework for the web dashboard, chat interface, and UI.
- **Tailwind CSS** - Utility-first CSS framework for beautiful and responsive styling.
- **React** - UI Library.

### Backend
- **Node.js & Express** - HTTP REST API (`http-backend`) for user authentication and room management.
- **WebSockets (ws)** - Real-time signaling server (`ws-backend`) for live messaging and presence.
- **Prisma ORM** - Database interaction layer with strong type safety.
- **PostgreSQL** - Relational database for persistently storing users, rooms, and chat history.
- **JWT (JSON Web Tokens)** - Secure user authentication.

---

## 🏗️ Architecture

This repository uses a monorepo structure with separated concerns:

### Apps
- **`apps/web`**: The main Next.js application containing the chat dashboard, authentication flows, and live chat rooms.
- **`apps/http-backend`**: REST API handling user signup, login, and room creation.
- **`apps/ws-backend`**: WebSocket server responsible for broadcasting live chat messages to connected clients in real-time.

### Packages (Shared)
- **`packages/db`**: Prisma schema, migrations, and generated database client (`@repo/db`).
- **`packages/ui`**: Shared React components (Buttons, Inputs, Modals) used across the frontend.
- **`packages/common`**: Shared utility functions, constants, and Zod validation schemas.
- **`packages/backend-common`**: Shared logic for backend services (Express middleware & WebSockets).
- **`packages/*-config`**: Shared configurations for ESLint, Tailwind, and TypeScript across the monorepo.

---

## 🗄️ Database Schema

The core models driving the app include:
- **User**: Stores authentication details (email, encrypted password) and profile info.
- **Room**: Represents a chat room, linked to an admin, identified by a unique `slug`.
- **Chat**: Represents messages sent within a room, linking Users to Rooms with timestamps.

---

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- pnpm
- PostgreSQL (running locally or via a cloud provider)

### Installation
1. Install dependencies from the root directory:
   ```bash
   pnpm install
   ```

2. Set up environment variables:
   - Create `.env` files in `packages/db`, `apps/http-backend`, and `apps/ws-backend` (e.g., `DATABASE_URL`, `JWT_SECRET`).

3. Initialize the database:
   ```bash
   pnpm --filter @repo/db run db:push
   pnpm --filter @repo/db run generate
   ```

### Running the App
Start all apps simultaneously using Turborepo:
```bash
pnpm dev
```
*(This command will boot up the Next.js frontend, the Express API, and the WebSocket server concurrently).*
