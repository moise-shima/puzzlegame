import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useGameStore = defineStore('game', () => {
  // State
  const currentView = ref('menu') // 'menu', 'game', 'leaderboard'
  const difficulty = ref(null) // 'easy' (3x3), 'medium' (4x4), 'hard' (5x5)
  const isAuthenticated = ref(false)
  const currentUser = ref(null)
  
  // Game session data
  const gameStartTime = ref(null)
  const moveCount = ref(0)
  const gameInProgress = ref(false)
  const puzzle = ref(null)
  const score = ref(0)

  // Functions
  const setView = (view) => {
    currentView.value = view
  }

  const setDifficulty = (level) => {
    difficulty.value = level
  }

  const setAuthenticated = (user) => {
    isAuthenticated.value = true
    currentUser.value = user
  }

  const logout = () => {
    isAuthenticated.value = false
    currentUser.value = null
  }

  const startGame = () => {
    gameInProgress.value = true
    gameStartTime.value = Date.now()
    moveCount.value = 0
  }

  const incrementMoves = () => {
    moveCount.value++
  }

  const calculateScore = (timeElapsed) => {
    // Weighted formula: 1000 - (time_seconds * 2) - (moves * 1)
    // Minimum score: 10
    const timeInSeconds = Math.floor(timeElapsed / 1000)
    const calculatedScore = Math.max(10, 1000 - (timeInSeconds * 2) - moveCount.value)
    score.value = calculatedScore
    return calculatedScore
  }

  const resetGame = () => {
    gameInProgress.value = false
    gameStartTime.value = null
    moveCount.value = 0
    puzzle.value = null
    score.value = 0
  }

  return {
    currentView,
    difficulty,
    isAuthenticated,
    currentUser,
    gameStartTime,
    moveCount,
    gameInProgress,
    puzzle,
    score,
    setView,
    setDifficulty,
    setAuthenticated,
    logout,
    startGame,
    incrementMoves,
    calculateScore,
    resetGame
  }
})
