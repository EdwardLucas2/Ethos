#!/usr/bin/env bash
# Runs inside android-emulator-runner (emulator already booted). Starts Metro,
# installs the debug APK, wires emulator->host ports, and runs the Maestro flows.
set -euo pipefail

MONOREPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
APK="$MONOREPO_DIR/app/android/app/build/outputs/apk/debug/app-debug.apk"
METRO_LOG="${RUNNER_TEMP:-/tmp}/metro.log"

cleanup() { pkill -f "expo start" || true; }
trap cleanup EXIT

# The app talks to localhost:{8080,3568} (see EXPO_PUBLIC_* defaults); inside the
# emulator "localhost" is the emulator itself, so forward those to the host.
adb reverse tcp:8081 tcp:8081 # Metro
adb reverse tcp:8080 tcp:8080 # backend
adb reverse tcp:3568 tcp:3568 # auth

(cd "$MONOREPO_DIR/app" && npx expo start --port 8081 >"$METRO_LOG" 2>&1) &
timeout 180 bash -c 'until curl -sf http://localhost:8081/status >/dev/null; do sleep 2; done'

# Warm Metro's bundle cache so the first app launch isn't slow enough to time out flows.
curl -sf --max-time 300 -o /dev/null \
    "http://localhost:8081/.expo/.virtual-metro-entry.bundle?platform=android&dev=true&minify=false" ||
    echo "Bundle warm-up failed (continuing)"

adb install -r "$APK"
"$MONOREPO_DIR/scripts/run-e2e.sh"
