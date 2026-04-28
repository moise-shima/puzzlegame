import express from 'express'
import { createScore, getScores, getTopScores, countScores, getUserScores, getScoreStats } from '../models/ScoreModel.js'
import { validateScore } from '../middleware/validation.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

router.post('/', validateScore, authenticateToken, async (req, res) => {
  try {
    const { playerName, score, gameType, timeSeconds, difficulty, data } = req.body

    const newScore = await createScore({
      userId: req.user?.userId || null,
      playerName,
      gameType,
      score,
      timeSeconds,
      difficulty,
      data
    })

    res.status(201).json({
      message: 'Score submitted successfully',
      data: newScore
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/', async (req, res) => {
  try {
    const { gameType, difficulty, limit } = req.query
    const scores = await getScores({ gameType, difficulty, limit })
    res.json(scores)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/top', async (req, res) => {
  try {
    const { gameType, difficulty, limit, page } = req.query
    const scores = await getTopScores({ gameType, difficulty, limit, page })
    const total = await countScores({ gameType, difficulty })

    res.json({
      scores,
      pagination: {
        total,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 10,
        pages: Math.ceil(total / (parseInt(limit) || 10))
      }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params
    const scores = await getUserScores(userId)
    res.json(scores)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/stats/:gameType/:difficulty', async (req, res) => {
  try {
    const { gameType, difficulty } = req.params
    const stats = await getScoreStats(gameType, difficulty)
    res.json(stats || {})
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
