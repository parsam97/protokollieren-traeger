# syntax=docker/dockerfile:1.7

# ---- builder ----
# Build tools (python3/make/g++) are included as a safety net for better-sqlite3's
# native binding. Prebuilds for glibc/x64 usually cover us and node-gyp is skipped,
# but if a prebuild is missing the fallback compile step needs these.
FROM node:22-bookworm-slim AS builder
WORKDIR /app

RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ \
 && rm -rf /var/lib/apt/lists/* \
 && corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build && pnpm prune --prod

# ---- runtime ----
FROM node:22-bookworm-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0

# Non-root user + writable /data for the SQLite file (bind-mounted by compose).
RUN groupadd -r app \
 && useradd -r -g app -s /usr/sbin/nologin app \
 && mkdir -p /data \
 && chown app:app /data

COPY --from=builder --chown=app:app /app/build ./build
COPY --from=builder --chown=app:app /app/node_modules ./node_modules
COPY --from=builder --chown=app:app /app/package.json ./package.json

USER app
EXPOSE 3000
VOLUME ["/data"]

CMD ["node", "build/index.js"]
