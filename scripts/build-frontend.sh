#!/usr/bin/env bash
# Builds the public portfolio (/) and the admin panel (/admin/) into ./site.
# Used as the build command of the Render static site (see render.yaml).
#
# Needs VITE_API_URL: public URL of the API, e.g. https://portfolio-api.onrender.com
set -euo pipefail

if [ -z "${VITE_API_URL:-}" ]; then
  echo "ERROR: VITE_API_URL is not set (public URL of the API, no trailing slash)." >&2
  exit 1
fi
export VITE_API_URL="${VITE_API_URL%/}"
case "$VITE_API_URL" in
  https://*|http://*) ;;
  *) echo "ERROR: VITE_API_URL must start with https:// (got: $VITE_API_URL)" >&2; exit 1 ;;
esac
export PORT="${PORT:-3000}"   # vite.config.ts requires it; unused by a build

# Same pnpm version as "packageManager" in package.json, without a global install.
PNPM_VERSION="$(node -p "require('./package.json').packageManager.split('@')[1]")"
pnpm() { npx --yes "pnpm@${PNPM_VERSION}" "$@"; }

echo "==> Installing frontend dependencies (pnpm ${PNPM_VERSION})"
pnpm install --frozen-lockfile --filter "@workspace/portfolio..." --filter "@workspace/admin..."

echo "==> Building portfolio (API: ${VITE_API_URL})"
BASE_PATH=/ pnpm --filter @workspace/portfolio run build

echo "==> Building admin"
BASE_PATH=/admin/ pnpm --filter @workspace/admin run build

echo "==> Assembling ./site"
rm -rf site
mkdir -p site/admin
cp -r frontend/portfolio/dist/public/. site/
cp -r frontend/admin/dist/public/. site/admin/
echo "==> Done"
