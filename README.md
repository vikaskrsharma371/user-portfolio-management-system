# 📊 User Portfolio Management System

Enterprise-grade REST API built with **Java 17**, **Spring Boot 3**, **MongoDB**, **JWT Authentication**, **Spring Security**, and **Swagger/OpenAPI 3**.

---

## 🏗️ Architecture Overview

```
src/main/java/com/example/app/
├── controller/          # REST controllers (AuthController, UserController, PortfolioController)
├── service/             # Business logic layer
├── repository/          # Spring Data MongoDB repositories
├── model/               # MongoDB document models (User, Portfolio, RefreshToken)
├── dto/                 # Request/Response DTOs
├── mapper/              # MapStruct mappers (DTO ↔ Model)
├── security/            # JWT filter, UserDetailsService, EntryPoints
├── config/              # SecurityConfig, SwaggerConfig, MongoConfig
├── exception/           # GlobalExceptionHandler + custom exceptions
├── util/                # SecurityUtils (current user helpers)
└── Application.java     # Entry point with @EnableMongoAuditing
```

---

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone the project
git clone <repo-url>
cd user-portfolio-management

# Start everything (app + MongoDB)
docker compose up --build

# With Mongo Express UI on port 8081
docker compose --profile tools up --build
```

### Option 2: Local (requires MongoDB running)

```bash
# Start MongoDB locally on port 27017
mongod --dbpath /data/db

# Run the app
mvn spring-boot:run

