<template>
  <div class="shooter-view">
    <div class="hud">
      <div class="hud-panel">
        <span class="hud-label">Score</span>
        <span class="hud-value">{{ score }}</span>
      </div>
      <div class="hud-panel">
        <span class="hud-label">Wave</span>
        <span class="hud-value">{{ wave }}</span>
      </div>
      <div class="hud-panel">
        <span class="hud-label">Lives</span>
        <span class="hud-value">{{ lives }}</span>
      </div>
    </div>

    <canvas ref="canvas" class="game-canvas" tabindex="0"
      @keydown="handleKeyDown" @keyup="handleKeyUp" />

    <div class="controls-bar">
      <button class="btn btn-sm btn-primary" @click="resetGame">Restart</button>
      <button class="btn btn-sm btn-secondary" @click="toggleMute">
        {{ audio.isMuted ? '🔇' : '🔊' }}
      </button>
      <button class="btn btn-sm btn-danger" @click="$router.push('/')">Exit</button>
    </div>

    <div v-if="showWin" class="modal-overlay">
      <div class="modal">
        <h2>🚀 Game Over</h2>
        <div class="win-stats">
          <p>Score: {{ score }}</p>
          <p>Wave: {{ wave }}</p>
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
import { ref, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useAuthStore } from '../stores/authStore'
import { scoreAPI } from '../services/api'
import audio from '../services/audioService'

const canvas = ref(null)
const gameStore = useGameStore()
const authStore = useAuthStore()

const score = ref(0)
const wave = ref(1)
const lives = ref(3)
const showWin = ref(false)
const playerName = ref(authStore.user?.username || 'Pilot')

let ctx, animId, lastTime = 0
const keys = {}

let ship = { x: 0, y: 0, vx: 0, vy: 0, angle: -Math.PI / 2, cooldown: 0 }
let bullets = []
let enemies = []
let particles = []
let stars = []
let gameOver = false
let spawnTimer = 0

function initGame() {
  const c = canvas.value
  c.focus()
  ctx = c.getContext('2d')
  const dpr = window.devicePixelRatio || 1
  const rect = c.getBoundingClientRect()
  c.width = rect.width * dpr
  c.height = rect.height * dpr
  ctx.scale(dpr, dpr)

  ship.x = rect.width / 2
  ship.y = rect.height - 60
  ship.vx = 0
  ship.vy = 0
  ship.cooldown = 0
  bullets = []
  enemies = []
  particles = []
  score.value = 0
  wave.value = 1
  lives.value = 3
  gameOver = false
  spawnTimer = 0
  showWin.value = false

  // Stars background
  stars = []
  for (let i = 0; i < 60; i++) {
    stars.push({
      x: Math.random() * rect.width,
      y: Math.random() * rect.height,
      speed: 0.2 + Math.random() * 1.5,
      size: 0.5 + Math.random() * 2
    })
  }

  gameStore.startSession('shooter')
  animId = requestAnimationFrame(loop)
}

function loop(now) {
  if (!ctx || gameOver) return
  const dt = Math.min((now - lastTime) / 16.67, 3)
  lastTime = now

  update(dt)
  draw()
  animId = requestAnimationFrame(loop)
}

function update(dt) {
  const w = canvas.value.width / (window.devicePixelRatio || 1)
  const h = canvas.value.height / (window.devicePixelRatio || 1)

  // Ship movement
  const accel = 0.4 * dt
  if (keys['ArrowLeft'] || keys['a']) ship.vx -= accel
  if (keys['ArrowRight'] || keys['d']) ship.vx += accel
  if (keys['ArrowUp'] || keys['w']) ship.vy -= accel
  if (keys['ArrowDown'] || keys['s']) ship.vy += accel

  ship.vx *= 0.92
  ship.vy *= 0.92
  ship.x += ship.vx * dt * 4
  ship.y += ship.vy * dt * 4

  ship.x = Math.max(16, Math.min(w - 16, ship.x))
  ship.y = Math.max(16, Math.min(h - 16, ship.y))

  // Shooting
  if ((keys[' '] || keys['Enter']) && ship.cooldown <= 0) {
    bullets.push({ x: ship.x, y: ship.y - 12, vy: -9 })
    ship.cooldown = 12
    audio.playMoveSound()
  }
  if (ship.cooldown > 0) ship.cooldown -= dt

  // Bullets
  bullets = bullets.filter(b => {
    b.y += b.vy * dt
    return b.y > -20
  })

  // Spawn enemies
  spawnTimer -= dt
  if (spawnTimer <= 0) {
    const count = 2 + wave.value
    for (let i = 0; i < count; i++) {
      enemies.push({
        x: 30 + Math.random() * (w - 60),
        y: -30 - Math.random() * 100,
        vy: 1.2 + wave.value * 0.25 + Math.random(),
        hp: 1 + Math.floor(wave.value / 3),
        size: 14 + Math.random() * 8
      })
    }
    spawnTimer = 120 - Math.min(wave.value * 8, 80)
  }

  // Enemies
  for (let e of enemies) {
    e.y += e.vy * dt
    // Player collision
    if (Math.hypot(e.x - ship.x, e.y - ship.y) < e.size + 14) {
      lives.value--
      e.hp = 0
      explode(e.x, e.y, '#e74c3c')
      audio.playErrorSound()
      if (lives.value <= 0) endGame()
    }
    if (e.y > h + 30) e.hp = 0
  }

  // Bullet vs enemy
  bullets.forEach(b => {
    for (let e of enemies) {
      if (e.hp > 0 && Math.hypot(b.x - e.x, b.y - e.y) < e.size + 6) {
        e.hp--
        b.y = -999 // mark for removal
        if (e.hp <= 0) {
          score.value += 10 + wave.value * 5
          explode(e.x, e.y, '#f39c12')
        }
        break
      }
    }
  })

  enemies = enemies.filter(e => e.hp > 0)
  bullets = bullets.filter(b => b.y > -20)

  // Wave progression
  if (enemies.length === 0 && spawnTimer > 20) {
    wave.value++
    spawnTimer = 60
  }

  // Particles
  particles = particles.filter(p => {
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.life -= dt
    return p.life > 0
  })

  // Stars
  stars.forEach(s => {
    s.y += s.speed * dt
    if (s.y > h) s.y = 0
  })
}

