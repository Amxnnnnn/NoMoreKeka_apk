# Auth Backend API

A production-ready authentication backend built with TypeScript, Express.js, Prisma, and PostgreSQL.

## Features

- JWT-based authentication
- User registration with email verification
- OTP (One-Time Password) system
- Password hashing with bcrypt
- Rate limiting for security
- Input validation and sanitization
- Comprehensive error handling
- TypeScript for type safety

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials and JWT secret
```

3. Set up the database:
```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed the database
npm run prisma:seed
```

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## API Endpoints

### Health Check
- `GET /health` - Check API status

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-otp` - Verify OTP
- `GET /api/auth/me` - Get current user (protected)
- `POST /api/auth/logout` - Logout user (protected)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret key for JWT signing | Required |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `5` |
| `OTP_EXPIRY_MINUTES` | OTP expiration time | `10` |

## Project Structure

```
src/
├── config/          # Configuration files
├── middleware/      # Express middleware
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
└── test/           # Test setup and utilities
```

## Security Features

- Password hashing with bcrypt (12 salt rounds)
- JWT token-based authentication
- Rate limiting on authentication endpoints
- Input validation and sanitization
- CORS and security headers
- Environment variable validation

## Testing

The project uses Jest for testing with TypeScript support. Tests are located alongside source files with `.test.ts` extension.

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```