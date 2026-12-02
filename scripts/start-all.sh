#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
LOG_DIR="$ROOT_DIR/.logs"
mkdir -p "$LOG_DIR"

echo "Starting PostgreSQL..."
docker start university-postgres >/dev/null 2>&1 || docker compose -f "$ROOT_DIR/docker-compose.yml" up -d

for db in user_db post_db connection_db notification_db; do
  docker exec university-postgres psql -U postgres -tc "SELECT 1 FROM pg_database WHERE datname = '$db'" | grep -q 1 \
    || docker exec university-postgres psql -U postgres -c "CREATE DATABASE $db;"
done

start_service() {
  local name="$1"
  local port="$2"
  echo "Starting $name on port $port..."
  (cd "$ROOT_DIR/$name" && nohup mvn -q spring-boot:run </dev/null > "$LOG_DIR/$name.log" 2>&1 &)
}

start_service "discovery-server" 8761
echo "Waiting for discovery-server (8761)..."
for i in $(seq 1 30); do
  curl -sf http://localhost:8761/actuator/health >/dev/null 2>&1 && break || sleep 2
done

start_service "user-service" 8081
start_service "post-service" 8082
start_service "connection-service" 8083
start_service "notification-service" 8084
start_service "api-gateway" 8080

echo "Starting frontend on port 5173..."
(cd "$ROOT_DIR/frontend" && nohup npm run dev -- --port 5173 --host 127.0.0.1 </dev/null > "$LOG_DIR/frontend.log" 2>&1 &)

echo "Waiting for API Gateway & services to finish registering..."
for i in $(seq 1 45); do
  curl -sf http://localhost:8080/api/universities >/dev/null 2>&1 && break || sleep 2
done

echo "Sphere is READY! Open http://127.0.0.1:5173 (logs in $LOG_DIR)"
