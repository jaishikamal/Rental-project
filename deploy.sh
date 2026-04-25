#!/bin/bash
# ──────────────────────────────────────────────────────────────────────────────
# deploy.sh — Zero-downtime deployment for Rental PMS Frontend
#
# Usage (manual):  ./deploy.sh
# Usage (CI):      Called by GitHub Actions after rsync of dist/
# ──────────────────────────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# ── Load config from .deploy.env or environment ──────────────────────────────
if [ -f "$SCRIPT_DIR/.deploy.env" ]; then
    # shellcheck source=/dev/null
    source "$SCRIPT_DIR/.deploy.env"
fi

# These can be set via .deploy.env, environment, or CI/CD
: "${FRONTEND_DOMAIN:?ERROR: FRONTEND_DOMAIN is not set. Copy .deploy.env.example to .deploy.env}"
: "${KEEP_RELEASES:=5}"

APP_DIR="/var/www/${FRONTEND_DOMAIN}"
RELEASES_DIR="$APP_DIR/releases"
CURRENT_LINK="$APP_DIR/current"
DOMAIN="$FRONTEND_DOMAIN"

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
RELEASE_DIR="$RELEASES_DIR/$TIMESTAMP"

# ── Accept release dir from CI or build locally ──────────────────────────────
if [ "${1:-}" != "" ] && [ -d "$1" ]; then
    RELEASE_DIR="$1"
    echo "▸ Using provided release: $RELEASE_DIR"
else
    echo "▸ Creating release: $TIMESTAMP"
    mkdir -p "$RELEASE_DIR"

    if [ -d "$APP_DIR/repo" ]; then
        cd "$APP_DIR/repo"
        git fetch origin main
        git reset --hard origin/main
        npm ci --silent
        npm run build
        cp -r dist/* "$RELEASE_DIR/"
    else
        echo "ERROR: No repo at $APP_DIR/repo and no release dir provided."
        exit 1
    fi
fi

PREVIOUS=$(readlink -f "$CURRENT_LINK" 2>/dev/null || echo "")

rollback() {
    echo "✗ DEPLOY FAILED — Rolling back..."
    if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ]; then
        ln -sfn "$PREVIOUS" "${CURRENT_LINK}.tmp"
        mv -Tf "${CURRENT_LINK}.tmp" "$CURRENT_LINK"
        echo "✗ Rolled back to: $PREVIOUS"
    fi
    exit 1
}

trap rollback ERR

# ── Swap symlink (atomic) ────────────────────────────────────────────────────
echo "▸ Swapping symlink..."
ln -sfn "$RELEASE_DIR" "${CURRENT_LINK}.tmp"
mv -Tf "${CURRENT_LINK}.tmp" "$CURRENT_LINK"

# ── Smoke test ───────────────────────────────────────────────────────────────
echo "▸ Running smoke tests..."
sleep 1

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" \
    -H "Host: $DOMAIN" http://127.0.0.1/ --max-time 10)

if [ "$HTTP_CODE" != "200" ]; then
    echo "✗ Smoke test FAILED (HTTP $HTTP_CODE)"
    rollback
fi

# Verify index.html exists and has content
if [ ! -f "$RELEASE_DIR/index.html" ]; then
    echo "✗ Missing index.html in release"
    rollback
fi

echo "✓ Smoke tests passed (HTTP $HTTP_CODE)"

# ── Cleanup old releases ─────────────────────────────────────────────────────
echo "▸ Cleaning up old releases (keeping $KEEP_RELEASES)..."
cd "$RELEASES_DIR"
ls -dt */ 2>/dev/null | tail -n +$((KEEP_RELEASES + 1)) | xargs rm -rf -- 2>/dev/null || true

echo ""
echo "═══════════════════════════════════════════════════"
echo "  ✓ Frontend deployed successfully!"
echo "  Release: $(basename "$RELEASE_DIR")"
echo "  Domain:  https://$DOMAIN"
echo "═══════════════════════════════════════════════════"
