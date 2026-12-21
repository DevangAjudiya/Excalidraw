
FROM node:24-alpine

RUN corepack enable && corepack prepare pnpm@9.15.4 --activate

WORKDIR /app


COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./

COPY apps/excalidraw-frontend/package.json apps/excalidraw-frontend/package.json

COPY packages/common/package.json packages/common/package.json



RUN pnpm install --frozen-lockfile


COPY . .


RUN pnpm --filter excalidraw-frontend build

EXPOSE 3000

CMD ["pnpm", "--filter", "excalidraw-frontend", "start"]
