<template>
  <div class="racing-view">
    <div class="hud">
      <div class="hud-left">
        <span class="hud-label">Time</span>
        <span class="hud-value">{{ formatTime(elapsed) }}</span>
      </div>
      <div class="hud-center">
        <span class="hud-label">Lap</span>
        <span class="hud-value">{{ lap }}/3</span>
      </div>
      <div class="hud-right">
        <span class="hud-label">Best</span>
        <span class="hud-value">{{ formatTime(bestLap) }}</span>
      </div>
    </div>

    <canvas ref="canvas" class="game-canvas" tabindex="0"
      @keydown="handleKeyDown" @keyup="handleKeyUp" />

    <div class="controls-bar">
      <button class="btn btn-sm btn-primary" @click="resetRace">Restart</button>
      <button class="btn btn-sm btn-secondary" @click="toggleMute">
        {{ audio.isMuted ? '🔇' : '🔊' }}
      </button>
      <button class="btn btn-sm btn-danger" @click="$router.push('/')">Exit</button>
    </div>

    <div v-if="showWin" class="modal-overlay">
      <div class="modal">
        <h2>🏁 Race Complete!</h2>
        <div class="win-stats">
          <p>Total Time: {{ formatTime(elapsed) }}</p>
          <p>Best Lap: {{ formatTime(bestLap) }}</p>
          <p>Score: {{ finalScore }}</p>
        </div>
        <form @submit.prevent="submitScore" class="submit-form">
          <input v-model="playerName" type="text" placeholder="Your name" required />
          <button type="submit" class="btn btn-success">Submit Score</button>
        </form>
        <button class="btn btn-secondary mt-2" @click="resetRace">Race Again</button>
        <button class="btn btn-secondary mt-2" @click="$router.push('/')">Hub</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useAuthStore } from '../stores/authStore'
import { scoreAPI } from '../services/api'
import audio from '../services/audioService'

const canvas = ref(null)
const gameStore = useGameStore()
const authStore = useAuthStore()

const elapsed = ref(0)
const lap = ref(1)
const bestLap = ref(999999)
const showWin = ref(false)
const playerName = ref(authStore.user?.username || 'Racer')
const finalScore = ref(0)

let ctx, animId, lastTime = 0
let keys = {}

// Track and car state
const TRACK_WIDTH = 120
const WALL_COLOR = '#2d3436'
const ROAD_COLOR = '#636e72'

// Simple oval track with inner/outer walls
function buildTrack(w, h) {
  const cx = w / 2, cy = h / 2
  const rx = Math.min(w, h) * 0.38
  const ry = Math.min(w, h) * 0.32
  return { cx, cy, rx, ry, checkpoints: [
    { x: cx + rx, y: cy, r: 30 },
    { x: cx - rx, y: cy, r: 30 },
  ]}
}

let car = { x: 0, y: 0, angle: 0, speed: 0, maxSpeed: 6, accel: 0.15, friction: 0.96, turnSpeed: 0.06 }
let track = null
let startTime = 0, lapStart = 0, lapTimes = [], checkpointIdx = 0

function initGame() {
  const c = canvas.value
  c.focus()
  ctx = c.getContext('2d')
  const dpr = window.devicePixelRatio || 1
  const rect = c.getBoundingClientRect()
  c.width = rect.width * dpr
  c.height = rect.height * dpr
  ctx.scale(dpr, dpr)

  track = buildTrack(rect.width, rect.height)
  car.x = track.cx + track.rx * 0.65
  car.y = track.cy
  car.angle = Math.PI / 2
  car.speed = 0
  checkpointIdx = 0
  lap.value = 1
  lapTimes = []
  bestLap.value = 999999
  elapsed.value = 0
  showWin.value = false
  startTime = performance.now()
  lapStart = startTime
  lastTime = startTime
  gameStore.startSession('racing')
  loop(startTime)
}

function loop(now) {
  if (!ctx) return
  const dt = Math.min((now - lastTime) / 16.67, 3)
  lastTime = now
  elapsed.value = now - startTime

  updateCar(dt)
  draw()

  if (lap.value <= 3) {
    animId = requestAnimationFrame(loop)
  } else {
    finishRace()
  }
}

function updateCar(dt) {
  // Acceleration
  if (keys['ArrowUp'] || keys['w']) car.speed += car.accel * dt
  if (keys['ArrowDown'] || keys['s']) car.speed -= car.accel * dt

  // Friction
  car.speed *= car.friction

  // Steering (more effective at higher speeds for drift feel)
  const steer = (keys['ArrowLeft'] || keys['a'] ? -1 : 0) + (keys['ArrowRight'] || keys['d'] ? 1 : 0)
  if (Math.abs(car.speed) > 0.1) {
    car.angle += steer * car.turnSpeed * Math.min(Math.abs(car.speed) / 2, 1) * dt
  }

  // Position
  car.x += Math.cos(car.angle) * car.speed * dt
  car.y += Math.sin(car.angle) * car.speed * dt

  // Wall collision (ellipse track bounds)
  const dx = car.x - track.cx
  const dy = car.y - track.cy
  const dist = Math.sqrt(dx*dx + dy*dy)
  const angle = Math.atan2(dy, dx)
  const outerR = track.rx + TRACK_WIDTH/2
  const innerR = Math.max(track.rx - TRACK_WIDTH/2, 40)

  // Simple elliptical boundary check
  const boundary = Math.sqrt((dx*dx)/(outerR*outerR) + (dy*dy)/(outerR*outerR*0.7))
  if (boundary > 1 || boundary < 0.55) {
    // Bounce off wall
    car.speed *= -0.5
    car.x -= Math.cos(car.angle) * 4
    car.y -= Math.sin(car.angle) * 4
  }

  // Checkpoints
  const cp = track.checkpoints[checkpointIdx]
  const cpDist = Math.hypot(car.x - cp.x, car.y - cp.y)
  if (cpDist < cp.r) {
    checkpointIdx = (checkpointIdx + 1) % track.checkpoints.length
    if (checkpointIdx === 0) {
      const lapTime = performance.now() - lapStart
      lapTimes.push(lapTime)
      if (lapTime < bestLap.value) bestLap.value = lapTime
      lapStart = performance.now()
      lap.value++
      audio.playSuccessSound()
    }
  }
}

