# 🧩 Puzzle Game - Full Stack Application

A fully functional, responsive sliding puzzle game built with Vue.js 3 and Node.js/Express, featuring a global leaderboard system with MongoDB database.

## 🎮 Features

- **Interactive Sliding Puzzle Game** - 3x3, 4x4, and 5x5 grid sizes
- **Three Difficulty Levels** - Easy, Medium, and Hard with increasing complexity
- **Real-time Stats** - Timer, move counter, and live score calculation
- **Global Leaderboard** - View top scores filtered by difficulty
- **User Authentication** - Optional registration/login with JWT
- **Scoring System** - Weighted formula: Score = 1000 - (time_seconds × 2) - (moves × 1)
- **Audio Effects** - Sound feedback for moves and completion
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **PWA Ready** - Can be enhanced for offline functionality

## 🏗️ Project Structure

```
puzzle-game/
├── client/                 # Vue.js Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # Reusable Vue components
│   │   ├── views/         # Page components (Menu, Game, Leaderboard)
│   │   ├── services/      # API, Audio, Puzzle logic
│   │   ├── stores/        # Pinia state management
│   │   ├── App.vue
│   │   ├── main.js
│   │   └── style.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                # Node.js + Express Backend
│   ├── src/
│   │   ├── models/       # MongoDB schemas (User, Score)
│   │   ├── routes/       # API endpoints
│   │   ├── middleware/   # Auth & validation
│   │   └── server.js
│   ├── .env              # Environment variables
│   ├── .env.example
│   ├── README.md
│   └── package.json
│
├── DEPLOYMENT.md         # Deployment instructions
├── README.md             # This file
└── .gitignore
```

## 🚀 Quick Start

### Prerequisites
- Node.js v16+ and npm
- MongoDB (local or MongoDB Atlas account)
- Git

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update `MONGODB_URI` with your MongoDB connection string
   - Change `JWT_SECRET` to a secure value

4. Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3001`

## 📦 API Documentation

### Base URL
```
http://localhost:3001/api
```

### Scores Endpoints

#### Submit a Score
```
POST /scores
Content-Type: application/json

{
  "playerName": "John Doe",
  "score": 850,
  "time": 45000,
  "moves": 75,
  "difficulty": "medium",
  "gridSize": 4
}

Response: 201 Created
{
  "message": "Score submitted successfully",
  "data": { ...score object }
}
```

#### Get All Scores
```
GET /scores?difficulty=easy&limit=100

Response: 200 OK
[
  {
    "_id": "...",
    "playerName": "John Doe",
    "score": 850,
    "time": 45000,
    "moves": 75,
    "difficulty": "easy",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  ...
]
```

#### Get Top Scores
```
GET /scores/top?difficulty=medium&limit=10&page=1

Response: 200 OK
{
  "scores": [...],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 10,
    "pages": 15
  }
}
```

#### Get Difficulty Statistics
```
GET /scores/stats/easy

Response: 200 OK
{
  "totalScores": 250,
  "avgScore": 750,
  "avgTime": 60000,
  "avgMoves": 90,
  "maxScore": 950,
  "minTime": 15000
}
```

### Authentication Endpoints

#### Register
```
POST /auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword123"
}

Response: 201 Created
{
  "message": "User registered successfully",
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

#### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword123"
}

