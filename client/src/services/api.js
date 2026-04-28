import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token to requests if authenticated
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

export const scoreAPI = {
  // Submit a new score
  submitScore: (scoreData) => {
    return apiClient.post('/scores', scoreData)
  },

  // Get leaderboard scores
  getLeaderboard: (difficulty = null) => {
    const params = difficulty ? { difficulty } : {}
    return apiClient.get('/scores', { params })
  },

  // Get top scores
  getTopScores: (difficulty = null, limit = 10) => {
    const params = { limit }
    if (difficulty) params.difficulty = difficulty
    return apiClient.get('/scores/top', { params })
  }
}

export const authAPI = {
  // Register a new user
  register: (userData) => {
    return apiClient.post('/auth/register', userData)
  },

  // Login
  login: (credentials) => {
    return apiClient.post('/auth/login', credentials)
  },

  // Get current user
  getCurrentUser: () => {
    return apiClient.get('/auth/me')
  },

  // Logout
  logout: () => {
    localStorage.removeItem('authToken')
    return Promise.resolve()
  }
}

export default apiClient
