import bcrypt from 'bcryptjs'
import { getDb } from '../database.js'

function nextId(arr) {
  return arr.length > 0 ? Math.max(...arr.map(x => x.id)) + 1 : 1
}

export async function createUser({ username, email, password }) {
  const db = getDb()
  const salt = await bcrypt.genSalt(10)
  const passwordHash = await bcrypt.hash(password, salt)
  const user = {
    id: nextId(db.data.users),
    username,
    email,
    password_hash: passwordHash,
    created_at: new Date().toISOString()
  }
  db.data.users.push(user)
  await db.write()
  return { id: user.id, username, email, created_at: user.created_at }
}

export async function findUserByEmail(email) {
  return getDb().data.users.find(u => u.email === email)
}

export async function findUserByUsername(username) {
  return getDb().data.users.find(u => u.username === username)
}

export async function findUserById(id) {
  const user = getDb().data.users.find(u => u.id === id)
  if (!user) return undefined
  const { password_hash, ...safe } = user
  return safe
}

export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash)
}
