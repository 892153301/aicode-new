<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.push('/')" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">个人中心</h1>
      <div class="w-10"></div>
    </header>

    <div class="p-4 pb-24">
      <!-- 用户信息卡片 -->
      <div class="rounded-2xl p-6 relative overflow-hidden text-center mb-6" style="background: linear-gradient(135deg, rgba(233,69,96,0.3) 0%, rgba(255,107,107,0.3) 100%); border: 1px solid rgba(233,69,96,0.3);">
        <div class="absolute inset-0 opacity-20" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10">
          <div class="w-24 h-24 rounded-2xl mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-white" style="background: linear-gradient(135deg, #e94560, #ff6b6b); box-shadow: 0 8px 32px rgba(233,69,96,0.4);">
            {{ userStore.user?.nickname?.charAt(0) }}
          </div>
          <h2 class="text-2xl font-bold text-white mb-1">{{ userStore.user?.nickname }}</h2>
          <p style="color: var(--cd-text-secondary);">@{{ userStore.user?.username }}</p>
        </div>
      </div>

      <!-- 功能列表 -->
      <div class="rounded-2xl overflow-hidden relative" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10 divide-y" style="border-color: rgba(255,255,255,0.05);">
          <div class="p-4 flex items-center justify-between">
            <span style="color: var(--cd-text-secondary);">用户ID</span>
            <span class="text-sm" style="color: var(--cd-text-muted);">{{ userStore.user?.id?.slice(0, 8) }}...</span>
          </div>
          <button @click="logout" class="w-full p-4 text-left flex items-center gap-3 transition-colors hover:bg-white/5">
            <span style="color: var(--cd-danger);">退出登录</span>
          </button>
        </div>
      </div>

      <p class="text-center text-sm mt-8" style="color: var(--cd-text-muted);">出游搭子 v1.0.0</p>
    </div>

    <!-- 底部导航 -->
    <nav class="fixed bottom-0 left-0 right-0 flex py-3 px-6" style="background: rgba(26, 26, 46, 0.98); backdrop-filter: blur(20px); border-top: 1px solid rgba(255,255,255,0.05);">
      <button @click="$router.push('/')" class="flex-1 flex flex-col items-center gap-1 py-2">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background: var(--cd-tertiary);">
          <svg class="w-5 h-5" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <span class="text-xs font-medium" style="color: var(--cd-text-secondary);">聊天室</span>
      </button>
      <button class="flex-1 flex flex-col items-center gap-1 py-2">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background: var(--cd-accent);">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <span class="text-xs font-medium" style="color: var(--cd-accent);">我的</span>
      </button>
    </nav>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const logout = () => {
  if (confirm('确定要退出登录吗？')) {
    userStore.logout()
    router.push('/login')
  }
}
</script>
