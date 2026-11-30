#!/usr/bin/env bash
#
# Kosmo Key killswitch — suspend or restore a site without touching data.
#
#   ./deploy/killswitch.sh status  prod|test|both
#   ./deploy/killswitch.sh enable  prod|test|both  [page|down]
#   ./deploy/killswitch.sh disable prod|test|both  [page|down]
#
# Modes
#   page  (default) Serve deploy/maintenance/maintenance.html and answer the
#         API with 503. Reversible, keeps containers and data running.
#   down  Hard-stop the app containers. Caddy answers 502. Also reversible.
#
# The marker files live in deploy/maintenance/ and are bind-mounted read-only
# into the Caddy container, so only `caddy reload` is needed — no rebuild.
#
set -euo pipefail

ACTION="${1:-status}"
TARGET="${2:-both}"
MODE="${3:-page}"

ROOT_DIR="${KOSMO_ROOT:-/opt/kosmo-key}"
MARKER_DIR="$ROOT_DIR/deploy/maintenance"
PROXY_CONTAINER="${KOSMO_PROXY_CONTAINER:-kosmo-key-proxy}"

case "$ACTION" in enable | disable | status) ;; *)
	echo "Unknown action: $ACTION (expected: enable|disable|status)" >&2
	exit 2
	;;
esac
case "$TARGET" in prod | test | both) ;; *)
	echo "Unknown target: $TARGET (expected: prod|test|both)" >&2
	exit 2
	;;
esac
case "$MODE" in page | down) ;; *)
	echo "Unknown mode: $MODE (expected: page|down)" >&2
	exit 2
	;;
esac

targets() {
	case "$TARGET" in
	prod) echo "prod" ;;
	test) echo "test" ;;
	both) echo "prod test" ;;
	esac
}

marker_for() {
	if [ "$1" = "prod" ]; then
		echo "$MARKER_DIR/prod.on"
	else
		echo "$MARKER_DIR/test.on"
	fi
}

compose_for() {
	if [ "$1" = "prod" ]; then
		echo "$ROOT_DIR/docker-compose.prod.yml"
	else
		echo "$ROOT_DIR/docker-compose.test.yml"
	fi
}

project_for() {
	if [ "$1" = "prod" ]; then echo "kosmo-key"; else echo "kosmo-key-test"; fi
}

services_for() {
	if [ "$1" = "prod" ]; then
		echo "backend frontend"
	else
		echo "backend-test frontend-test"
	fi
}

reload_caddy() {
	if docker ps --format '{{.Names}}' | grep -qx "$PROXY_CONTAINER"; then
		docker exec "$PROXY_CONTAINER" caddy reload --config /etc/caddy/Caddyfile
		echo "Caddy configuration reloaded."
	else
		echo "WARN: proxy container '$PROXY_CONTAINER' is not running; the change will apply on next start." >&2
	fi
}

mkdir -p "$MARKER_DIR"

if [ "$ACTION" = "status" ]; then
	echo "Kosmo Key killswitch status"
	echo "----------------------------"
	for t in $(targets); do
		m="$(marker_for "$t")"
		if [ -f "$m" ]; then
			echo "  $t: SUSPENDED (maintenance marker present)"
		else
			echo "  $t: live"
		fi
	done
	echo
	echo "Containers:"
	docker ps --format 'table {{.Names}}\t{{.Status}}' | grep -E 'kosmo-key' || echo "  (none)"
	exit 0
fi

echo "Kosmo Key killswitch: $ACTION $TARGET (mode: $MODE)"
echo "---------------------------------------------------"

for t in $(targets); do
	m="$(marker_for "$t")"

	if [ "$ACTION" = "enable" ]; then
		if [ "$MODE" = "page" ]; then
			: >"$m"
			echo "  $t: maintenance page ENABLED"
		else
			# shellcheck disable=SC2046
			docker compose -p "$(project_for "$t")" -f "$(compose_for "$t")" stop $(services_for "$t")
			echo "  $t: app containers STOPPED (hard down)"
		fi
	else
		rm -f "$m"
		if [ "$MODE" = "down" ]; then
			# shellcheck disable=SC2046
			docker compose -p "$(project_for "$t")" -f "$(compose_for "$t")" start $(services_for "$t")
			echo "  $t: app containers STARTED"
		else
			echo "  $t: maintenance page DISABLED"
		fi
	fi
done

if [ "$MODE" = "page" ]; then
	reload_caddy
fi

echo
echo "Done. Verify with: $0 status $TARGET"