Response: 200 OK
{
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

#### Get Current User
```
GET /auth/me
Authorization: Bearer eyJhbGc...

Response: 200 OK
{
  "user": {
    "id": "...",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

## 🗄️ MongoDB Schema

### Score Collection
```javascript
{
  _id: ObjectId,
  playerName: String,        // Player's name
  userId: ObjectId,          // Optional: linked user
  score: Number,             // 0-10000
  time: Number,              // Milliseconds
  moves: Number,             // Integer
  difficulty: String,        // 'easy', 'medium', 'hard'
  gridSize: Number,          // 3, 4, or 5
  status: String,            // 'completed', 'abandoned'
  createdAt: Date,
  updatedAt: Date
}
```

### User Collection
```javascript
{
  _id: ObjectId,
  username: String,          // Unique, 3-30 chars
  email: String,             // Unique, valid email
  password: String,          // Hashed with bcrypt
  profilePicture: String,    // Optional URL
  bestScores: Array,         // Best score per difficulty
  isVerified: Boolean,       // Email verification
  createdAt: Date,
  updatedAt: Date
}
```

## 🎯 Game Mechanics

### Sliding Puzzle Logic
- Tiles are numbered 1 to (gridSize² - 1)
- One empty space allows adjacent tiles to slide
- Puzzle is randomly shuffled but guaranteed to be solvable
- Winning condition: Tiles in order 1-9 (3x3) with empty space at end

### Scoring Formula
```
Score = Max(10, 1000 - (timeInSeconds × 2) - (moves × 1))
```

Example:
- Time: 45 seconds, Moves: 75
- Score = 1000 - (45 × 2) - 75 = 1000 - 90 - 75 = **835**

### Difficulty Levels
| Level | Grid | Shuffle Moves | Typical Difficulty |
|-------|------|---------------|--------------------|
| Easy | 3×3 | 50 | 2-5 minutes |
| Medium | 4×4 | 100 | 5-15 minutes |
| Hard | 5×5 | 200 | 15-45 minutes |

## 🌐 Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions for:
- Frontend (Vercel/Netlify)
- Backend (Render/Railway/Vercel Functions)
- Database (MongoDB Atlas)

## 📱 Responsive Breakpoints

- **Desktop**: 1200px and above
- **Tablet**: 768px to 1199px
- **Mobile**: Below 768px

The puzzle grid automatically adjusts:
- Puzzle size reduces on smaller screens
- Stats bar stacks vertically on mobile
- Touch-friendly button sizes

## 🔊 Audio Features

- **Move Sound**: Short beep for each tile movement
- **Success Sound**: Ascending 3-note chord when puzzle is solved
- **Error Sound**: Low-frequency beep for invalid actions
- **Mute Toggle**: Players can disable audio in settings

Audio is generated using the Web Audio API with synthesized tones.

## 🛡️ Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation on all endpoints
- CORS protection
- Environment variable configuration
- MongoDB injection prevention

## 🧪 Testing

### Frontend Testing (manual)
1. Test puzzle logic with different grid sizes
2. Verify scoring calculation
3. Test leaderboard filtering
4. Test on multiple devices/screen sizes

### Backend Testing (using curl or Postman)
```bash
# Test health
curl http://localhost:3001/api/health

# Register user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com","password":"password123"}'

# Submit score
curl -X POST http://localhost:3001/api/scores \
  -H "Content-Type: application/json" \
  -d '{"playerName":"Test","score":800,"time":45000,"moves":75,"difficulty":"easy","gridSize":3}'

# Get leaderboard
curl http://localhost:3001/api/scores?difficulty=easy
```

## 🐛 Troubleshooting

### Puzzle won't load
- Check browser console for errors
- Verify backend is running and accessible
- Check CORS settings in server

### Scores not saving
- Verify MongoDB connection string
- Check network tab in DevTools
- Verify backend is receiving POST requests

### Audio not working
- Check browser audio permissions
- Verify Web Audio API is supported
- Check if audio is muted in settings

## 📚 Technologies Used

### Frontend
- Vue.js 3 (Composition API)
- Vite (Build tool)
- Pinia (State management)
- Axios (HTTP client)
- CSS3 (Styling & animations)

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose (ODM)
- bcryptjs (Password hashing)
- jsonwebtoken (Authentication)

### Deployment
- Vercel (Frontend)
- Render/Railway (Backend)
- MongoDB Atlas (Database)

## 📄 License

MIT License - Feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check browser console for errors
4. Create an issue in the repository

---

Built with ❤️ by Your Name
