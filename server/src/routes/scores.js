import express from 'express'
import Score from '../models/Score.js'
import { validateScore } from '../middleware/validation.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// POST - Submit a new score
router.post('/', validateScore, authenticateToken, async (req, res) => {
  try {
    const { playerName, score, time, moves, difficulty, gridSize } = req.body

    const newScore = new Score({
      playerName,
      score,
      time,
      moves,
      difficulty,
      gridSize,
      userId: req.user?.userId || null
    })

    await newScore.save()
    res.status(201).json({
      message: 'Score submitted successfully',
      data: newScore
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET - Retrieve leaderboard scores
router.get('/', async (req, res) => {
  try {
    const { difficulty, limit = 100 } = req.query
    const filter = difficulty ? { difficulty } : {}
    
    const scores = await Score.find(filter)
      .sort({ score: -1 })
      .limit(parseInt(limit))
      .populate('userId', 'username email')

    res.json(scores)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET - Top scores with pagination
router.get('/top', async (req, res) => {
  try {
    const { difficulty, limit = 10, page = 1 } = req.query
    const filter = difficulty ? { difficulty } : {}
    const skip = (parseInt(page) - 1) * parseInt(limit)

    const scores = await Score.find(filter)
      .sort({ score: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('userId', 'username email')

    const total = await Score.countDocuments(filter)

    res.json({
      scores,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET - User's scores
router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params
    
    const scores = await Score.find({ userId })
      .sort({ createdAt: -1 })

    res.json(scores)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET - Difficulty statistics
router.get('/stats/:difficulty', async (req, res) => {
  try {
    const { difficulty } = req.params

    if (!['easy', 'medium', 'hard'].includes(difficulty)) {
      return res.status(400).json({ error: 'Invalid difficulty' })
    }

    const stats = await Score.aggregate([
      { $match: { difficulty } },
      {
        $group: {
          _id: '$difficulty',
          totalScores: { $sum: 1 },
          avgScore: { $avg: '$score' },
          avgTime: { $avg: '$time' },
          avgMoves: { $avg: '$moves' },
          maxScore: { $max: '$score' },
          minTime: { $min: '$time' }
        }
      }
    ])

    res.json(stats[0] || {})
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
