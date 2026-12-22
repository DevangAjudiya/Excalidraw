
FROM node:24-alpine

RUN corepack enable && corepack prepare pnpm@9.15.4 --activate

WORKDIR /app


COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./

COPY apps/excelidraw-frontend/package.json apps/excelidraw-frontend/package.json
COPY packages/ui/package.json packages/ui/package.json
COPY packages/common/package.json packages/common/package.json



RUN pnpm install --frozen-lockfile


COPY . .
ARG NEXT_PUBLIC_HTTP_BACKEND
ARG NEXT_PUBLIC_WS_URL

ENV NEXT_PUBLIC_HTTP_BACKEND=$NEXT_PUBLIC_HTTP_BACKEND
ENV NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL

RUN pnpm --filter excelidraw-frontend build

EXPOSE 3000

CMD ["pnpm", "--filter", "excelidraw-frontend", "start"]
