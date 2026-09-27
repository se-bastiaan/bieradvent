# Build the Vue application once and let PocketBase serve the resulting SPA.
FROM node:26-alpine AS frontend-build
WORKDIR /app/frontend

RUN npm install -g pnpm@11

COPY frontend/package.json frontend/pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

COPY frontend/ ./
RUN pnpm run build

FROM alpine:3.24
ARG PB_VERSION=0.39.11
ARG TARGETARCH

RUN apk add --no-cache su-exec

RUN mkdir -p /home/nonroot

# Create non-root user and group so our program doesn't run as root.
# -S = Create a system user or group
# -D = Don't assign a password, so cannot login
# -h = Home directory
# -G = Add user to group
RUN addgroup -S nonroot && adduser -S -D -h /home/nonroot -G nonroot nonroot

RUN mkdir /pb
WORKDIR /pb

# Copy the built application from the build stage
COPY backend/pb_migrations /pb/pb_migrations
COPY backend/pb_hooks /pb/pb_hooks
COPY --from=frontend-build /app/frontend/dist /pb/pb_public

ADD https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip /tmp/pb.zip
RUN unzip /tmp/pb.zip -d /pb

RUN chown -R nonroot:nonroot /pb

EXPOSE 8090
VOLUME ["/pb/pb_data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8090/api/health || exit 1

CMD ["sh", "-c", "chown -R nonroot:nonroot /pb/pb_data && exec su-exec nonroot ./pocketbase serve --http=0.0.0.0:8090"]
