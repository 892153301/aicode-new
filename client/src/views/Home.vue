<template>
  <div class="min-h-screen page-container relative">
    <!-- 主页背景图片 -->
    <div class="fixed inset-0 z-0" style="background-image: url('/bg.png'); background-size: cover; background-position: center;"></div>
    
    <!-- 顶部导航 -->
    <header class="page-header relative z-10">
      <div class="flex items-center gap-3 flex-1">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background: linear-gradient(135deg, #e94560 0%, #ff6b6b 100%);">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <div>
          <h1 class="text-xl font-bold text-white">出游搭子</h1>
          <p class="text-sm" style="color: var(--cd-text-muted);">欢迎，{{ userStore.user?.nickname }}</p>
        </div>
      </div>
      <button @click="logout" class="p-2 rounded-xl hover:bg-white/5 transition-colors" style="color: var(--cd-text-secondary);">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
      </button>
    </header>

    <!-- 公告栏 -->
    <div class="px-4 py-3 relative z-10">
      <div class="rounded-xl p-3 flex items-center gap-3" style="background: rgba(229, 57, 53, 0.2); border: 1px solid rgba(229, 57, 53, 0.3);">
        <span class="text-xl">📢</span>
        <p class="text-sm flex-1 text-white font-medium">文明出游，禁止吴越梅笛涉黄言论</p>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="p-4 grid grid-cols-2 gap-4 relative z-10">
      <button 
        @click="$router.push('/create-group')"
        class="btn btn-primary py-4 flex items-center justify-center gap-2"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        创建聊天室
      </button>
      <button 
        @click="$router.push('/join-group')"
        class="btn btn-secondary py-4 flex items-center justify-center gap-2"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
        加入聊天室
      </button>
    </div>

    <!-- 聊天室列表 -->
    <div class="px-4 pb-24 relative z-10">
      <h2 class="text-sm font-medium mb-4 px-1" style="color: var(--cd-text-secondary);">我的聊天室</h2>
      
      <div v-if="loading" class="text-center py-12" style="color: var(--cd-text-muted);">
        <div class="inline-block w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style="border-color: var(--cd-accent) transparent transparent transparent;"></div>
        <p class="mt-3">加载中...</p>
      </div>
      
      <div v-else-if="groups.length === 0" class="text-center py-16">
        <div class="text-7xl mb-6 opacity-30">💬</div>
        <p class="text-lg mb-2" style="color: var(--cd-text-secondary);">还没有加入任何聊天室</p>
        <p class="text-sm mb-6" style="color: var(--cd-text-muted);">创建一个开始你的成都之旅吧</p>
        <button @click="$router.push('/create-group')" class="btn btn-primary px-8">
          立即创建
        </button>
      </div>

      <div v-else class="space-y-3">
        <div 
          v-for="group in groups" 
          :key="group.id"
          class="card p-4 flex items-center gap-4 cursor-pointer transition-all hover:scale-[1.02]"
          style="animation: fadeIn 0.3s ease-out;"
        >
          <div @click="enterGroup(group.id)" class="flex items-center gap-4 flex-1">
            <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold text-white" style="background: linear-gradient(135deg, #e94560 0%, #ff6b6b 100%);">
              {{ group.name.charAt(0) }}
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="font-semibold text-lg text-white truncate">{{ group.name }}</h3>
              <p class="text-sm" style="color: var(--cd-text-muted);">{{ group.member_count }} 位搭子</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button @click.stop="enterBills(group.id)" class="p-2 rounded-xl hover:bg-white/10 transition-colors" style="color: #4bb34b;" title="群账本">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            <svg @click="enterGroup(group.id)" class="w-6 h-6" style="color: var(--cd-text-muted);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部导航 -->
    <nav class="fixed bottom-0 left-0 right-0 flex py-3 px-6 z-20" style="background: rgba(26, 26, 46, 0.98); backdrop-filter: blur(20px); border-top: 1px solid rgba(255,255,255,0.05);">
      <button class="flex-1 flex flex-col items-center gap-1 py-2">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background: var(--cd-accent);">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <span class="text-xs font-medium" style="color: var(--cd-accent);">聊天室</span>
      </button>
      <button @click="$router.push('/profile')" class="flex-1 flex flex-col items-center gap-1 py-2">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background: var(--cd-tertiary);">
          <svg class="w-5 h-5" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <span class="text-xs font-medium" style="color: var(--cd-text-secondary);">我的</span>
      </button>
    </nav>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()
const groups = ref([])
const loading = ref(false)

const fetchGroups = async () => {
  loading.value = true
  try {
    const res = await fetch(`/api/groups/${userStore.user.id}`)
    const data = await res.json()
    groups.value = data
  } catch (e) {
    console.error('获取群组失败', e)
  } finally {
    loading.value = false
  }
}

const enterGroup = (groupId) => {
  router.push(`/group/${groupId}`)
}

const enterBills = (groupId) => {
  router.push(`/bills/${groupId}`)
}

const logout = () => {
  userStore.logout()
  router.push('/login')
}

onMounted(fetchGroups)
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
</style>
