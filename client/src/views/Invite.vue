<template>
  <div class="min-h-screen page-container flex flex-col justify-center items-center p-6 relative">
    <!-- 背景图片 -->
    <div class="fixed inset-0 z-0" style="background-image: url('/bg.png'); background-size: cover; background-position: center;"></div>
    
    <div v-if="loading" class="text-center relative z-10">
      <div class="inline-block w-12 h-12 border-4 border-t-transparent rounded-full animate-spin" style="border-color: var(--cd-accent) transparent transparent transparent;"></div>
      <p class="mt-4 text-white text-lg">加载中...</p>
    </div>

    <div v-else-if="error" class="text-center relative z-10 max-w-md w-full">
      <div class="text-6xl mb-6">😕</div>
      <h2 class="text-2xl font-bold text-white mb-2">邀请链接无效</h2>
      <p class="mb-6" style="color: var(--cd-text-muted);">{{ error }}</p>
      <button @click="$router.push('/')" class="btn btn-primary px-8 py-3">返回首页</button>
    </div>

    <div v-else class="relative z-10 max-w-md w-full animate-fade-in">
      <div class="text-center mb-8">
        <div class="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center" style="background: linear-gradient(135deg, #e94560 0%, #ff6b6b 100%); box-shadow: 0 10px 40px rgba(233, 69, 96, 0.3);">
          <span class="text-4xl">🎉</span>
        </div>
        <h1 class="text-2xl font-bold text-white mb-2">邀请你加入</h1>
      </div>

      <div class="rounded-2xl p-6 mb-6 relative overflow-hidden" style="background: rgba(15,52,96,0.8); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1);">
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10 text-center">
          <h2 class="text-xl font-bold text-white mb-2">{{ groupInfo.name }}</h2>
          <p v-if="groupInfo.description" class="text-sm mb-3" style="color: var(--cd-text-secondary);">{{ groupInfo.description }}</p>
          <div class="flex items-center justify-center gap-4 text-sm" style="color: var(--cd-text-muted);">
            <span>👤 {{ groupInfo.member_count }} 位搭子</span>
            <span>👑 {{ groupInfo.owner_name }}</span>
          </div>
        </div>
      </div>

      <div v-if="!userStore.isLoggedIn" class="space-y-3">
        <p class="text-center text-white mb-4">请先登录或注册加入</p>
        <button @click="goToLogin" class="w-full btn btn-primary py-4 text-lg">登录</button>
        <button @click="goToRegister" class="w-full btn btn-secondary py-4 text-lg">注册新账号</button>
      </div>

      <div v-else class="space-y-3">
        <button @click="joinGroup" :disabled="joining" class="w-full btn btn-primary py-4 text-lg disabled:opacity-50">
          {{ joining ? '加入中...' : '立即加入' }}
        </button>
        <button @click="$router.push('/')" class="w-full py-4 text-lg" style="color: var(--cd-text-muted);">暂不加入</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const inviteCode = route.params.code

const groupInfo = ref(null)
const loading = ref(true)
const error = ref('')
const joining = ref(false)

const fetchGroupInfo = async () => {
  try {
    const res = await fetch(`/api/groups/invite/${inviteCode}`)
    if (!res.ok) throw new Error('邀请链接无效或已过期')
    groupInfo.value = await res.json()
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

const goToLogin = () => {
  // 保存邀请码，登录后跳转回来
  localStorage.setItem('pendingInvite', inviteCode)
  router.push('/login')
}

const goToRegister = () => {
  localStorage.setItem('pendingInvite', inviteCode)
  router.push('/register')
}

const joinGroup = async () => {
  if (!userStore.isLoggedIn) return
  
  joining.value = true
  try {
    const res = await fetch('/api/groups/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inviteCode, userId: userStore.user.id })
    })
    
    const data = await res.json()
    
    if (data.success) {
      if (data.alreadyMember) {
        alert('你已经是该群成员了')
      } else {
        alert(`成功加入「${data.groupName}」！`)
      }
      router.push(`/group/${data.groupId}`)
    } else {
      throw new Error(data.error || '加入失败')
    }
  } catch (e) {
    alert(e.message)
  } finally {
    joining.value = false
  }
}

// 检查是否有待处理的邀请
onMounted(() => {
  fetchGroupInfo()
  
  // 如果已登录且有pending邀请，自动加入
  const pendingInvite = localStorage.getItem('pendingInvite')
  if (userStore.isLoggedIn && pendingInvite === inviteCode) {
    localStorage.removeItem('pendingInvite')
    joinGroup()
  }
})
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.animate-spin {
  animation: spin 1s linear infinite;
}
</style>
