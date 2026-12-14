#!/bin/sh
# Thin runtime wrapper: preserve Ultron's normal command while making startup
# failures visible in Render logs. Debug verbosity is opt-in via environment.
set -u

ULTRON_BIN="$(command -v ultron 2>/dev/null || true)"
if [ -z "$ULTRON_BIN" ]; then
  echo "[openjarvis-entrypoint] ERROR: ultron executable not found on PATH" >&2
  exit 127
fi

echo "[openjarvis-entrypoint] launching: $ULTRON_BIN $*" >&2
if [ "${OPENJARVIS_STARTUP_DEBUG:-0}" = "1" ]; then
  "$ULTRON_BIN" --verbose "$@" &
else
  "$ULTRON_BIN" "$@" &
fi
child_pid=$!

forward_signal() {
  kill -TERM "$child_pid" 2>/dev/null || true
}
trap forward_signal TERM INT

wait "$child_pid"
status=$?
echo "[openjarvis-entrypoint] ultron exited with status $status" >&2
exit "$status"
