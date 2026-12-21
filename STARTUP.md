# Startup Guide — Excalidraw Collaborative Whiteboard

Follow the steps below from the **monorepo root** (`Excalidraw/`).

---

## Service Ports

| Service | App | Default Port / URL |
| :--- | :--- | :--- |
| Frontend (Next.js) | `apps/excelidraw-frontend` | `http://localhost:3000` |
| HTTP Backend (Express) | `apps/http-backend` | `http://localhost:8080` |
| WebSocket Backend (`ws`) | `apps/ws-backend` | `ws://localhost:8082` |
| PostgreSQL | Database (`@repo/db`) | `localhost:5432` |

---

## Step 1: Add Environment Variables

Before starting the app (with Docker Compose or manually), create the environment files from each `.env.example`:

1. **`packages/db/.env`**
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/excalidraw
   ```
2. **`apps/http-backend/.env`**
   ```env
   JWT_SECRET=replace_with_a_strong_random_secret
   DATABASE_URL=postgresql://user:password@localhost:5432/excalidraw
   ```
3. **`apps/ws-backend/.env`**
   ```env
   JWT_SECRET=replace_with_a_strong_random_secret
   DATABASE_URL=postgresql://user:password@localhost:5432/excalidraw
   ```
4. **`apps/excelidraw-frontend/.env.local`**
   ```env
   NEXT_PUBLIC_HTTP_BACKEND=http://localhost:8080
   NEXT_PUBLIC_WS_URL=ws://localhost:8082
   ```

> **Notes:**
> - `JWT_SECRET` must be identical in `apps/http-backend/.env` and `apps/ws-backend/.env`.
> - If you run `http-backend` and `ws-backend` in Docker while PostgreSQL runs on your host machine, use `host.docker.internal` instead of `localhost` in `DATABASE_URL`.

---

## Option 1: Startup with Docker Compose

Make sure **Docker** is running and your PostgreSQL database has the schema pushed (`pnpm --filter @repo/db run db:push`), then run:

```bash
docker compose up --build
```

To run in the background (detached mode):

```bash
docker compose up -d --build
```

To stop all containers:

```bash
docker compose down
```

Once started, open `http://localhost:3000` in your browser.

---

## Option 2: Manual Startup (Local Development)

### Prerequisites
- **Node.js** `>= 18`
- **pnpm** (`9.x`)
- **PostgreSQL** running locally or via Docker/cloud

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Push Database Schema & Generate Prisma Client
```bash
pnpm --filter @repo/db run db:push
pnpm --filter @repo/db run generate
```

### 3. Start the Application

Start all apps together with Turborepo:
```bash
pnpm dev
```

Or start each service individually in separate terminals:
```bash
# Terminal 1 - HTTP Backend (port 8080)
pnpm --filter http-backend dev

# Terminal 2 - WebSocket Backend (port 8082)
pnpm --filter ws-backend dev

# Terminal 3 - Frontend (port 3000)
pnpm --filter excelidraw-frontend dev
```

Once started, open `http://localhost:3000` in your browser.
