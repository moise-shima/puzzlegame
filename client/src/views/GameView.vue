<template>
  <div class="game-view">
    <div class="game-container card">
      <!-- Header -->
      <div class="game-header">
        <h2>Puzzle Game - {{ difficultyName }}</h2>
        <button @click="goBack" class="btn btn-sm btn-secondary">
          ← Back
        </button>
      </div>

      <!-- Stats Bar -->
      <div class="stats-bar">
        <div class="stat">
          <span class="stat-label">Time</span>
          <span class="stat-value">{{ formatTime(elapsedTime) }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Moves</span>
          <span class="stat-value">{{ gameStore.moveCount }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Est. Score</span>
          <span class="stat-value">{{ estimatedScore }}</span>
        </div>
      </div>

      <!-- Puzzle Grid -->
      <div class="puzzle-container">
        <div :class="['puzzle-grid', `grid-${gridSize}x${gridSize}`]">
          <div
            v-for="(tile, index) in flatTiles"
            :key="`tile-${index}`"
            :class="['tile', { empty: tile === 0 }]"
            @click="selectTile(index)"
          >
            <span v-if="tile !== 0" class="tile-number">{{ tile }}</span>
          </div>
        </div>
      </div>

      <!-- Controls -->
      <div class="controls">
        <button @click="undoMove" :disabled="!canUndo" class="btn btn-sm btn-primary">
          ↶ Undo
        </button>
        <button @click="resetGame" class="btn btn-sm btn-warning">
          🔄 Reset
        </button>
        <button 
          @click="toggleMute" 
          :class="{ muted: audioService.isMuted }"
          class="btn btn-sm btn-secondary"
        >
          {{ audioService.isMuted ? '🔇' : '🔊' }}
        </button>
      </div>

      <!-- Win Modal -->
      <div v-if="showWinModal" class="modal-overlay" @click.self="goBack">
        <div class="modal">
          <h2 class="text-center mb-3">🎉 You Won! 🎉</h2>
          <div class="win-stats">
            <p><strong>Time:</strong> {{ formatTime(elapsedTime) }}</p>
            <p><strong>Moves:</strong> {{ gameStore.moveCount }}</p>
            <p><strong>Score:</strong> {{ finalScore }}</p>
          </div>
          
          <form @submit.prevent="submitScore" class="submit-form">
            <input
              v-model="playerName"
              type="text"
              placeholder="Enter your name"
              required
              class="mb-3"
              style="width: 100%;"
            />
            <button type="submit" class="btn btn-success" style="width: 100%;">
              Submit Score
            </button>
          </form>

          <button @click="goBack" class="btn btn-secondary mt-2" style="width: 100%;">
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '../stores/gameStore'
import PuzzleService from '../services/puzzleService'
import audioService from '../services/audioService'
import { scoreAPI } from '../services/api'

const gameStore = useGameStore()

const puzzle = ref(null)
const flatTiles = ref([])
const elapsedTime = ref(0)
const timerInterval = ref(null)
const showWinModal = ref(false)
const playerName = ref('')
const finalScore = ref(0)
const canUndo = ref(false)

const gridSize = computed(() => {
  const difficultyMap = { easy: 3, medium: 4, hard: 5 }
  return difficultyMap[gameStore.difficulty] || 3
})

const difficultyName = computed(() => {
  const difficultyMap = { easy: 'Easy (3x3)', medium: 'Medium (4x4)', hard: 'Hard (5x5)' }
  return difficultyMap[gameStore.difficulty] || 'Easy'
})

const estimatedScore = computed(() => {
  const timeInSeconds = Math.floor(elapsedTime.value / 1000)
  return Math.max(10, 1000 - (timeInSeconds * 2) - gameStore.moveCount)
})

const formatTime = (ms) => {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${minutes}:${secs < 10 ? '0' : ''}${secs}`
}

const initializeGame = () => {
  puzzle.value = new PuzzleService(gridSize.value)
  flatTiles.value = puzzle.value.initializePuzzle().flat()
  gameStore.startGame()
  elapsedTime.value = 0
  
  startTimer()
}

const startTimer = () => {
  if (timerInterval.value) clearInterval(timerInterval.value)
  
  const startTime = Date.now()
  timerInterval.value = setInterval(() => {
    elapsedTime.value = Date.now() - startTime
  }, 100)
}

const selectTile = (index) => {
  if (!puzzle.value || showWinModal.value) return

  const validMoves = puzzle.value.getValidMoves()
  if (validMoves.includes(index)) {
    puzzle.value.moveTile(index)
    flatTiles.value = puzzle.value.tiles
    gameStore.incrementMoves()
    audioService.playMoveSound()
    canUndo.value = puzzle.value.moveHistory.length > 0

    checkWin()
  }
}

const checkWin = () => {
  if (puzzle.value.isSolved()) {
    clearInterval(timerInterval.value)
    finalScore.value = gameStore.calculateScore(elapsedTime.value)
    audioService.playSuccessSound()
    showWinModal.value = true
  }
}

const undoMove = () => {
  if (puzzle.value && puzzle.value.moveHistory.length > 0) {
    puzzle.value.undo()
    flatTiles.value = puzzle.value.tiles
    canUndo.value = puzzle.value.moveHistory.length > 0
    audioService.playMoveSound()
  }
}

const resetGame = () => {
  if (confirm('Are you sure you want to reset the game?')) {
    gameStore.resetGame()
    initializeGame()
  }
}

const toggleMute = () => {
  audioService.toggleMute()
}

const submitScore = async () => {
  try {
    const scoreData = {
      playerName: playerName.value,
      score: finalScore.value,
      time: elapsedTime.value,
      moves: gameStore.moveCount,
      difficulty: gameStore.difficulty,
      gridSize: gridSize.value,
      userId: gameStore.currentUser?.id || null
    }

    await scoreAPI.submitScore(scoreData)
    audioService.playSuccessSound()
    goBack()
  } catch (error) {
    console.error('Error submitting score:', error)
    alert('Failed to submit score. Please try again.')
  }
}

const goBack = () => {
  clearInterval(timerInterval.value)
  gameStore.resetGame()
  gameStore.setView('menu')
}

onMounted(() => {
  audioService.init()
  initializeGame()
})

onUnmounted(() => {
  clearInterval(timerInterval.value)
})
</script>

<style scoped>
.game-view {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  animation: fadeIn 0.5s ease;
}

.game-container {
  max-width: 700px;
  width: 100%;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 2px solid var(--border-color);
}

.game-header h2 {
  margin: 0;
  flex-grow: 1;
}

.stats-bar {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.stat {
  background-color: #f5f5f5;
  padding: 16px;
  border-radius: 8px;
  text-align: center;
  border: 1px solid var(--border-color);
}

.stat-label {
  display: block;
  font-size: 0.875rem;
  color: var(--text-light);
  margin-bottom: 8px;
  font-weight: 600;
}

.stat-value {
  display: block;
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--primary-color);
}

.puzzle-container {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.puzzle-grid {
  display: grid;
  gap: 8px;
  background-color: #f5f5f5;
  padding: 16px;
  border-radius: 12px;
  box-shadow: inset 0 4px 6px rgba(0, 0, 0, 0.07);
}

.grid-3x3 {
  grid-template-columns: repeat(3, 1fr);
}

.grid-4x4 {
  grid-template-columns: repeat(4, 1fr);
}

.grid-5x5 {
  grid-template-columns: repeat(5, 1fr);
}

.tile {
  aspect-ratio: 1;
  background-color: var(--primary-color);
  color: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-weight: 700;
  font-size: 1.5rem;
  transition: all 0.2s ease;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  user-select: none;
}

.tile:hover:not(.empty) {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.tile:active:not(.empty) {
  transform: translateY(0);
}

.tile.empty {
  background-color: transparent;
  box-shadow: none;
  cursor: default;
}

.tile-number {
  display: block;
}

.controls {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.controls button {
  flex: 1;
  min-width: 100px;
}

.btn.muted {
  opacity: 0.6;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

.modal {
  background-color: white;
  padding: 32px;
  border-radius: 16px;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
  animation: slideIn 0.3s ease;
}

.modal h2 {
  margin-bottom: 20px;
}

.win-stats {
  background-color: #f0fdf4;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  border: 1px solid var(--success-color);
}

.win-stats p {
  margin: 8px 0;
  font-size: 1.125rem;
}

.submit-form input {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 12px;
  font-size: 1rem;
}

@media (max-width: 600px) {
  .game-container {
    padding: 16px;
  }

  .puzzle-grid {
    padding: 12px;
    gap: 6px;
  }

  .tile {
    font-size: 1.25rem;
  }

  .stats-bar {
    gap: 8px;
  }

  .stat {
    padding: 12px;
  }

  .stat-value {
    font-size: 1.5rem;
  }

  .controls button {
    min-width: 80px;
    font-size: 0.875rem;
  }

  .modal {
    padding: 24px;
  }
}
</style>
