import express from 'express'
import { createUser, findUserByEmail, findUserByUsername, findUserById, comparePassword } from '../models/UserModel.js'
import { generateToken, authenticateToken } from '../middleware/auth.js'
import { validateUser, validateLogin } from '../middleware/validation.js'

const router = express.Router()

router.post('/register', validateUser, async (req, res) => {
  try {
    const { username, email, password } = req.body

    const existingEmail = await findUserByEmail(email)
    if (existingEmail) {
      return res.status(409).json({ error: 'Email already registered' })
    }

    const existingUser = await findUserByUsername(username)
    if (existingUser) {
      return res.status(409).json({ error: 'Username already taken' })
    }

    const user = await createUser({ username, email, password })
    const token = generateToken(user.id)

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await findUserByEmail(email)
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const isValid = await comparePassword(password, user.password_hash)
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const token = generateToken(user.id)

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/me', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' })
    }

    const user = await findUserById(req.user.userId)
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json({ user })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/logout', (req, res) => {
  res.json({ message: 'Logout successful' })
})

export default router
