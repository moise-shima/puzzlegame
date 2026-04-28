import { createRouter, createWebHistory } from 'vue-router'
import HubView from '../views/HubView.vue'
import RacingView from '../views/RacingView.vue'
import ShooterView from '../views/ShooterView.vue'
import MemoryView from '../views/MemoryView.vue'
import LeaderboardView from '../views/LeaderboardView.vue'
import ProfileView from '../views/ProfileView.vue'
import HowToPlayView from '../views/HowToPlayView.vue'

const routes = [
  { path: '/', name: 'hub', component: HubView },
  { path: '/racing', name: 'racing', component: RacingView },
  { path: '/shooter', name: 'shooter', component: ShooterView },
  { path: '/memory', name: 'memory', component: MemoryView },
  { path: '/leaderboard', name: 'leaderboard', component: LeaderboardView },
  { path: '/profile', name: 'profile', component: ProfileView },
  { path: '/how-to-play/:game?', name: 'howtoplay', component: HowToPlayView },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
