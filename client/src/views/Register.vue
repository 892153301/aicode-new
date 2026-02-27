<template>
  <div class="min-h-screen flex flex-col justify-center items-center p-6 page-container">
    <div class="max-w-sm mx-auto w-full animate-fade-in">
      <div class="text-center mb-10">
        <div class="w-24 h-24 rounded-3xl mx-auto mb-6 flex items-center justify-center" style="background: linear-gradient(135deg, #e94560 0%, #ff6b6b 100%); box-shadow: 0 10px 40px rgba(233, 69, 96, 0.3);">
          <svg class="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-white mb-2">出游搭子</h1>
        <p class="text-lg" style="color: var(--cd-text-secondary);">创建账号</p>
        <p style="color: var(--cd-text-muted);">寻找你的出游搭子</p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-4">
        <div>
          <input
            v-model="username"
            type="text"
            required
            placeholder="设置用户名"
          />
        </div>

        <div>
          <input
            v-model="nickname"
            type="text"
            required
            placeholder="设置昵称"
          />
        </div>

        <div>
          <input
            v-model="password"
            type="password"
            required
            minlength="6"
            placeholder="设置密码（至少6位）"
          />
        </div>

        <p v-if="error" class="text-center text-sm" style="color: var(--cd-danger);">{{ error }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full btn btn-primary py-4 text-lg disabled:opacity-50"
        >
          {{ loading ? '注册中...' : '注册' }}
        </button>
      </form>

      <p class="text-center mt-8" style="color: var(--cd-text-secondary);">
        已有账号？
        <router-link to="/login" class="font-semibold hover:underline" style="color: var(--cd-accent);">立即登录</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const username = ref('')
const nickname = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const handleRegister = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username.value,
        nickname: nickname.value,
        password: password.value
      })
    })
    
    const data = await res.json()
    
    if (!res.ok) {
      throw new Error(data.error || '注册失败')
    }
    
    // 检查是否有待处理的邀请
    const pendingInvite = localStorage.getItem('pendingInvite')
    if (pendingInvite) {
      alert('注册成功！请登录后自动加入')
    } else {
      alert('注册成功！请登录')
    }
    router.push('/login')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>
