FROM node:24-alpine

RUN corepack enable && corepack prepare pnpm@9.15.4 --activate

WORKDIR /app


COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./

COPY apps/ws-backend/package.json apps/ws-backend/package.json
COPY packages/common/package.json packages/common/package.json
COPY packages/backend-common/package.json packages/backend-common/package.json
COPY packages/db/package.json packages/db/package.json

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm exec turbo run build --filter=ws-backend...

EXPOSE 8082
EXPOSE 6379
CMD ["pnpm", "--filter", "ws-backend", "start"]