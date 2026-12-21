# Excalidraw Collaborative Whiteboard

A real-time collaborative drawing and whiteboard application built with a **pnpm** + **Turborepo** monorepo architecture. Users can sign up, create or join drawing rooms by slug, and sketch together on a shared canvas in real time.

## 🚀 Tech Stack

### Frontend (`apps/excalidraw-feontend`)
- **Next.js 15 (App Router)** — Landing page, authentication (`/signin`, `/signup`), dashboard (`/dashboard`), and collaborative canvas (`/canvas`).
- **React 19** — UI and HTML5 Canvas rendering.
- **Tailwind CSS** & **Lucide React** — Styling and icons.
- **Axios** — HTTP client for communicating with the REST API.

### Backend
- **Node.js & Express (`apps/http-backend`)** — REST API for user authentication, room creation/lookup, and persisted canvas shapes/messages.
- **WebSockets (`apps/ws-backend`, `ws`)** — Real-time signaling server for broadcasting drawing updates to connected clients in a room.
- **Prisma ORM & PostgreSQL (`packages/db`)** — Relational database layer (`@repo/db`) for users, rooms, and persisted room data.
- **JWT (`jsonwebtoken`)** — Token-based authentication across HTTP and WebSocket connections.

---

## 🏗️ Monorepo Architecture

### Apps
- **`apps/excalidraw-feontend`**: Next.js application (`excelidraw-frontend`) hosting the UI, authentication flows, dashboard, and interactive drawing canvas.
- **`apps/http-backend`**: Express REST API for signup, signin, room creation, and loading existing room state.
- **`apps/ws-backend`**: WebSocket server that authenticates connections and broadcasts real-time canvas events to room participants.

### Shared Packages
- **`packages/db`**: Prisma schema, migrations, and generated database client (`@repo/db`).
- **`packages/ui`**: Shared React UI components used by the frontend.
- **`packages/common`**: Shared utilities and Zod validation schemas.
- **`packages/backend-common`**: Shared configuration and helpers for backend services.
- **`packages/eslint-config`**, **`packages/tailwind-config`**, **`packages/typescript-config`**: Shared tooling configurations across the workspace.

---

## 🗄️ Database Schema

Defined in `packages/db/prisma/schema.prisma`:
- **`User`**: Stores `id`, `email`, `password`, `name`, optional `photo`, and relations to rooms and chats.
- **`room`**: Represents a drawing room with a unique `slug`, `adminId`, and timestamps.
- **`chat`**: Stores serialized room messages/shape payloads linked to a `User` and a `room`.

---

## 🛠️ Getting Started

### Prerequisites
- **Node.js** `>= 18`
- **pnpm** (`pnpm@9.0.0`)
- **PostgreSQL** (local instance or cloud database)

### Installation
1. Install dependencies from the monorepo root:
   ```bash
   pnpm install
   ```

2. Configure environment variables:
   - Set `DATABASE_URL` in `packages/db/.env`.
   - Set `JWT_SECRET` (and any port/API URL variables) in `apps/http-backend`, `apps/ws-backend`, and `apps/excalidraw-feontend/.env.local` (see `.env.example` in `apps/excalidraw-feontend`).

3. Push the Prisma schema and generate the client:
   ```bash
   pnpm --filter @repo/db run db:push
   pnpm --filter @repo/db run generate
   ```

### Running the App
Start all apps and packages in development mode using Turborepo:
```bash
pnpm dev
```

Other useful root scripts:
- `pnpm build` — Build all apps and packages via Turborepo.
- `pnpm lint` — Run linting across the monorepo.
- `pnpm check-types` — Run TypeScript type checking across workspaces.
- `pnpm format` — Format `.ts`, `.tsx`, and `.md` files with Prettier.
