# Deployment Guide - Puzzle Game

This guide covers deploying the Puzzle Game application to production environments.

## Table of Contents
1. [Database Setup (MongoDB Atlas)](#database-setup)
2. [Frontend Deployment (Vercel/Netlify)](#frontend-deployment)
3. [Backend Deployment (Render/Railway)](#backend-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Domain & SSL Setup](#domain--ssl-setup)
6. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Database Setup

### MongoDB Atlas (Recommended)

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free account
   - Verify email

2. **Create a Cluster**
   - Click "Create a Deployment"
   - Choose "Shared" (Free tier, M0)
   - Select region closest to your users
   - Click "Create Cluster"

3. **Configure Network Access**
   - Go to "Network Access" in left sidebar
   - Add IP Address: 0.0.0.0/0 (allow all, for production add specific IPs)
   - Add security descriptors for clarity

4. **Create Database User**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Create username: `puzzleappuser`
   - Create password: (use strong password, 16+ characters)
   - Set read/write permissions to "Atlas Admin"
   - Click "Add User"

5. **Get Connection String**
   - Go to "Databases" → "Connect"
   - Click "Connect your application"
   - Choose "Driver: Node.js"
   - Copy connection string
   - Replace `<password>` with your password
   - Replace `myFirstDatabase` with `puzzle-game`

   Example:
   ```
   mongodb+srv://puzzleappuser:YOUR_PASSWORD@cluster0.mongodb.net/puzzle-game?retryWrites=true&w=majority
   ```

6. **Create Collections** (Optional - auto-created)
   - MongoDB will auto-create collections on first use
   - Or manually create:
     - `users` - for user accounts
     - `scores` - for game scores

---

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Prepare Repository**
   ```bash
   cd client
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. **Push to GitHub**
   - Create GitHub account (if needed)
   - Create new repository: `puzzle-game-client`
   - Push code to GitHub

3. **Deploy to Vercel**
   - Go to https://vercel.com
   - Sign up with GitHub
   - Click "New Project"
   - Import your GitHub repository
   - Configure:
     - Framework Preset: Vite
     - Root Directory: `./` (or `client/` if monorepo)
   - Environment Variables:
     ```
     VITE_API_URL=https://your-backend-api.com/api
     ```
   - Click "Deploy"
   - Vercel automatically builds and deploys

4. **Custom Domain** (Optional)
   - Go to project settings → Domains
   - Add your domain
   - Update DNS records with Vercel's nameservers
   - Or add CNAME records

5. **Set Production Environment Variables**
   - Go to Settings → Environment Variables
   - Add `VITE_API_URL` pointing to production backend
   - Redeploy for changes to take effect

### Option 2: Netlify

1. **Connect Repository**
   - Go to https://netlify.com
   - Click "New site from Git"
   - Select GitHub
   - Choose `puzzle-game-client` repository

2. **Configure Build**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Environment Variables:
     ```
     VITE_API_URL=https://your-backend-api.com/api
     ```

3. **Deploy**
   - Click "Deploy site"
   - Netlify auto-deploys on GitHub push

4. **Custom Domain**
   - Go to Domain settings
   - Add your domain
   - Configure DNS records

---

## Backend Deployment

### Option 1: Render.com (Recommended)

1. **Prepare Repository**
   ```bash
   cd server
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/your-username/puzzle-game-server.git
   git push -u origin main
   ```

2. **Create Render Service**
   - Go to https://render.com
   - Sign up with GitHub
   - Click "New +" → "Web Service"
   - Connect GitHub repository

3. **Configure Service**
   - Name: `puzzle-game-api`
   - Environment: Node
   - Region: Choose based on users' location
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: Free (or Starter for production)

4. **Add Environment Variables**
   - Click "Environment" in sidebar
   - Add variables:
     ```
     PORT=3001
     NODE_ENV=production
     MONGODB_URI=mongodb+srv://puzzleappuser:PASSWORD@cluster0.mongodb.net/puzzle-game?retryWrites=true&w=majority
     JWT_SECRET=your-very-secure-secret-key-min-32-chars-long
     CLIENT_URL=https://your-frontend-domain.com
     ```

5. **Deploy**
   - Click "Create Web Service"
   - Render automatically deploys
   - Get your service URL (e.g., `https://puzzle-game-api.onrender.com`)

### Option 2: Railway.app

1. **Push Code to GitHub**
   - Create GitHub repository
   - Push server code

2. **Create Railway Project**
   - Go to https://railway.app
   - Sign in with GitHub
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Select your repository

3. **Configure Environment**
   - Click "Variables" in dashboard
   - Add the same variables as Render
   - Railway auto-detects Node.js

4. **Add MongoDB Plugin** (Optional)
   - Click "+ Add"
   - Select "MongoDB"
   - Railway creates MongoDB Atlas cluster automatically

5. **Deploy**
   - Railway auto-deploys on GitHub push
   - Get your service URL

### Option 3: Vercel Serverless Functions

1. **Restructure Project**
   - Move server files to `api/` folder
   - Convert routes to serverless functions

2. **Deploy**
   - Use same Vercel project as frontend
   - Vercel auto-detects serverless functions
   - Access via `https://your-domain.com/api/*`

---

## Environment Configuration

### Frontend (.env)

Production file: `client/.env.production`
```
VITE_API_URL=https://puzzle-game-api.onrender.com/api
VITE_APP_NAME=Puzzle Game
```

### Backend (.env)

Production file: `server/.env`
```
PORT=3001
NODE_ENV=production
MONGODB_URI=mongodb+srv://puzzleappuser:PASSWORD@cluster0.mongodb.net/puzzle-game?retryWrites=true&w=majority
JWT_SECRET=your-extremely-secure-secret-key-should-be-very-long-32-characters-minimum
CLIENT_URL=https://puzzle-game.vercel.app
```

**Security Tips:**
- Never commit `.env` files to Git
- Use `.env.example` as template
- Generate strong JWT_SECRET: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- Rotate secrets regularly
- Use different secrets for dev/staging/production

---

## Domain & SSL Setup

### Custom Domain for Frontend

**Vercel:**
1. Go to project settings → Domains
2. Add domain name
3. Update DNS records with provided nameservers
4. SSL automatically enabled (Let's Encrypt)

**Netlify:**
1. Go to Site settings → Domain management
2. Add domain
3. Configure DNS records
4. SSL auto-enabled after DNS propagation

### Custom Domain for Backend

**Render:**
1. Go to service settings → Environment
2. Under "Custom Domains", add your domain
3. Update DNS records with Render's nameservers
4. SSL automatically enabled

**Railway:**
1. Go to project settings → Custom Domains
2. Add domain
3. Update DNS records
4. SSL auto-enabled

### Update API URL in Frontend

After backend deployment, update frontend environment:

**Vercel:**
1. Go to Settings → Environment Variables
2. Update `VITE_API_URL` to your backend domain
3. Redeploy

**Netlify:**
1. Go to Site settings → Build & deploy
2. Update environment variable `VITE_API_URL`
3. Redeploy

---

## Monitoring & Maintenance

### Monitoring Services

**Render/Railway Dashboard:**
- View logs in real-time
- Monitor CPU and memory usage
- Check response times
- Set up alerts

### Logging

**Backend Logging:**
Add logging to track errors:
```javascript
// server.js
import winston from 'winston'

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
})
```

### Performance Optimization

1. **Database Indexing**
   - Indexes already set up in models
   - Monitor slow queries in MongoDB Atlas

2. **API Caching**
   - Leaderboard doesn't change frequently
   - Can cache for 5 minutes

3. **Frontend Optimization**
   - Vite builds minified code by default
   - Vercel/Netlify auto-optimize assets
   - Enable gzip compression

### Backup Strategy

**MongoDB Atlas:**
1. Enable automatic daily backups (free tier limitations)
2. Download backups monthly
3. Test restore procedures

```bash
# Manual backup
mongodump --uri "mongodb+srv://user:pass@cluster.mongodb.net/puzzle-game"

# Restore
mongorestore --uri "mongodb+srv://user:pass@cluster.mongodb.net/puzzle-game" dump/
```

### Database Maintenance

```bash
# Connect to MongoDB
mongo "mongodb+srv://user:pass@cluster.mongodb.net/puzzle-game"

# Remove old scores (older than 1 year)
db.scores.deleteMany({ 
  createdAt: { $lt: new Date(Date.now() - 365*24*60*60*1000) }
})

# Compact collection
db.scores.reIndex()

# View indexes
db.scores.getIndexes()
```

---

## Troubleshooting Deployment

### Frontend Won't Load

1. **Check build:**
   ```bash
   npm run build
   npm run preview
   ```

2. **Check environment variables:**
   - Verify `VITE_API_URL` is set in production

3. **Check CORS:**
   - Ensure backend CORS includes your frontend domain

### Backend Not Responding

1. **Check logs:**
   - Render/Railway dashboard → Logs
   - Look for MongoDB connection errors

2. **Test connectivity:**
   ```bash
   curl https://your-backend.com/api/health
   ```

3. **Verify environment variables:**
   - All required variables are set
   - MongoDB connection string is correct

### Database Connection Failed

1. **Check MongoDB Atlas:**
   - IP whitelist includes your backend server
   - Connection string is correct
   - Database user password is correct

2. **Test connection locally:**
   ```bash
   mongo "mongodb+srv://user:pass@cluster.mongodb.net/puzzle-game"
   ```

### CORS Errors

**Backend server.js:**
```javascript
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}))
```

**For multiple domains:**
```javascript
const allowedOrigins = [
  'https://puzzle-game.vercel.app',
  'https://www.puzzle-game.com',
  'http://localhost:5173'
]

app.use(cors({
  origin: (origin, callback) => {
    if (allowedOrigins.includes(origin) || !origin) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true
}))
```

---

## Post-Deployment Checklist

- [ ] Frontend deployed and accessible
- [ ] Backend deployed and health check returns 200
- [ ] Database backup configured
- [ ] Environment variables set correctly
- [ ] API endpoints tested with Postman/curl
- [ ] CORS properly configured
- [ ] SSL certificates active
- [ ] Custom domain working
- [ ] Email notifications configured
- [ ] Monitoring/logging set up
- [ ] Backup restore procedure tested

---

## Estimated Costs

| Service | Free Tier | Pricing |
|---------|-----------|---------|
| **Vercel** (Frontend) | Yes | $0-65/month |
| **Netlify** (Frontend) | Yes | $0-45/month |
| **Render** (Backend) | Yes (auto-sleep) | $0-12/month |
| **Railway** (Backend) | Yes ($5 credit) | $5+/month |
| **MongoDB Atlas** | Yes (512MB) | $0-100+/month |
| **Domain** | - | $8-15/year |

**Total Estimated:** $0-200+/month depending on scale

---

## Support & Resources

- Vercel Docs: https://vercel.com/docs
- Netlify Docs: https://docs.netlify.com
- Render Docs: https://render.com/docs
- Railway Docs: https://docs.railway.app
- MongoDB Atlas Docs: https://docs.atlas.mongodb.com
- Express Docs: https://expressjs.com
- Vue.js Docs: https://vuejs.org

---

Last Updated: April 2024
