# Quick Start Guide

Get the Puzzle Game running locally in minutes!

## Prerequisites

Before starting, ensure you have:
- **Node.js** v16+ ([Download](https://nodejs.org))
- **npm** (comes with Node.js)
- **Git** ([Download](https://git-scm.com))
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

Verify installation:
```bash
node --version
npm --version
git --version
```

## 5-Minute Setup

### Step 1: Clone Repository

```bash
git clone https://github.com/your-username/puzzle-game.git
cd puzzle-game
```

### Step 2: Setup Backend

```bash
cd server
npm install
```

Create `.env` file with MongoDB connection:
```bash
# Copy example
cp .env.example .env

# Edit .env and update MONGODB_URI if using MongoDB Atlas
# Or keep default for local MongoDB
```

### Step 3: Setup Frontend

```bash
cd ../client
npm install
```

Frontend will use `http://localhost:3001/api` by default (defined in `.env`)

### Step 4: Start Both Services

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
# Server running at http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
# Open http://localhost:5173 in browser
```

**Done!** 🎉 The game is now running.

---

## Full Setup Guide

### Detailed Backend Setup

1. **Navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   # Copy example file
   cp .env.example .env
   
   # Edit .env file
   # Option A: Use local MongoDB
   MONGODB_URI=mongodb://localhost:27017/puzzle-game
   
   # Option B: Use MongoDB Atlas (recommended)
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/puzzle-game?retryWrites=true&w=majority
   ```

4. **Start MongoDB** (if using local)
   ```bash
   # macOS with Homebrew
   brew services start mongodb-community
   
   # Windows with MongoDB installed
   mongod
   
   # Docker
   docker run -d -p 27017:27017 mongo
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```
   
   Output should show:
   ```
   ✓ MongoDB connected
   🚀 Server running on http://localhost:3001
   ```

### Detailed Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   
   Output should show:
   ```
   ➜ Local:   http://localhost:5173/
   ```

4. **Open in browser**
   - Open http://localhost:5173
   - You should see the game menu

---

## Testing the Installation

### Frontend Test
1. Open http://localhost:5173
2. You should see the Puzzle Game menu
3. Select "Easy" difficulty
4. Click "Start Game"
5. Solve the 3x3 puzzle
6. Enter your name and submit

### Backend Test

**Test API Health:**
```bash
curl http://localhost:3001/api/health
# Response: { "status": "OK", "message": "Server is running" }
```

**Test Submit Score:**
```bash
curl -X POST http://localhost:3001/api/scores \
  -H "Content-Type: application/json" \
  -d '{
    "playerName": "Test",
    "score": 800,
    "time": 45000,
    "moves": 75,
    "difficulty": "easy",
    "gridSize": 3
  }'
# Response: 201 Created
```

**Test Get Scores:**
```bash
curl http://localhost:3001/api/scores
# Response: Array of scores
```

---

## Common Issues & Solutions

### Issue: "Cannot find module 'mongoose'"

**Solution:**
```bash
cd server
npm install
npm run dev
```

### Issue: "ECONNREFUSED - MongoDB Connection Failed"

**Causes & Solutions:**

Option 1: MongoDB not running
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Start MongoDB
mongod
```

Option 2: Wrong MongoDB URI
```bash
# Check .env file
cat .env | grep MONGODB_URI

# For local:
MONGODB_URI=mongodb://localhost:27017/puzzle-game

# For Atlas:
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/puzzle-game
```

Option 3: MongoDB Atlas IP Whitelist
- Go to MongoDB Atlas → Network Access
- Add your IP address (or 0.0.0.0/0 for development)

### Issue: "Frontend can't reach backend"

**Check:**
1. Backend is running: http://localhost:3001/api/health
2. Frontend .env has correct API URL:
   ```bash
   cat client/.env | grep VITE_API_URL
   # Should show: VITE_API_URL=http://localhost:3001/api
   ```
3. CORS is enabled in backend (it should be by default)

### Issue: "Port 3001 or 5173 already in use"

**Solution:**
```bash
# Kill process using port 3001 (backend)
# macOS/Linux
lsof -ti:3001 | xargs kill -9

# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Or use different port in .env
PORT=3002
```

### Issue: "npm install fails"

**Solutions:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install

# Try with npm verbose output
npm install --verbose
```

---

## Build for Production

### Build Frontend

```bash
cd client
npm run build
# Creates dist/ folder with optimized build
```

### Deploy Frontend

**To Vercel:**
```bash
npm install -g vercel
vercel
# Follow prompts to deploy
```

**To Netlify:**
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Deploy Backend

**To Render:**
1. Push code to GitHub
2. Go to https://render.com
3. Create new Web Service
4. Connect GitHub repo
5. Set build command: `npm install`
6. Set start command: `npm start`
7. Add environment variables
8. Deploy

---

## Project Structure Quick Reference

```
puzzle-game/
├── client/                    # Vue.js Frontend
│   ├── src/
│   │   ├── views/            # Game screens
│   │   ├── services/         # API, Audio, Puzzle logic
│   │   ├── stores/           # Pinia state
│   │   └── App.vue
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                    # Node.js Backend
│   ├── src/
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API endpoints
│   │   ├── middleware/      # Auth, validation
│   │   └── server.js
│   ├── .env
│   └── package.json
│
├── README.md                 # Full documentation
├── DEPLOYMENT.md             # Deployment guide
└── TESTING.md               # Testing checklist
```

---

## Useful Commands

### Frontend
```bash
npm run dev      # Start dev server on port 5173
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint (if configured)
```

### Backend
```bash
npm run dev      # Start with auto-reload (nodemon)
npm start        # Start production server
npm test         # Run tests (if configured)
```

---

## Environment Variables Cheat Sheet

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001/api
```

### Backend (.env)
```env
PORT=3001
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/puzzle-game
JWT_SECRET=dev-secret-key
CLIENT_URL=http://localhost:5173
```

---

## Getting Help

1. **Check Logs:**
   - Frontend: Browser DevTools Console (F12)
   - Backend: Terminal output where `npm run dev` is running

2. **Read Documentation:**
   - [README.md](./README.md) - Full documentation
   - [TESTING.md](./TESTING.md) - Testing guide
   - [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment instructions

3. **Check Issues:**
   - GitHub Issues on the repository
   - Stack Overflow with `puzzle-game` tag

4. **Contact Support:**
   - Create an issue on GitHub
   - Check the troubleshooting sections

---

## What's Next?

After installation:

1. **Explore the Game:**
   - Try all three difficulty levels
   - Test the leaderboard
   - Play with sound on/off

2. **Test the API:**
   - Use Postman or curl to test endpoints
   - Submit scores and verify they're saved
   - Test user registration/login

3. **Customize:**
   - Change colors in `client/src/style.css`
   - Modify difficulty settings in `client/src/views/MenuView.vue`
   - Add your logo/branding

4. **Deploy:**
   - Follow [DEPLOYMENT.md](./DEPLOYMENT.md)
   - Deploy to Vercel/Netlify (frontend)
   - Deploy to Render/Railway (backend)
   - Set up MongoDB Atlas

5. **Share:**
   - Share your deployment link
   - Get feedback from friends
   - Iterate and improve

---

## Performance Tips

### Frontend
- Use Lighthouse in DevTools to audit performance
- Lazy load components if adding more features
- Optimize images if adding graphics

### Backend
- Add caching for leaderboard endpoints
- Set up database indexes (already done)
- Monitor API response times

### Database
- Regular backups
- Monitor storage usage
- Archive old scores if needed

---

Enjoy building and playing your Puzzle Game! 🎮

For detailed documentation, see [README.md](./README.md)
