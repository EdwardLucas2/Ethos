#!/usr/bin/env bash
# Best-effort teardown of anything an E2E run leaves behind on the self-hosted
# runner (cancelled/crashed runs skip their normal exit paths).
MONOREPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"

pkill -f "expo start" || true
pkill -f "qemu-system" || true
adb kill-server || true
docker compose -f "$MONOREPO_DIR/docker/docker-compose.dev.yml" down -v --remove-orphans || true
exit 0
