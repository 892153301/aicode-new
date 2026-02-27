<template>
  <div class="min-h-screen flex flex-col justify-center items-center p-6 page-container">
    <div class="max-w-sm mx-auto w-full animate-fade-in">
      <div class="text-center mb-10">
        <div class="w-24 h-24 rounded-3xl mx-auto mb-6 flex items-center justify-center" style="background: linear-gradient(135deg, #e94560 0%, #ff6b6b 100%); box-shadow: 0 10px 40px rgba(233, 69, 96, 0.3);">
          <svg class="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-white mb-2">出游搭子</h1>
        <p class="text-lg" style="color: var(--cd-text-secondary);">欢迎回来</p>
        <p style="color: var(--cd-text-muted);">登录你的账号开始规划旅程</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <input
            v-model="username"
            type="text"
            required
            placeholder="用户名"
          />
        </div>

        <div>
          <input
            v-model="password"
            type="password"
            required
            placeholder="密码"
          />
        </div>

        <p v-if="error" class="text-center text-sm" style="color: var(--cd-danger);">{{ error }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full btn btn-primary py-4 text-lg disabled:opacity-50"
        >
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </form>

      <p class="text-center mt-8" style="color: var(--cd-text-secondary);">
        还没有账号？
        <router-link to="/register" class="font-semibold hover:underline" style="color: var(--cd-accent);">立即注册</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username.value,
        password: password.value
      })
    })
    
    const data = await res.json()
    
    if (!res.ok) {
      throw new Error(data.error || '登录失败')
    }
    
    userStore.setUser(data.user)
    userStore.setToken(data.user.id)
    
    // 检查是否有待处理的邀请
    const pendingInvite = localStorage.getItem('pendingInvite')
    if (pendingInvite) {
      router.push(`/invite/${pendingInvite}`)
    } else {
      router.push('/')
    }
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>
