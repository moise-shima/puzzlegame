<template>
  <div class="memory-view">
    <div class="memory-header">
      <div class="stat-box">
        <span class="stat-label">Time</span>
        <span class="stat-value">{{ formatTime(elapsed) }}</span>
      </div>
      <div class="stat-box">
        <span class="stat-label">Moves</span>
        <span class="stat-value">{{ moves }}</span>
      </div>
      <div class="stat-box">
        <span class="stat-label">Combo</span>
        <span class="stat-value">x{{ combo }}</span>
      </div>
    </div>

    <div class="difficulty-select" v-if="!started">
      <button class="btn" :class="{ active: difficulty === 'easy' }" @click="setDifficulty('easy')">Easy (4x4)</button>
      <button class="btn" :class="{ active: difficulty === 'medium' }" @click="setDifficulty('medium')">Medium (5x4)</button>
      <button class="btn" :class="{ active: difficulty === 'hard' }" @click="setDifficulty('hard')">Hard (6x4)</button>
      <button class="btn btn-success btn-lg" @click="startGame">Start Game</button>
    </div>

    <div v-else class="card-grid" :class="`grid-${cols}x${rows}`">
      <div
        v-for="(card, i) in cards"
        :key="i"
        :class="['card-item', { flipped: card.flipped || card.matched, matched: card.matched }]]"
        @click="flipCard(i)"
      >
        <div class="card-inner">
          <div class="card-front">?</div>
          <div class="card-back">{{ card.emoji }}</div>
        </div>
      </div>
    </div>

    <div v-if="started" class="controls-bar">
      <button class="btn btn-sm btn-primary" @click="resetGame">Restart</button>
      <button class="btn btn-sm btn-danger" @click="$router.push('/')">Exit</button>
    </div>

    <div v-if="showWin" class="modal-overlay">
      <div class="modal">
        <h2>🧠 Complete!</h2>
        <div class="win-stats">
          <p>Time: {{ formatTime(elapsed) }}</p>
          <p>Moves: {{ moves }}</p>
          <p>Score: {{ finalScore }}</p>
        </div>
        <form @submit.prevent="submitScore" class="submit-form">
          <input v-model="playerName" type="text" placeholder="Your name" required />
          <button type="submit" class="btn btn-success">Submit Score</button>
        </form>
        <button class="btn btn-secondary mt-2" @click="resetGame">Play Again</button>
        <button class="btn btn-secondary mt-2" @click="$router.push('/')">Hub</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useAuthStore } from '../stores/authStore'
import { scoreAPI } from '../services/api'
import audio from '../services/audioService'

const gameStore = useGameStore()
const authStore = useAuthStore()

const difficulty = ref('medium')
const started = ref(false)
const cards = ref([])
const moves = ref(0)
const combo = ref(0)
const elapsed = ref(0)
const showWin = ref(false)
const playerName = ref(authStore.user?.username || 'Player')
const finalScore = ref(0)

const emojis = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🐤','🦆','🦅','🦉','🦇','🐺']

const config = { easy: { cols: 4, rows: 4 }, medium: { cols: 5, rows: 4 }, hard: { cols: 6, rows: 4 } }
const cols = ref(5)
const rows = ref(4)
let timer = null
let startTime = 0
let flippedIndices = []

function setDifficulty(d) {
  difficulty.value = d
}

function startGame() {
  const c = config[difficulty.value]
  cols.value = c.cols
  rows.value = c.rows
  const pairCount = (c.cols * c.rows) / 2
  const selected = emojis.slice(0, pairCount)
  const deck = [...selected, ...selected]
    .map((emoji, id) => ({ id, emoji, flipped: false, matched: false }))
    .sort(() => Math.random() - 0.5)

  cards.value = deck
  moves.value = 0
  combo.value = 0
  elapsed.value = 0
  showWin.value = false
  started.value = true
  startTime = Date.now()
  flippedIndices = []
  timer = setInterval(() => { elapsed.value = Date.now() - startTime }, 100)
  gameStore.startSession('memory', difficulty.value)
  audio.playSuccessSound()
}

