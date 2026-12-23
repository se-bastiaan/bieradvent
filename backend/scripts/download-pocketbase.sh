#!/bin/sh
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
BACKEND_DIR="$(CDPATH= cd -- "${SCRIPT_DIR}/.." && pwd)"
REPO_ROOT="$(CDPATH= cd -- "${BACKEND_DIR}/.." && pwd)"

if [ -f "${SCRIPT_DIR}/pocketbase.checksums" ]; then
  CHECKSUMS_FILE="${SCRIPT_DIR}/pocketbase.checksums"
else
  CHECKSUMS_FILE="${BACKEND_DIR}/pocketbase.checksums"
fi

OUT_PATH="${1:-${BACKEND_DIR}/pocketbase}"

if [ -z "${PB_VERSION:-}" ]; then
  DOCKERFILE="${REPO_ROOT}/Dockerfile"
  if [ ! -f "${DOCKERFILE}" ]; then
    echo "Error: PB_VERSION is not set and Dockerfile not found at ${DOCKERFILE}" >&2
    exit 1
  fi
  PB_VERSION="$(sed -n 's/^ARG PB_VERSION=\([^[:space:]]*\).*$/\1/p' "${DOCKERFILE}" | head -n 1)"
fi

if [ -z "${PB_VERSION}" ]; then
  echo "Error: Could not determine PB_VERSION" >&2
  exit 1
fi

OS="${TARGETOS:-$(uname -s | tr '[:upper:]' '[:lower:]')}"
RAW_ARCH="${TARGETARCH:-$(uname -m)}"
case "${RAW_ARCH}" in
  x86_64|amd64) ARCH="amd64" ;;
  aarch64|arm64) ARCH="arm64" ;;
  *) ARCH="${RAW_ARCH}" ;;
esac

ASSET="pocketbase_${PB_VERSION}_${OS}_${ARCH}.zip"

if [ ! -f "${CHECKSUMS_FILE}" ]; then
  echo "Error: Checksums file not found at ${CHECKSUMS_FILE}" >&2
  exit 1
fi

EXPECTED_SHA="$(awk -v f="${ASSET}" '$2 == f { print $1; exit }' "${CHECKSUMS_FILE}")"
if [ -z "${EXPECTED_SHA}" ]; then
  echo "Error: No SHA-256 checksum found for ${ASSET} in ${CHECKSUMS_FILE}" >&2
  exit 1
fi

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

URL="https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${PB_VERSION}/${ASSET}"
ZIP_PATH="${TMP_DIR}/${ASSET}"

if command -v curl >/dev/null 2>&1; then
  curl -fsSL "${URL}" -o "${ZIP_PATH}"
elif command -v wget >/dev/null 2>&1; then
  wget -qO "${ZIP_PATH}" "${URL}"
else
  echo "Error: Neither curl nor wget is available" >&2
  exit 1
fi

if command -v sha256sum >/dev/null 2>&1; then
  ACTUAL_SHA="$(sha256sum "${ZIP_PATH}" | awk '{ print $1 }')"
elif command -v shasum >/dev/null 2>&1; then
  ACTUAL_SHA="$(shasum -a 256 "${ZIP_PATH}" | awk '{ print $1 }')"
else
  echo "Error: Neither sha256sum nor shasum is available" >&2
  exit 1
fi

if [ "${ACTUAL_SHA}" != "${EXPECTED_SHA}" ]; then
  echo "Error: SHA-256 mismatch for ${ASSET}" >&2
  echo "  expected: ${EXPECTED_SHA}" >&2
  echo "  actual:   ${ACTUAL_SHA}" >&2
  exit 1
fi

mkdir -p "$(dirname -- "${OUT_PATH}")"
unzip -o -p "${ZIP_PATH}" pocketbase > "${TMP_DIR}/pocketbase"
chmod +x "${TMP_DIR}/pocketbase"
mv -f "${TMP_DIR}/pocketbase" "${OUT_PATH}"
echo "Downloaded and verified PocketBase ${PB_VERSION} (${OS}/${ARCH}) -> ${OUT_PATH}"
