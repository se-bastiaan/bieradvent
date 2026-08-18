# Build the Vue application once and let PocketBase serve the resulting SPA.
FROM node:24-alpine AS frontend-build
WORKDIR /app/frontend

RUN corepack enable

COPY frontend/package.json frontend/pnpm-lock.yaml frontend/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY frontend/ ./
RUN pnpm run build

FROM alpine:3.24
ARG PB_VERSION=0.39.11
ARG TARGETARCH
WORKDIR /pb

RUN apk add --no-cache curl unzip \
    && case "$TARGETARCH" in amd64|arm64) ;; *) echo "Unsupported architecture: $TARGETARCH" >&2; exit 1 ;; esac \
    && curl -fsSL -o pocketbase.zip "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip" \
    && unzip pocketbase.zip pocketbase \
    && chmod +x pocketbase \
    && rm pocketbase.zip \
    && adduser -D -u 1000 pocketbase

COPY backend/pb_migrations ./pb_migrations
COPY --from=frontend-build /app/frontend/dist ./pb_public

RUN chown -R pocketbase:pocketbase /pb
USER pocketbase

EXPOSE 8090
VOLUME ["/pb/pb_data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8090/api/health || exit 1

CMD ["./pocketbase", "serve", "--http=0.0.0.0:8090", "--publicDir=/pb/pb_public", "--migrationsDir=/pb/pb_migrations"]
