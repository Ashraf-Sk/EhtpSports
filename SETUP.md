# Quick Setup Guide

## Prerequisites
- Node.js v16+
- PostgreSQL v12+
- npm v7+

## Quick Start

### 1. Database Setup

```bash
# Create database
createdb sports_match_app

# Run setup script
psql -U postgres -d sports_match_app -f backend/database-setup.sql
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file with:
# DATABASE_URL=postgresql://user:password@localhost:5432/sports_match_app
# JWT_SECRET=your_secret_key_here
# JWT_EXPIRE=7d
# PORT=5000
# NODE_ENV=development
# FRONTEND_URL=http://localhost:3000

npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 4. Access Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## First Steps

1. Sign up with a new account
2. Create your first match
3. Join matches created by others
4. Check your profile and matches

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL in .env matches your database credentials
- Ensure database `sports_match_app` exists

### Port Already in Use
- Backend: Change PORT in .env
- Frontend: Change port in vite.config.ts

### CORS Errors
- Ensure FRONTEND_URL in backend .env matches your frontend URL
- Check CORS settings in backend/src/index.ts

