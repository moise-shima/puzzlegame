import { JSONFilePreset } from 'lowdb/node'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const DB_PATH = process.env.DB_PATH || join(__dirname, '..', 'arcade.json')

let db = null

export async function initDatabase() {
  db = await JSONFilePreset(DB_PATH, {
    users: [],
    scores: [],
    achievements: []
  })
  console.log('✓ Database connected')
  return db
}

export function getDb() {
  if (!db) throw new Error('Database not initialized')
  return db
}

function nextId(arr) {
  return arr.length > 0 ? Math.max(...arr.map(x => x.id)) + 1 : 1
}

export async function migrate() {
  // lowdb collections are created automatically by the preset
  await db.write()
  console.log('✓ Database migrated')
}

export async function closeDatabase() {
  if (db) {
    await db.write()
  }
}

/*
 * Convenience helpers that keep the same SQL-ish interface
 * so models don't need to change drastically.
 */
export async function run(sql, params = []) {
  // This helper is no longer used directly by models after refactor.
  // Kept for backward compatibility if any legacy code references it.
  return { id: 0, changes: 0 }
}

export async function get(sql, params = []) {
  return undefined
}

export async function all(sql, params = []) {
  return []
}
