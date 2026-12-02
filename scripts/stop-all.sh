#!/usr/bin/env bash
echo "Stopping Sphere services..."
pkill -f "spring-boot:run" || true
pkill -f "vite" || true
for port in 8761 8080 8081 8082 8083 8084 5173; do
  lsof -ti :"$port" | xargs kill -9 2>/dev/null || true
done
echo "All services stopped."
