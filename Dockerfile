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

RUN mkdir -p /home/nonroot

# Create non-root user and group so our program doesn't run as root.
# -S = Create a system user or group
# -D = Don't assign a password, so cannot login
# -h = Home directory
# -G = Add user to group
RUN addgroup -S nonroot && adduser -S -D -h /home/nonroot -G nonroot nonroot

# Set the home directory to our nonroot user's home.
ENV HOME=/home/nonroot
ENV APP_HOME=/home/nonroot/app

RUN mkdir $APP_HOME
WORKDIR $APP_HOME

# Copy the built application from the build stage
COPY backend/pb_migrations $APP_HOME/pb_migrations
COPY --from=frontend-build /app/frontend/dist $APP_HOME/pb_public

ADD https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip /tmp/pb.zip
RUN unzip /tmp/pb.zip -d $APP_HOME

RUN chown -R nonroot:nonroot $APP_HOME

EXPOSE 8090
VOLUME ["/$APP_HOME/pb_data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8090/api/health || exit 1

CMD ["./pocketbase", "serve", "--http=0.0.0.0:8090"]