function draw() {
  const w = canvas.value.width / (window.devicePixelRatio||1)
  const h = canvas.value.height / (window.devicePixelRatio||1)
  ctx.clearRect(0, 0, w, h)

  // Grass
  ctx.fillStyle = '#27ae60'
  ctx.fillRect(0, 0, w, h)

  // Track
  ctx.beginPath()
  ctx.ellipse(track.cx, track.cy, track.rx + TRACK_WIDTH/2, (track.rx + TRACK_WIDTH/2)*0.7, 0, 0, Math.PI*2)
  ctx.fillStyle = ROAD_COLOR
  ctx.fill()

  // Inner grass
  ctx.beginPath()
  ctx.ellipse(track.cx, track.cy, track.rx - TRACK_WIDTH/2, (track.rx - TRACK_WIDTH/2)*0.7, 0, 0, Math.PI*2)
  ctx.fillStyle = '#2ecc71'
  ctx.fill()

  // Start line
  ctx.fillStyle = '#ecf0f1'
  ctx.fillRect(track.cx + track.rx * 0.65 - 10, track.cy - 12, 4, 24)

  // Checkpoints (visual)
  track.checkpoints.forEach((cp, i) => {
    ctx.beginPath()
    ctx.arc(cp.x, cp.y, 8, 0, Math.PI*2)
    ctx.fillStyle = i === checkpointIdx ? '#f1c40f' : '#95a5a6'
    ctx.fill()
  })

  // Car
  ctx.save()
  ctx.translate(car.x, car.y)
  ctx.rotate(car.angle)
  // Body
  ctx.fillStyle = '#e74c3c'
  ctx.fillRect(-10, -6, 20, 12)
  // Roof
  ctx.fillStyle = '#c0392b'
  ctx.fillRect(-4, -4, 8, 8)
  // Headlights
  ctx.fillStyle = '#f1c40f'
  ctx.fillRect(8, -5, 3, 3)
  ctx.fillRect(8, 2, 3, 3)
  ctx.restore()

  // Drift skid marks (simple)
  if (Math.abs(car.speed) > 4) {
    ctx.fillStyle = 'rgba(44,62,80,0.3)'
    ctx.beginPath()
    ctx.arc(car.x - Math.cos(car.angle)*10, car.y - Math.sin(car.angle)*10, 3, 0, Math.PI*2)
    ctx.fill()
  }
}

function handleKeyDown(e) {
  keys[e.key] = true
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault()
}
function handleKeyUp(e) {
  keys[e.key] = false
}

function finishRace() {
  cancelAnimationFrame(animId)
  const total = elapsed.value
  finalScore.value = Math.max(100, Math.round(50000 / (total / 1000)))
  gameStore.setScore(finalScore.value)
  gameStore.endSession()
  showWin.value = true
}

function resetRace() {
  cancelAnimationFrame(animId)
  showWin.value = false
  initGame()
}

function toggleMute() {
  audio.toggleMute()
}

function formatTime(ms) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const sec = s % 60
  const cs = Math.floor((ms % 1000) / 10)
  return `${m}:${sec < 10 ? '0' : ''}${sec}.${cs < 10 ? '0' : ''}${cs}`
}

async function submitScore() {
  try {
    await scoreAPI.submitScore({
      playerName: playerName.value,
      score: finalScore.value,
      gameType: 'racing',
      timeSeconds: Math.floor(elapsed.value / 1000),
      difficulty: gameStore.difficulty
    })
    audio.playSuccessSound()
    resetRace()
  } catch (err) {
    console.error(err)
    alert('Failed to submit score.')
  }
}

onMounted(() => {
  audio.init()
  initGame()
})
onUnmounted(() => {
  cancelAnimationFrame(animId)
  gameStore.resetSession()
})
</script>

<style scoped>
.racing-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  flex: 1;
}

.hud {
  display: flex;
  gap: 32px;
  margin-bottom: 12px;
  color: white;
}

.hud-left, .hud-center, .hud-right {
  text-align: center;
  background: rgba(0,0,0,0.4);
  padding: 10px 20px;
  border-radius: 10px;
  min-width: 90px;
}

.hud-label {
  display: block;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  opacity: 0.8;
}

.hud-value {
  display: block;
  font-size: 1.5rem;
  font-weight: 800;
  font-family: 'Courier New', monospace;
}

.game-canvas {
  width: 800px;
  height: 500px;
  max-width: 95vw;
  max-height: 60vh;
  background: #000;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  outline: none;
}

.controls-bar {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  flex-wrap: wrap;
  justify-content: center;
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
  .game-canvas { height: 320px; }
  .hud { gap: 12px; }
  .hud-left, .hud-center, .hud-right { padding: 8px 12px; min-width: 70px; }
}
</style>
