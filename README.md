# Feature Toggle Service

A multi-tenant feature flag management microservice built with Node.js, TypeScript, Express, and PostgreSQL. Provides comprehensive feature flag management with JWT authentication, per-tenant rate limiting, Redis caching, audit logging, and environment-based promotions.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Project Structure](#project-structure)

## Features

### Core Functionality
- **Multi-tenant Support**: Isolated feature flags per tenant with secure data separation
- **Environment Management**: Separate flags for development, staging, and production environments
- **Feature Flag CRUD**: Create, read, and delete operations with pagination and filtering
- **JWT Authentication**: Secure API endpoints with tenant-based authentication
- **Rate Limiting**: Redis-backed per-tenant rate limiting with burst and sustained limits

### Advanced Features
- **Caching Layer**: Redis-based caching for fast reads with TTL and cache invalidation
- **Audit Logging**: Complete audit trail with before/after diffs for all flag changes
- **Environment Promotion**: Safe promotion of flags between environments with dry-run support
- **Flag Evaluation Strategies**: Support for boolean, percentage rollout, and user targeting

### Observability
- **Structured Logging**: Winston-based JSON logging with request tracing
- **Health Checks**: Built-in health check endpoints for monitoring
- **Error Tracking**: Comprehensive error logging and monitoring

## Tech Stack

- **Runtime**: Node.js with TypeScript 
- **Framework**: Express.js with TypeORM
- **Database**: PostgreSQL with Redis
- **Authentication**: JSON Web Tokens (JWT)
- **Caching**: ioredis with TTL and invalidation
- **Rate Limiting**: express-rate-limit with rate-limit-redis
- **Logging**: Winston with structured JSON output

## Prerequisites

- Node.js v18+ and npm
- PostgreSQL 14+ database
- Redis 6+ server

## Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   # Edit .env with your configuration
   ```

## Configuration
- Create a `.env` file with the following variables:

```env
# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgres://user:password@localhost:5432/feature_toggle_db

# Redis
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=secret-jwt-key

```

## Database Setup

1. **Create the database**
- You need to create your local database named `feature_toggle_db`

2. **Run migrations**
   ```bash
   npm run migrate
   ```

3. **Seed initial data**
   ```bash
   npm run seed
   ```

## Running the Application

### Development Mode
```bash
npm run start
```
The server will start on `http://localhost:3000`

### Production Mode
-Not Ready-

## API Documentation

### Authentication
All endpoints require JWT authentication via the `Authorization: Bearer <token>` header.

### Core Endpoints

#### Feature Flags
- `GET /api/features?tenant=tenant1&env=dev` - List features with pagination
- `POST /api/features` - Create feature flag
- `DELETE /api/features/:id` - Delete a feature flag
- `GET /api/audit-logs` - View Audit Logs

#### Health & Monitoring
- `GET /health` - Health check endpoint

### Rate Limiting Headers
All responses include rate limiting.

### Sample API Calls

```bash
# Get features for tenant
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/features?tenant=tenant1&env=dev&page=1&limit=10"

# Create a feature flag
curl -X POST -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{""featureId": 1, "env":"dev", "enabled":"true", "strategy": { "percentage": 50} }' \
  http://localhost:3000/api/features

```

## Database Schema

### Tables

#### `tenants`
```sql
CREATE TABLE tenants (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
```

#### `features`
```sql
CREATE TABLE features (
  id SERIAL PRIMARY KEY,
  key TEXT,
  description TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
```

#### `feature_flags`
```sql
CREATE TABLE feature_flags (
  id SERIAL PRIMARY KEY,
  tenant_id SERIAL NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  feature_id SERIAL NOT NULL REFERENCES features(id) ON DELETE CASCADE,
  env TEXT NOT NULL CHECK (env IN ('dev', 'staging', 'prod')),
  enabled BOOLEAN NOT NULL DEFAULT false,
  strategy JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Composite index for performance
CREATE INDEX idx_feature_flags_tenant_env ON feature_flags(tenant_id, env)
```

#### `audit_logs`
```sql
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  owner_id VARCHAR(255),
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id SERIAL NOT NULL,
  before JSONB,
  after JSONB,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT now()
);
```

### Relationships
- `feature_flags` has foreign keys to both `tenants` and `features`
- `audit_logs` references `tenants` and `features` for complete audit trail
- Composite index on `(tenant_id, env)` for optimal query performance


## Monitoring & Observability

### Health Checks
- `GET /health` - Application health status


### Logging
All logs are structured JSON with the following fields:
- `timestamp`: ISO 8601 timestamp
- `level`: Log level (error, warn, info, debug)
- `message`: Human-readable message

## Project Structure
seeders
```
├── src/
│   ├── config/           # Configuration and environment setup
│   ├── controllers/      # HTTP request handlers
│   │   └── dtos/        # Data transfer objects
│   ├── middleware/       # Express middleware
│   ├── migrations/       # Database migrations
│   ├── models/          # TypeORM entity models
│   ├── seeders/        # Database seeding scripts
│   ├── services/           # Business logic services
│   └── utils/         # Utility functions
│   └── index.ts         # Application entry point and server setup
│   └── routes.ts         # API route definitions and middleware
├── .env   # Environment variables configuration
├── package-lock.json          # Dependency lock file
├── package.json        # Dependencies and scripts
└── tsconfig.json       # TypeScript configuration
```

## Available Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm run start` - Start development server with nodemon
- `npm run migrate` - Run database migrations
- `npm run seed` - Seed database with initial data
