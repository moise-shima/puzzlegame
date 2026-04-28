import { getDb } from '../database.js'

function nextId(arr) {
  return arr.length > 0 ? Math.max(...arr.map(x => x.id)) + 1 : 1
}

function enrichScore(score) {
  const db = getDb()
  const user = db.data.users.find(u => u.id === score.user_id)
  return { ...score, user_username: user ? user.username : null }
}

export async function createScore({ userId, playerName, gameType, score, timeSeconds, difficulty, data }) {
  const db = getDb()
  const s = {
    id: nextId(db.data.scores),
    user_id: userId || null,
    player_name: playerName,
    game_type: gameType,
    score,
    time_seconds: timeSeconds || null,
    difficulty: difficulty || null,
    data: data ? JSON.stringify(data) : null,
    created_at: new Date().toISOString()
  }
  db.data.scores.push(s)
  await db.write()
  return { id: s.id }
}

export async function getScores({ gameType, difficulty, limit = 100 }) {
  const db = getDb()
  let scores = db.data.scores.slice()
  if (gameType) scores = scores.filter(s => s.game_type === gameType)
  if (difficulty) scores = scores.filter(s => s.difficulty === difficulty)
  scores.sort((a, b) => b.score - a.score)
  return scores.slice(0, limit).map(enrichScore)
}

export async function getTopScores({ gameType, difficulty, limit = 10, page = 1 }) {
  const db = getDb()
  let scores = db.data.scores.slice()
  if (gameType) scores = scores.filter(s => s.game_type === gameType)
  if (difficulty) scores = scores.filter(s => s.difficulty === difficulty)
  scores.sort((a, b) => b.score - a.score)
  const offset = (parseInt(page) - 1) * parseInt(limit)
  return scores.slice(offset, offset + limit).map(enrichScore)
}

export async function countScores({ gameType, difficulty }) {
  const db = getDb()
  let scores = db.data.scores
  if (gameType) scores = scores.filter(s => s.game_type === gameType)
  if (difficulty) scores = scores.filter(s => s.difficulty === difficulty)
  return scores.length
}

export async function getUserScores(userId) {
  const db = getDb()
  return db.data.scores
    .filter(s => s.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

export async function getScoreStats(gameType, difficulty) {
  const db = getDb()
  let scores = db.data.scores
  if (gameType) scores = scores.filter(s => s.game_type === gameType)
  if (difficulty) scores = scores.filter(s => s.difficulty === difficulty)
  if (scores.length === 0) {
    return { total_scores: 0, avg_score: 0, max_score: 0, min_time: null }
  }
  const total = scores.length
  const avg = scores.reduce((sum, s) => sum + s.score, 0) / total
  const max = Math.max(...scores.map(s => s.score))
  const times = scores.filter(s => s.time_seconds !== null).map(s => s.time_seconds)
  return {
    total_scores: total,
    avg_score: avg,
    max_score: max,
    min_time: times.length > 0 ? Math.min(...times) : null
  }
}
