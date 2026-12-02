# University Platform API Gateway

Spring Cloud Gateway service for the University Platform microservices project.

## Requirements
- JDK 17 or newer
- Maven 3.6.3 or newer

## Run
```bash
mvn spring-boot:run
```

Gateway listens on http://localhost:8080.

## Health check
```bash
curl http://localhost:8080/actuator/health
```

## Temporary local routes
- `http://localhost:8080/api/users/**` -> `http://localhost:8081/**`
- `http://localhost:8080/api/auth/**` -> `http://localhost:8082/**`

The two backend services must be running for routed requests to succeed. These are static URLs for the first local demo. The next milestone is adding Eureka and switching routes to service discovery (`lb://USER-SERVICE`, `lb://AUTH-SERVICE`).

## CORS
Allows the local Next.js development origin `http://localhost:3000`. Adjust this for other trusted frontend origins; do not use wildcard origins with credentials in production.

## Correlation ID
The global filter accepts an incoming `X-Correlation-Id` or generates one, then forwards it to the downstream service and logs it.
