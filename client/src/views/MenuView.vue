<template>
  <div class="menu-view card">
    <div class="text-center mb-4">
      <h1 class="mb-2">🧩 Puzzle Game</h1>
      <p class="text-muted">Solve the sliding puzzle and compete on the leaderboard!</p>
    </div>

    <!-- Authentication Section -->
    <div v-if="!gameStore.isAuthenticated" class="auth-section mb-4">
      <div class="tab-buttons mb-3">
        <button 
          @click="authTab = 'login'"
          :class="{ active: authTab === 'login' }"
          class="tab-btn"
        >
          Login
        </button>
        <button 
          @click="authTab = 'register'"
          :class="{ active: authTab === 'register' }"
          class="tab-btn"
        >
          Register
        </button>
      </div>

      <!-- Login Form -->
      <form v-if="authTab === 'login'" @submit.prevent="handleLogin" class="auth-form">
        <input
          v-model="loginForm.email"
          type="email"
          placeholder="Email"
          required
          class="mb-2"
          style="width: 100%;"
        />
        <input
          v-model="loginForm.password"
          type="password"
          placeholder="Password"
          required
          class="mb-3"
          style="width: 100%;"
        />
        <button type="submit" class="btn btn-primary" style="width: 100%;">
          Login
        </button>
      </form>

      <!-- Register Form -->
      <form v-if="authTab === 'register'" @submit.prevent="handleRegister" class="auth-form">
        <input
          v-model="registerForm.username"
          type="text"
          placeholder="Username"
          required
          class="mb-2"
          style="width: 100%;"
        />
        <input
          v-model="registerForm.email"
          type="email"
          placeholder="Email"
          required
          class="mb-2"
          style="width: 100%;"
        />
        <input
          v-model="registerForm.password"
          type="password"
          placeholder="Password"
          required
          class="mb-3"
          style="width: 100%;"
        />
        <button type="submit" class="btn btn-primary" style="width: 100%;">
          Register
        </button>
      </form>

      <button 
        @click="playAsGuest"
        class="btn btn-secondary mt-3"
        style="width: 100%;"
      >
        Play as Guest
      </button>
    </div>

    <!-- User Info (When Authenticated) -->
    <div v-else class="user-info mb-4 text-center">
      <p class="mb-2">Welcome, <strong>{{ gameStore.currentUser.username }}</strong>!</p>
      <button @click="handleLogout" class="btn btn-sm btn-danger">
        Logout
      </button>
    </div>

    <!-- Difficulty Selection -->
    <div class="difficulty-section mb-4">
      <h3 class="mb-3">Select Difficulty</h3>
      <div class="difficulty-grid">
        <div 
          v-for="level in difficulties"
          :key="level.value"
          @click="selectDifficulty(level.value)"
          :class="{ selected: selectedDifficulty === level.value }"
          class="difficulty-card"
        >
          <div class="difficulty-title">{{ level.name }}</div>
          <div class="difficulty-desc">{{ level.grid }}x{{ level.grid }}</div>
          <div class="difficulty-info">{{ level.moves }} moves</div>
        </div>
      </div>
    </div>

    <!-- Settings -->
    <div class="settings-section mb-4">
      <label class="setting-item">
        <input 
          v-model="soundEnabled"
          type="checkbox"
          @change="toggleSound"
        />
        <span class="ml-2">Enable Sound Effects</span>
      </label>
    </div>

    <!-- Action Buttons -->
    <div class="button-group">
      <button 
        @click="startGame"
        :disabled="!selectedDifficulty"
        class="btn btn-lg btn-success"
        style="width: 100%; margin-bottom: 10px;"
      >
        Start Game
      </button>
      <button 
        @click="viewLeaderboard"
        class="btn btn-lg btn-primary"
        style="width: 100%;"
      >
        View Leaderboard
      </button>
    </div>

    <!-- Error Message -->
    <div v-if="errorMessage" class="error-message mt-3">
      {{ errorMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import audioService from '../services/audioService'

const gameStore = useGameStore()

const difficulties = [
  { name: 'Easy', value: 'easy', grid: 3, moves: 50 },
  { name: 'Medium', value: 'medium', grid: 4, moves: 100 },
  { name: 'Hard', value: 'hard', grid: 5, moves: 200 }
]

const selectedDifficulty = ref(null)
const authTab = ref('login')
const soundEnabled = ref(!audioService.isMuted)
const errorMessage = ref('')

const loginForm = ref({
  email: '',
  password: ''
})

const registerForm = ref({
  username: '',
  email: '',
  password: ''
})

const selectDifficulty = (difficulty) => {
  selectedDifficulty.value = difficulty
  gameStore.setDifficulty(difficulty)
}

const handleLogin = async () => {
  try {
    errorMessage.value = ''
    // TODO: Implement actual login
    gameStore.setAuthenticated({
      username: loginForm.value.email,
      email: loginForm.value.email
    })
    loginForm.value = { email: '', password: '' }
  } catch (error) {
    errorMessage.value = error.message
  }
}

const handleRegister = async () => {
  try {
    errorMessage.value = ''
    // TODO: Implement actual registration
    gameStore.setAuthenticated({
      username: registerForm.value.username,
      email: registerForm.value.email
    })
    registerForm.value = { username: '', email: '', password: '' }
  } catch (error) {
    errorMessage.value = error.message
  }
}

const playAsGuest = () => {
  gameStore.setAuthenticated({
    username: 'Guest',
    isGuest: true
  })
}

const handleLogout = () => {
  gameStore.logout()
  selectedDifficulty.value = null
  errorMessage.value = ''
}

const toggleSound = () => {
  audioService.toggleMute()
}

const startGame = () => {
  if (selectedDifficulty.value) {
    gameStore.setView('game')
  }
}

const viewLeaderboard = () => {
  gameStore.setView('leaderboard')
}
</script>

<style scoped>
.menu-view {
  max-width: 600px;
  width: 100%;
  animation: fadeIn 0.5s ease;
}

.auth-section {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 20px;
  background-color: #f5f5f5;
}

.tab-buttons {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.tab-btn {
  flex: 1;
  padding: 10px;
  background-color: var(--border-color);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
}

.tab-btn.active {
  background-color: var(--primary-color);
  color: white;
}

.auth-form input {
  width: 100%;
  display: block;
}

.user-info {
  padding: 16px;
  background-color: #f0fdf4;
  border-radius: 8px;
  border: 1px solid var(--success-color);
}

.difficulty-section h3 {
  margin-bottom: 12px;
}

.difficulty-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
  margin-bottom: 24px;
}

.difficulty-card {
  padding: 16px;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: white;
}

.difficulty-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.difficulty-card.selected {
  border-color: var(--primary-color);
  background-color: #eef2ff;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.difficulty-title {
  font-weight: 700;
  font-size: 1.125rem;
  margin-bottom: 4px;
}

.difficulty-desc {
  font-size: 1.25rem;
  color: var(--primary-color);
  margin-bottom: 4px;
  font-weight: 600;
}

.difficulty-info {
  font-size: 0.875rem;
  color: var(--text-light);
}

.settings-section {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 16px;
  background-color: #f5f5f5;
}

.setting-item {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-weight: 500;
}

.setting-item input {
  cursor: pointer;
  width: 18px;
  height: 18px;
}

.ml-2 {
  margin-left: 8px;
}

.button-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.error-message {
  padding: 12px 16px;
  background-color: #fee2e2;
  border: 1px solid var(--danger-color);
  border-radius: 6px;
  color: #991b1b;
  text-align: center;
}

@media (max-width: 480px) {
  .menu-view {
    margin: 0 10px;
  }

  .difficulty-grid {
    grid-template-columns: 1fr;
  }
}
</style>
