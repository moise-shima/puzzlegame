<template>
  <div class="app-container">
    <component :is="currentView" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useGameStore } from './stores/gameStore'
import MenuView from './views/MenuView.vue'
import GameView from './views/GameView.vue'
import LeaderboardView from './views/LeaderboardView.vue'

const gameStore = useGameStore()

const currentView = computed(() => {
  switch (gameStore.currentView) {
    case 'game':
      return GameView
    case 'leaderboard':
      return LeaderboardView
    default:
      return MenuView
  }
})
</script>

<style scoped>
.app-container {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
