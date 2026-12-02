# Sphere — University Professional Networking Platform

Sphere is a LinkedIn-inspired professional networking platform built for universities, college students, alumni, and recruiters, centered around **Bennett University**.

## Architecture

| Component | Port | Database | Description |
| :--- | :--- | :--- | :--- |
| `discovery-server` | `8761` | — | Netflix Eureka service registry |
| `api-gateway` | `8080` | — | Spring Cloud Gateway + CORS + request logging |
| `user-service` | `8081` | `user_db` | JWT auth, profiles, universities, announcements, admin |
| `post-service` | `8082` | `post_db` | Paginated feed, posts, likes, comments, uploads, jobs, events |
| `connection-service` | `8083` | `connection_db` | Connection requests, accept/reject, network graph |
| `notification-service` | `8084` | `notification_db` | In-app notifications for social, job, and campus activity |
| `frontend` | `5173` | — | React 19 + TypeScript + Vite + Tailwind CSS v4 |
| `postgres` | `5432` | — | PostgreSQL 17 (Docker) |

---

## macOS Prerequisites

- **Java 21** (`brew install openjdk@21`)
- **Apache Maven 3.9+** (`brew install maven`)
- **Node.js 20+ & npm** (`brew install node`)
- **Docker Desktop for Mac** (for PostgreSQL 17)

---

## Quick Start (macOS)

1. **Start Docker Desktop**, then start PostgreSQL and all services:
   ```bash
   ./scripts/start-all.sh
   ```

2. **Open the application**:
   - Frontend: `http://127.0.0.1:5173`
   - API Gateway: `http://localhost:8080`
   - Eureka Dashboard: `http://localhost:8761`

3. **Stop all services**:
   ```bash
   ./scripts/stop-all.sh
   ```

---

## Manual Startup (Step by Step)

If you prefer to start each component manually in separate terminals:

```bash
# 1. Start PostgreSQL
docker compose up -d

# 2. Start Eureka Discovery Server
cd discovery-server && mvn spring-boot:run

# 3. Start Microservices (after discovery-server is up on 8761)
cd user-service && mvn spring-boot:run
cd post-service && mvn spring-boot:run
cd connection-service && mvn spring-boot:run
cd notification-service && mvn spring-boot:run

# 4. Start API Gateway
cd api-gateway && mvn spring-boot:run

# 5. Start React Frontend
cd frontend && npm install && npm run dev -- --port 5173 --host 127.0.0.1
```

---

## Demo Accounts & Seeding

When starting with a fresh, empty database, `user-service` (`DataSeeder.java`) and `post-service` (`PostDataSeeder.java`) automatically seed Bennett University, partner universities, announcements, posts, jobs, events, and demo accounts on first boot (skipped if `users` / `posts` tables already contain rows).

All seeded accounts use password: `password123`

| Role | Name | Email |
| :--- | :--- | :--- |
| Student | Parth Tikariya | `parth@bennett.edu.in` |
| Alumni | Ananya Verma | `ananya@bennett.edu.in` |
| University Admin (VC) | Prof. (Dr.) Raj Singh | `vc@bennett.edu.in` |
| Recruiter | Sophia Chen | `recruiter@timesinternet.in` |
| Platform Admin | Sphere Platform Admin | `admin@sphere.edu` |
