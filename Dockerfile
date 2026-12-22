# Build the Vue application once and let PocketBase serve the resulting SPA.
FROM node:26-alpine AS frontend-build
WORKDIR /app/frontend

ENV PNPM_STORE_DIR=/pnpm/store
RUN npm install -g pnpm@12

COPY frontend/package.json frontend/pnpm-lock.yaml frontend/pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

COPY frontend/ ./
COPY brand-presets/ /app/brand-presets/
COPY brand-assets/ /app/brand-assets/
ARG BRAND_NAME
ARG BRAND_TAGLINE
ARG BRAND_ASSETS_DIR
ARG THEME_PRIMARY
ARG THEME_SECONDARY
ARG THEME_ACCENT
ARG THEME_BASE_100
ARG THEME_BASE_200
ARG THEME_BASE_300
ARG THEME_BASE_CONTENT
RUN pnpm run build

FROM alpine:3.25
ARG PB_VERSION=0.43.1
ARG TARGETARCH
ENV TZ=Europe/Amsterdam

RUN apk add --no-cache ca-certificates tzdata \
  && mkdir -p /home/nonroot /pb/pb_data

# Create non-root user and group so our program doesn't run as root.
# -S = Create a system user or group
# -D = Don't assign a password, so cannot login
# -h = Home directory
# -G = Add user to group
RUN addgroup -S nonroot && adduser -S -D -h /home/nonroot -G nonroot nonroot

WORKDIR /pb

# Copy the built application from the build stage
COPY backend/pb_migrations /pb/pb_migrations
COPY backend/pb_hooks /pb/pb_hooks
COPY --from=frontend-build /app/frontend/dist /pb/pb_public

RUN wget -qO /tmp/pb.zip "https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip" \
  && unzip -o -p /tmp/pb.zip pocketbase > /pb/pocketbase \
  && chmod +x /pb/pocketbase \
  && rm -f /tmp/pb.zip

RUN chown -R nonroot:nonroot /pb /home/nonroot

ARG BRAND_NAME
ARG BRAND_TAGLINE
ARG THEME_PRIMARY
ARG THEME_SECONDARY
ARG THEME_ACCENT
ARG THEME_BASE_100
ARG THEME_BASE_200
ARG THEME_BASE_300
ARG THEME_BASE_CONTENT
ENV BRAND_NAME=${BRAND_NAME} \
  BRAND_TAGLINE=${BRAND_TAGLINE} \
  THEME_PRIMARY=${THEME_PRIMARY} \
  THEME_SECONDARY=${THEME_SECONDARY} \
  THEME_ACCENT=${THEME_ACCENT} \
  THEME_BASE_100=${THEME_BASE_100} \
  THEME_BASE_200=${THEME_BASE_200} \
  THEME_BASE_300=${THEME_BASE_300} \
  THEME_BASE_CONTENT=${THEME_BASE_CONTENT}

USER nonroot

EXPOSE 8090
VOLUME ["/pb/pb_data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8090/api/health || exit 1

CMD ["./pocketbase", "serve", "--http=0.0.0.0:8090"]
