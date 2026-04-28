import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { initDatabase, migrate, closeDatabase } from './database.js'
import scoreRoutes from './routes/scoresNew.js'
import authRoutes from './routes/authNew.js'
import achievementRoutes from './routes/achievements.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}))
app.use(express.json())

// Initialize lowdb
initDatabase()
  .then(() => migrate())
  .then(() => console.log('✓ Database ready'))
  .catch(err => {
    console.error('✗ Database error:', err)
    process.exit(1)
  })

// Routes
app.use('/api/scores', scoreRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/achievements', achievementRoutes)

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' })
})

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: err.message || 'Internal server error' })
})

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing server...')
  server.close(async () => {
    await closeDatabase()
    process.exit(0)
  })
})