function flipCard(i) {
  const card = cards.value[i]
  if (card.flipped || card.matched || flippedIndices.length >= 2) return

  card.flipped = true
  flippedIndices.push(i)
  audio.playMoveSound()

  if (flippedIndices.length === 2) {
    moves.value++
    const [a, b] = flippedIndices
    if (cards.value[a].emoji === cards.value[b].emoji) {
      cards.value[a].matched = true
      cards.value[b].matched = true
      combo.value++
      flippedIndices = []
      audio.playSuccessSound()
      if (cards.value.every(c => c.matched)) finishGame()
    } else {
      combo.value = 0
      setTimeout(() => {
        cards.value[a].flipped = false
        cards.value[b].flipped = false
        flippedIndices = []
      }, 700)
    }
  }
}

function finishGame() {
  clearInterval(timer)
  const timeSec = Math.floor(elapsed.value / 1000)
  const base = 2000
  finalScore.value = Math.max(10, base - timeSec * 5 - moves.value * 10 + combo.value * 50)
  gameStore.setScore(finalScore.value)
  gameStore.endSession()
  showWin.value = true
}

function resetGame() {
  clearInterval(timer)
  started.value = false
  showWin.value = false
}

function formatTime(ms) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${sec < 10 ? '0' : ''}${sec}`
}

async function submitScore() {
  try {
    await scoreAPI.submitScore({
      playerName: playerName.value,
      score: finalScore.value,
      gameType: 'memory',
      timeSeconds: Math.floor(elapsed.value / 1000),
      difficulty: difficulty.value
    })
    audio.playSuccessSound()
    resetGame()
  } catch (err) {
    console.error(err)
    alert('Failed to submit score.')
  }
}

onMounted(() => {
  audio.init()
})
</script>

<style scoped>
.memory-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  flex: 1;
}

.memory-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.stat-box {
  text-align: center;
  background: rgba(0,0,0,0.35);
  padding: 10px 20px;
  border-radius: 10px;
  color: white;
  min-width: 80px;
}

.stat-label {
  display: block;
  font-size: 0.7rem;
  text-transform: uppercase;
  opacity: 0.75;
}

.stat-value {
  display: block;
  font-size: 1.4rem;
  font-weight: 800;
}

.difficulty-select {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
  margin-bottom: 20px;
}

.difficulty-select .btn {
  padding: 10px 18px;
  border-radius: 8px;
  background: rgba(255,255,255,0.15);
  color: white;
  font-weight: 600;
}

.difficulty-select .btn.active {
  background: var(--primary-color);
}

.card-grid {
  display: grid;
  gap: 10px;
  margin-bottom: 20px;
}

.grid-4x4 { grid-template-columns: repeat(4, 1fr); }
.grid-5x4 { grid-template-columns: repeat(5, 1fr); }
.grid-6x4 { grid-template-columns: repeat(6, 1fr); }

.card-item {
  width: 72px;
  height: 72px;
  perspective: 600px;
  cursor: pointer;
}

.card-inner {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.45s ease;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.15);
}

.card-item.flipped .card-inner,
.card-item.matched .card-inner {
  transform: rotateY(180deg);
}

.card-front, .card-back {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  font-weight: 700;
}

.card-front {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
}

.card-back {
  background: white;
  transform: rotateY(180deg);
  font-size: 2rem;
}

.card-item.matched .card-back {
  background: #d1fae5;
  box-shadow: 0 0 0 2px #10b981;
}

.controls-bar {
  display: flex;
  gap: 12px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  padding: 32px;
  border-radius: 16px;
  max-width: 380px;
  width: 90%;
  text-align: center;
  animation: slideIn 0.3s ease;
}

.win-stats {
  background: #f0fdf4;
  padding: 16px;
  border-radius: 8px;
  margin: 16px 0;
  border: 1px solid #10b981;
}

.submit-form input {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  margin-bottom: 12px;
  font-size: 1rem;
}

.mt-2 { margin-top: 10px; }

@media (max-width: 600px) {
  .card-item { width: 58px; height: 58px; }
  .card-grid { gap: 6px; }
}
</style>
