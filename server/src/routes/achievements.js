import express from 'express'
import { unlockAchievement, getUserAchievements, getAllAchievements } from '../models/AchievementModel.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

router.post('/unlock', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' })
    }
    const { achievementId } = req.body
    if (!achievementId) {
      return res.status(400).json({ error: 'achievementId is required' })
    }

    const result = await unlockAchievement({ userId: req.user.userId, achievementId })
    res.json({
      message: result.unlocked ? 'Achievement unlocked!' : 'Already unlocked',
      achievementId,
      isNew: result.unlocked
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/mine', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' })
    }
    const achievements = await getUserAchievements(req.user.userId)
    res.json(achievements)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/', async (req, res) => {
  try {
    const achievements = await getAllAchievements()
    res.json(achievements)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
