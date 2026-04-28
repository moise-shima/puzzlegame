import { getDb } from '../database.js'

function nextId(arr) {
  return arr.length > 0 ? Math.max(...arr.map(x => x.id)) + 1 : 1
}

export async function unlockAchievement({ userId, achievementId }) {
  const db = getDb()
  const existing = db.data.achievements.find(
    a => a.user_id === userId && a.achievement_id === achievementId
  )
  if (existing) {
    return { id: existing.id, unlocked: false, alreadyHad: true }
  }
  const ach = {
    id: nextId(db.data.achievements),
    user_id: userId,
    achievement_id: achievementId,
    unlocked_at: new Date().toISOString()
  }
  db.data.achievements.push(ach)
  await db.write()
  return { id: ach.id, unlocked: true }
}

export async function getUserAchievements(userId) {
  return getDb().data.achievements
    .filter(a => a.user_id === userId)
    .map(a => ({ achievement_id: a.achievement_id, unlocked_at: a.unlocked_at }))
}

export async function getAllAchievements() {
  const db = getDb()
  const counts = {}
  for (const a of db.data.achievements) {
    counts[a.achievement_id] = (counts[a.achievement_id] || 0) + 1
  }
  return Object.entries(counts)
    .map(([achievement_id, unlock_count]) => ({ achievement_id, unlock_count }))
    .sort((a, b) => b.unlock_count - a.unlock_count)
}
