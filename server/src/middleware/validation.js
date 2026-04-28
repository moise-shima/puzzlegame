import { body, validationResult } from 'express-validator'

export const validateScore = [
  body('playerName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Player name must be between 1 and 50 characters'),
  body('score')
    .isInt({ min: 0, max: 10000 })
    .withMessage('Score must be between 0 and 10000'),
  body('time')
    .isInt({ min: 0 })
    .withMessage('Time must be a positive number'),
  body('moves')
    .isInt({ min: 0 })
    .withMessage('Moves must be a positive number'),
  body('difficulty')
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Difficulty must be easy, medium, or hard'),
  body('gridSize')
    .isIn([3, 4, 5])
    .withMessage('Grid size must be 3, 4, or 5'),
  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    next()
  }
]

export const validateUser = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    next()
  }
]

export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    next()
  }
]
