# EHTP Sports - Match Scheduling Application

A full-stack sports match scheduling application for Ecole Hassania des travaux publics students. This app helps students organize and join football, basketball, and volleyball matches on campus, solving field conflicts and player coordination issues.

## Features

### Core Features (MVP)
- ✅ User authentication (signup/login with email)
- ✅ Create matches with sport, date, time, location, required players
- ✅ View all matches in feed with filters (sport, date, location, skill level)
- ✅ Join/leave matches
- ✅ See player roster for each match
- ✅ View my matches (created and joined)
- ✅ Cancel match (organizer only)
- ✅ Real-time notifications (join, leave, reminders)
- ✅ Field conflict prevention (no double-booking)
- ✅ User profile with skill levels
- ✅ Waiting list if match is full

### Technology Stack
- **Frontend**: React.js with TypeScript, Vite
- **Backend**: Node.js + Express.js with TypeScript
- **Database**: PostgreSQL
- **Real-time**: Socket.io for notifications and live updates
- **Authentication**: JWT tokens with email-based signup

## Project Structure

```
sports-match-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── Match.ts
│   │   │   ├── Field.ts
│   │   │   ├── Notification.ts
│   │   │   └── MatchPlayer.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── matches.ts
│   │   │   ├── users.ts
│   │   │   ├── fields.ts
│   │   │   └── notifications.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   └── errorHandler.ts
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── matchController.ts
│   │   │   ├── userController.ts
│   │   │   └── fieldController.ts
│   │   ├── services/
│   │   │   ├── matchService.ts
│   │   │   ├── notificationService.ts
│   │   │   └── fieldService.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── database-setup.sql
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout/
│   │   │   ├── Match/
│   │   │   ├── Home/
│   │   │   ├── Auth/
│   │   │   ├── Profile/
│   │   │   └── Notifications/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm (v7 or higher)

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create PostgreSQL database**
   ```bash
   createdb sports_match_app
   # Or use psql:
   # psql -U postgres
   # CREATE DATABASE sports_match_app;
   ```

4. **Run database setup script**
   ```bash
   psql -U postgres -d sports_match_app -f database-setup.sql
   ```

5. **Create .env file**
   Create a `.env` file in the backend directory:
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/sports_match_app
   JWT_SECRET=your_secret_key_here_change_in_production
   JWT_EXPIRE=7d
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```

6. **Run the backend server**
   ```bash
   npm run dev
   ```
   The backend server will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file (optional)**
   Create a `.env` file in the frontend directory if you need to customize:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   The frontend will start on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Matches
- `GET /api/matches` - List all matches (with filters: sport, date, location, skill_level)
- `GET /api/matches/:id` - Get match details
- `POST /api/matches` - Create new match
- `PUT /api/matches/:id` - Update match (organizer only)
- `DELETE /api/matches/:id` - Cancel match (organizer only)
- `POST /api/matches/:id/join` - Join a match
- `POST /api/matches/:id/leave` - Leave a match
- `GET /api/matches/:id/players` - Get match player roster

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `GET /api/users/:id/matches` - Get user's matches (organized and joined)
- `GET /api/users/:id/stats` - Get user statistics

### Fields
- `GET /api/fields` - List all fields
- `GET /api/fields/:id/availability` - Check field availability for a date/time
- `GET /api/fields/conflicts/:date/:time` - Check for booking conflicts

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `DELETE /api/notifications/:id` - Delete notification

## Database Schema

The application uses the following main tables:
- **users** - User accounts and profiles
- **matches** - Sports matches
- **fields** - Sports fields/courts
- **match_players** - Junction table for match participants
- **notifications** - User notifications

See `backend/database-setup.sql` for the complete schema.

## Deployment

### Backend Deployment (Railway/Render)

1. Push your code to GitHub
2. Create a new project on Railway/Render
3. Connect your GitHub repository
4. Set environment variables:
   - `DATABASE_URL` - PostgreSQL connection string
   - `JWT_SECRET` - Secret key for JWT tokens
   - `JWT_EXPIRE` - Token expiration (e.g., 7d)
   - `NODE_ENV` - production
   - `FRONTEND_URL` - Your frontend URL
   - `PORT` - Port number (usually auto-set by platform)

5. Run database migrations (use the database-setup.sql script)

### Frontend Deployment (Vercel)

1. Push your code to GitHub
2. Import project on Vercel
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Set environment variables:
   - `VITE_API_URL` - Your backend API URL
   - `VITE_SOCKET_URL` - Your backend Socket.io URL

## Development

### Running Tests
(Add test instructions when tests are implemented)

### Building for Production

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens are used for authentication
- Input validation on both frontend and backend
- SQL injection prevention using parameterized queries
- CORS is configured for frontend URL only
- Environment variables for sensitive data

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

ISC

## Support

For issues and questions, please open an issue on GitHub.

