<template>
  <div class="leaderboard-view card">
    <div class="leaderboard-header">
      <h2>🏆 Leaderboard</h2>
      <button @click="goBack" class="btn btn-sm btn-secondary">
        ← Back
      </button>
    </div>

    <!-- Difficulty Filter -->
    <div class="filter-section mb-4">
      <h3 class="mb-2">Filter by Difficulty</h3>
      <div class="filter-buttons">
        <button
          v-for="difficulty in difficulties"
          :key="difficulty.value"
          @click="selectedFilter = difficulty.value"
          :class="{ active: selectedFilter === difficulty.value }"
          class="filter-btn"
        >
          {{ difficulty.name }}
        </button>
        <button
          @click="selectedFilter = null"
          :class="{ active: selectedFilter === null }"
          class="filter-btn"
        >
          All
        </button>
      </div>
    </div>

    <!-- Leaderboard Table -->
    <div class="leaderboard-container">
      <div v-if="loading" class="loading">Loading leaderboard...</div>
      
      <table v-else-if="filteredScores.length > 0" class="leaderboard-table">
        <thead>
          <tr>
            <th class="rank">Rank</th>
            <th class="player">Player</th>
            <th class="difficulty">Difficulty</th>
            <th class="score">Score</th>
            <th class="time">Time</th>
            <th class="moves">Moves</th>
            <th class="date">Date</th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="(score, index) in filteredScores"
            :key="score._id"
            :class="{ 'current-user': isCurrentUserScore(score) }"
            class="score-row"
          >
            <td class="rank">
              <span v-if="index < 3" class="medal">
                {{ index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉' }}
              </span>
              <span v-else>#{{ index + 1 }}</span>
            </td>
            <td class="player">{{ score.playerName }}</td>
            <td class="difficulty">
              <span class="difficulty-badge" :class="score.difficulty">
                {{ score.difficulty }}
              </span>
            </td>
            <td class="score">{{ score.score }}</td>
            <td class="time">{{ formatTime(score.time) }}</td>
            <td class="moves">{{ score.moves }}</td>
            <td class="date">{{ formatDate(score.createdAt) }}</td>
          </tr>
        </tbody>
      </table>

      <div v-else class="empty-state">
        <p>No scores found for this filter.</p>
      </div>
    </div>

    <!-- Refresh Button -->
    <div class="text-center mt-4">
      <button @click="refreshScores" class="btn btn-primary">
        🔄 Refresh
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { scoreAPI } from '../services/api'

const gameStore = useGameStore()

const difficulties = [
  { name: 'Easy (3x3)', value: 'easy' },
  { name: 'Medium (4x4)', value: 'medium' },
  { name: 'Hard (5x5)', value: 'hard' }
]

const selectedFilter = ref(null)
const scores = ref([])
const loading = ref(false)

const filteredScores = computed(() => {
  if (!selectedFilter.value) {
    return scores.value
  }
  return scores.value.filter(score => score.difficulty === selectedFilter.value)
})

const formatTime = (ms) => {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${minutes}:${secs < 10 ? '0' : ''}${secs}`
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString()
}

const isCurrentUserScore = (score) => {
  return gameStore.currentUser && score.userId === gameStore.currentUser.id
}

const refreshScores = async () => {
  await loadLeaderboard()
}

const loadLeaderboard = async () => {
  loading.value = true
  try {
    const response = await scoreAPI.getLeaderboard()
    scores.value = response.data
  } catch (error) {
    console.error('Error loading leaderboard:', error)
    scores.value = []
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  gameStore.setView('menu')
}

onMounted(() => {
  loadLeaderboard()
})
</script>

<style scoped>
.leaderboard-view {
  max-width: 1000px;
  width: 100%;
  animation: fadeIn 0.5s ease;
}

.leaderboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--border-color);
}

.leaderboard-header h2 {
  margin: 0;
}

.filter-section {
  background-color: #f5f5f5;
  padding: 16px;
  border-radius: 8px;
}

.filter-section h3 {
  margin-bottom: 12px;
}

.filter-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 8px 16px;
  border: 2px solid var(--border-color);
  border-radius: 6px;
  background-color: white;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  border-color: var(--primary-color);
}

.filter-btn.active {
  background-color: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

.leaderboard-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.loading {
  text-align: center;
  padding: 40px 20px;
  font-size: 1.125rem;
  color: var(--text-light);
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-light);
}

.leaderboard-table {
  width: 100%;
  border-collapse: collapse;
  background-color: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.leaderboard-table thead {
  background-color: #f9fafb;
  border-bottom: 2px solid var(--border-color);
}

.leaderboard-table th {
  padding: 16px;
  text-align: left;
  font-weight: 700;
  color: var(--text-dark);
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.leaderboard-table th.rank,
.leaderboard-table th.score,
.leaderboard-table th.moves {
  text-align: center;
}

.leaderboard-table td {
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
}

.leaderboard-table tbody tr {
  transition: background-color 0.3s ease;
}

.leaderboard-table tbody tr:hover {
  background-color: #f9fafb;
}

.leaderboard-table tbody tr.current-user {
  background-color: #f0fdf4;
}

.leaderboard-table tbody tr.current-user:hover {
  background-color: #dcfce7;
}

.rank {
  text-align: center;
  font-weight: 700;
  font-size: 1.125rem;
  width: 80px;
}

.medal {
  font-size: 1.25rem;
}

.player {
  font-weight: 600;
}

.difficulty {
  text-align: center;
}

.difficulty-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: capitalize;
}

.difficulty-badge.easy {
  background-color: #dbeafe;
  color: #1e40af;
}

.difficulty-badge.medium {
  background-color: #fef08a;
  color: #854d0e;
}

.difficulty-badge.hard {
  background-color: #fecaca;
  color: #991b1b;
}

.score,
.moves {
  text-align: center;
  font-weight: 600;
  font-size: 1.125rem;
  color: var(--primary-color);
}

.time,
.date {
  text-align: center;
  color: var(--text-light);
  font-size: 0.875rem;
}

.text-center {
  text-align: center;
}

.mt-4 {
  margin-top: 24px;
}

@media (max-width: 768px) {
  .leaderboard-view {
    padding: 16px;
  }

  .leaderboard-table {
    font-size: 0.875rem;
  }

  .leaderboard-table th,
  .leaderboard-table td {
    padding: 12px 8px;
  }

  .leaderboard-table th.rank,
  .leaderboard-table td.rank {
    width: 60px;
  }

  .player {
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .date {
    display: none;
  }

  .leaderboard-table th:nth-child(7),
  .leaderboard-table td:nth-child(7) {
    display: none;
  }
}
</style>