# Or build and run the jar
mvn clean package -DskipTests
java -jar target/user-portfolio-management-1.0.0.jar
```

---

## 🌐 URLs

| Resource         | URL                                              |
|-----------------|--------------------------------------------------|
| API Base         | http://localhost:8080                            |
| Swagger UI       | http://localhost:8080/swagger-ui/index.html      |
| OpenAPI JSON     | http://localhost:8080/v3/api-docs                |
| Health Check     | http://localhost:8080/actuator/health            |
| Mongo Express UI | http://localhost:8081 *(tools profile only)*     |

---

## 🔐 Authentication Flow

```
1. POST /api/auth/register  →  Creates user, returns access_token + refresh_token
2. POST /api/auth/login     →  Returns access_token + refresh_token
3. Use access_token as:     →  Authorization: Bearer <token>   (in every API call)
4. POST /api/auth/refresh-token  →  Get new access_token using refresh_token
5. POST /api/auth/logout    →  Invalidates refresh_token
```

### JWT Token Details
- **Access Token:** 24-hour expiry (configurable via `JWT_EXPIRATION` env var)
- **Refresh Token:** 7-day expiry (configurable via `JWT_REFRESH_EXPIRATION` env var)
- **Algorithm:** HS256

---

## 🔒 Security Rules

| Endpoint             | Access         |
|----------------------|----------------|
| `POST /api/auth/**`  | Public         |
| `GET /swagger-ui/**` | Public         |
| `GET /api/users`     | ADMIN only     |
| `DELETE /api/users/**` | ADMIN only   |
| `GET /api/users/me`  | Any authenticated user |
| `GET/PUT /api/users/{id}` | ADMIN or own user |
| `ALL /api/portfolios/**` | Authenticated user (own data only) |

---

## 📡 API Reference

### Authentication

| Method | Endpoint                   | Description              |
|--------|----------------------------|--------------------------|
| POST   | `/api/auth/register`       | Register new user        |
| POST   | `/api/auth/login`          | Login                    |
| POST   | `/api/auth/refresh-token`  | Refresh access token     |
| POST   | `/api/auth/logout`         | Logout (invalidate token)|

### User Management

| Method | Endpoint              | Access | Description           |
|--------|-----------------------|--------|-----------------------|
| GET    | `/api/users`          | ADMIN  | Get all users (paged) |
| GET    | `/api/users/search`   | ADMIN  | Search by name/email  |
| GET    | `/api/users/me`       | Any    | Get own profile       |
| GET    | `/api/users/{id}`     | ADMIN/Self | Get user by ID   |
| PUT    | `/api/users/{id}`     | ADMIN/Self | Update user      |
| DELETE | `/api/users/{id}`     | ADMIN  | Delete user           |

### Portfolio Management

| Method | Endpoint                             | Description                  |
|--------|--------------------------------------|------------------------------|
| POST   | `/api/portfolios`                    | Create portfolio              |
| GET    | `/api/portfolios`                    | Get all my portfolios (paged) |
| GET    | `/api/portfolios/{id}`               | Get portfolio by ID           |
| PUT    | `/api/portfolios/{id}`               | Update portfolio              |
| DELETE | `/api/portfolios/{id}`               | Delete portfolio              |
| POST   | `/api/portfolios/{id}/assets`        | Add asset to portfolio        |
| PATCH  | `/api/portfolios/{id}/recalculate`   | Recalculate total value       |

---

## 🧪 Swagger Authentication (Step-by-Step)

1. Open **http://localhost:8080/swagger-ui/index.html**
2. Call `POST /api/auth/login` → copy the `accessToken` from the response
3. Click the **🔒 Authorize** button (top-right)
4. Enter: `Bearer <your_token_here>`
5. Click **Authorize** → all protected APIs are now unlocked

---

## 📬 Postman Collection

Import `postman/UserPortfolioManagement.postman_collection.json` into Postman.

The collection:
- Auto-saves `access_token`, `refresh_token`, `user_id`, and `portfolio_id` after login/register
- All requests use `{{access_token}}` automatically via collection-level auth
- Pre-built request bodies with example data

---

## ⚙️ Configuration

### Environment Variables

| Variable              | Default                    | Description              |
|-----------------------|----------------------------|--------------------------|
| `MONGODB_URI`         | `mongodb://localhost:27017/user_portfolio_db` | MongoDB connection string |
| `JWT_SECRET`          | *(hex string)*             | JWT signing secret       |
| `JWT_EXPIRATION`      | `86400000`                 | Access token TTL (ms)    |
| `JWT_REFRESH_EXPIRATION` | `604800000`            | Refresh token TTL (ms)   |

### Production Hardening Checklist
- [ ] Replace `JWT_SECRET` with a strong random value (min 256-bit)
- [ ] Use MongoDB Atlas or a secured MongoDB instance
- [ ] Enable HTTPS (TLS termination via Nginx/load balancer)
- [ ] Set `SPRING_PROFILES_ACTIVE=prod`
- [ ] Configure rate limiting (Spring Cloud Gateway or Nginx)
- [ ] Enable audit logging
- [ ] Set up monitoring (Prometheus + Grafana via actuator metrics)

---

## 🧰 Tech Stack

| Layer        | Technology                    |
|-------------|-------------------------------|
| Language     | Java 17                       |
| Framework    | Spring Boot 3.2               |
| Security     | Spring Security + JWT (jjwt)  |
| Database     | MongoDB + Spring Data MongoDB |
| API Docs     | SpringDoc OpenAPI 3 (Swagger) |
| Build Tool   | Maven                         |
| Mapping      | MapStruct                     |
| Boilerplate  | Lombok                        |
| Validation   | Jakarta Validation API        |
| Testing      | JUnit 5 + Mockito + Flapdoodle (embedded Mongo) |
| Containerization | Docker + Docker Compose   |

---

## 🧪 Running Tests

```bash
# Run all tests
mvn test

# Run with coverage report
mvn test jacoco:report
# Report at: target/site/jacoco/index.html
```

---

## 📁 Sample Requests & Responses

### Register
```json
POST /api/auth/register
{
  "fullName": "Vikas Kumar Sharma",
  "email": "vikas@example.com",
  "password": "Password1!",
  "role": "USER"
}

Response 201:
{
  "status": 201,
  "message": "User registered successfully",
  "data": {
    "accessToken": "eyJhbGci...",
    "refreshToken": "550e8400-e29b-...",
    "tokenType": "Bearer",
    "expiresIn": 86400000,
    "user": {
      "id": "6641a...",
      "fullName": "Vikas Kumar Sharma",
      "email": "vikas@example.com",
      "role": "USER",
      "enabled": true
    }
  }
}
```

### Create Portfolio
```json
POST /api/portfolios
Authorization: Bearer <token>
{
  "portfolioName": "Tech Growth Portfolio",
  "description": "High-growth technology stocks",
  "assets": [
    {
      "symbol": "AAPL",
      "name": "Apple Inc.",
      "quantity": 10,
      "purchasePrice": 150.00,
      "currentPrice": 175.50,
      "assetType": "STOCK"
    }
  ]
}

Response 201:
{
  "status": 201,
  "message": "Portfolio created successfully",
  "data": {
    "id": "6641b...",
    "userId": "6641a...",
    "portfolioName": "Tech Growth Portfolio",
    "totalValue": 1755.00,
    "totalGainLoss": 255.00,
    "assets": [...],
    "status": "ACTIVE"
  }
}
```

---

## 👤 Author

**Vikas Kumar Sharma** — Senior Technical Architect | Java 17 | Spring Boot 3 | MongoDB | AWS  
*20 years of enterprise software development experience*