function explode(x, y, color) {
  for (let i = 0; i < 10; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      life: 20 + Math.random() * 20,
      color
    })
  }
}

function draw() {
  const w = canvas.value.width / (window.devicePixelRatio || 1)
  const h = canvas.value.height / (window.devicePixelRatio || 1)
  ctx.fillStyle = '#0b1021'
  ctx.fillRect(0, 0, w, h)

  // Stars
  stars.forEach(s => {
    ctx.fillStyle = `rgba(255,255,255,${0.4 + Math.random()*0.4})`
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.size, 0, Math.PI*2)
    ctx.fill()
  })

  // Ship
  ctx.save()
  ctx.translate(ship.x, ship.y)
  ctx.rotate(ship.vx * 0.05)
  ctx.fillStyle = '#00d2ff'
  ctx.beginPath()
  ctx.moveTo(0, -18)
  ctx.lineTo(-10, 14)
  ctx.lineTo(0, 8)
  ctx.lineTo(10, 14)
  ctx.closePath()
  ctx.fill()
  // Engine flame
  ctx.fillStyle = '#ff9f43'
  ctx.beginPath()
  ctx.moveTo(-4, 12)
  ctx.lineTo(0, 22 + Math.random()*8)
  ctx.lineTo(4, 12)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // Bullets
  ctx.fillStyle = '#ff6b6b'
  bullets.forEach(b => {
    ctx.beginPath()
    ctx.arc(b.x, b.y, 3, 0, Math.PI*2)
    ctx.fill()
  })

  // Enemies
  enemies.forEach(e => {
    ctx.fillStyle = '#e056fd'
    ctx.beginPath()
    ctx.arc(e.x, e.y, e.size, 0, Math.PI*2)
    ctx.fill()
    ctx.strokeStyle = '#a29bfe'
    ctx.lineWidth = 2
    ctx.stroke()
  })

  // Particles
  particles.forEach(p => {
    ctx.globalAlpha = Math.min(1, p.life / 20)
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, 2.5, 0, Math.PI*2)
    ctx.fill()
  })
  ctx.globalAlpha = 1
}

function handleKeyDown(e) {
  keys[e.key] = true
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Enter'].includes(e.key)) e.preventDefault()
}
function handleKeyUp(e) {
  keys[e.key] = false
}

function endGame() {
  gameOver = true
  gameStore.setScore(score.value)
  gameStore.endSession()
  showWin.value = true
}

function resetGame() {
  cancelAnimationFrame(animId)
  showWin.value = false
  initGame()
}

function toggleMute() {
  audio.toggleMute()
}

async function submitScore() {
  try {
    await scoreAPI.submitScore({
      playerName: playerName.value,
      score: score.value,
      gameType: 'shooter',
      difficulty: gameStore.difficulty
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
  initGame()
})
onUnmounted(() => {
  cancelAnimationFrame(animId)
  gameStore.resetSession()
})
</script>

<style scoped>
.shooter-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  flex: 1;
}

.hud {
  display: flex;
  gap: 24px;
  margin-bottom: 12px;
}

.hud-panel {
  text-align: center;
  background: rgba(0,0,0,0.5);
  padding: 10px 22px;
  border-radius: 10px;
  color: white;
  min-width: 90px;
}

.hud-label {
  display: block;
  font-size: 0.7rem;
  text-transform: uppercase;
  opacity: 0.7;
  letter-spacing: 1px;
}

.hud-value {
  display: block;
  font-size: 1.6rem;
  font-weight: 800;
  font-family: 'Courier New', monospace;
}

.game-canvas {
  width: 700px;
  height: 500px;
  max-width: 95vw;
  max-height: 60vh;
  background: #0b1021;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  outline: none;
}

.controls-bar {
  display: flex;
  gap: 12px;
  margin-top: 14px;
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
}
</style>
