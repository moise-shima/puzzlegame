<template>
  <div class="profile-view">
    <div class="card profile-card" v-if="authStore.isLoggedIn">
      <h2>👤 Profile</h2>
      <div class="profile-info">
        <p><strong>Username:</strong> {{ authStore.user?.username }}</p>
        <p><strong>Email:</strong> {{ authStore.user?.email }}</p>
      </div>
      <button class="btn btn-danger" @click="authStore.logout(); $router.push('/')">Logout</button>
    </div>

    <div v-else class="auth-forms">
      <div class="card auth-card">
        <h2>{{ isLogin ? 'Login' : 'Register' }}</h2>
        <form @submit.prevent="handleSubmit">
          <div v-if="!isLogin" class="form-group">
            <label>Username</label>
            <input v-model="form.username" type="text" required minlength="3" />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input v-model="form.email" type="email" required />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input v-model="form.password" type="password" required minlength="6" />
          </div>
          <button type="submit" class="btn btn-success" :disabled="loading">
            {{ isLogin ? 'Login' : 'Create Account' }}
          </button>
        </form>
        <p class="toggle-text">
          {{ isLogin ? "Don't have an account?" : 'Already have an account?' }}
          <a href="#" @click.prevent="isLogin = !isLogin">{{ isLogin ? 'Register' : 'Login' }}</a>
        </p>
        <p v-if="error" class="error">{{ error }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/authStore'

const authStore = useAuthStore()
const isLogin = ref(true)
const loading = ref(false)
const error = ref('')
const form = ref({ username: '', email: '', password: '' })

async function handleSubmit() {
  error.value = ''
  loading.value = true
  try {
    if (isLogin.value) {
      await authStore.login(form.value.email, form.value.password)
    } else {
      await authStore.register(form.value.username, form.value.email, form.value.password)
    }
  } catch (err) {
    error.value = err.response?.data?.error || 'Authentication failed'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.profile-view {
  max-width: 480px;
  margin: 0 auto;
  padding: 40px 24px;
  animation: fadeIn 0.4s ease;
}

.profile-card, .auth-card {
  padding: 32px;
}

.profile-card h2, .auth-card h2 {
  margin-bottom: 20px;
  text-align: center;
}

.profile-info p {
  margin-bottom: 12px;
  font-size: 1rem;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: 600;
  font-size: 0.9rem;
}

.form-group input {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  font-size: 1rem;
}

form button {
  width: 100%;
  margin-top: 8px;
  padding: 12px;
}

.toggle-text {
  text-align: center;
  margin-top: 16px;
  font-size: 0.9rem;
}

.toggle-text a {
  color: var(--primary-color);
  font-weight: 700;
}

.error {
  color: #dc2626;
  text-align: center;
  margin-top: 12px;
  font-size: 0.9rem;
}
</style>
