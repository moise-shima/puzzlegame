# Puzzle Game Backend

This is the backend API for the Puzzle Game application, built with Node.js, Express, and MongoDB.

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the server directory:
```env
# Server
PORT=3001
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/puzzle-game

# JWT
JWT_SECRET=your-secret-key-change-this-in-production

# CORS
CLIENT_URL=http://localhost:5173
```

## Running the Server

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will run on `http://localhost:3001`

## API Endpoints

### Scores
- `POST /api/scores` - Submit a new score
- `GET /api/scores` - Get all scores (with optional difficulty filter)
- `GET /api/scores/top` - Get top scores with pagination
- `GET /api/scores/user/:userId` - Get user's scores
- `GET /api/scores/stats/:difficulty` - Get difficulty statistics

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/logout` - Logout (client-side only)

### Health Check
- `GET /api/health` - Check server status

## Database Schema

### Score Document
```javascript
{
  playerName: String,
  userId: ObjectId (optional),
  score: Number,
  time: Number (milliseconds),
  moves: Number,
  difficulty: String ('easy', 'medium', 'hard'),
  gridSize: Number (3, 4, 5),
  status: String ('completed', 'abandoned'),
  createdAt: Date,
  updatedAt: Date
}
```

### User Document
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  profilePicture: String (optional),
  bestScores: Array,
  isVerified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## Environment Variables

- `PORT` - Server port (default: 3001)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `CLIENT_URL` - Client URL for CORS
- `NODE_ENV` - Environment (development/production)

## Deployment

### Option 1: Render.com
1. Push your code to GitHub
2. Create a new Web Service on Render
3. Connect your GitHub repository
4. Add environment variables
5. Deploy

### Option 2: Railway.app
1. Push your code to GitHub
2. Create a new project on Railway
3. Add MongoDB Atlas as a plugin
4. Connect your GitHub repository
5. Add environment variables
6. Deploy

### Option 3: Vercel Serverless Functions
Convert this to serverless functions and deploy to Vercel.

## Error Handling

The API returns standard HTTP status codes:
- `200 OK` - Successful request
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Authentication required
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists
- `500 Internal Server Error` - Server error

## Security Notes

- Always change `JWT_SECRET` in production
- Use environment variables for sensitive data
- Enable HTTPS in production
- Use MongoDB Atlas with IP whitelisting
- Implement rate limiting in production

## License

MIT
