<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">加入聊天室</h1>
      <div class="w-10"></div>
    </header>

    <div class="p-4 pb-24">
      <div class="text-center mb-8 py-8">
        <div class="text-7xl mb-6 opacity-50">🔗</div>
        <p class="text-lg mb-2" style="color: var(--cd-text-secondary);">输入邀请码加入聊天室</p>
        <p class="text-sm" style="color: var(--cd-text-muted);">向群主获取6位邀请码</p>
      </div>

      <form @submit.prevent="joinGroup" class="space-y-4">
        <div class="rounded-2xl p-6 relative overflow-hidden" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
          <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
          <div class="relative z-10">
            <label class="block text-sm font-medium mb-3 text-center" style="color: var(--cd-text-secondary);">邀请码</label>
            <input v-model="inviteCode" type="text" required maxlength="6" class="!text-center !text-3xl !tracking-[0.5em] !font-bold !uppercase" placeholder="XXXXXX" style="color: var(--cd-accent);" />
          </div>
        </div>

        <p v-if="error" class="text-center text-sm" style="color: var(--cd-danger);">{{ error }}</p>

        <button type="submit" :disabled="loading" class="w-full btn btn-primary py-4 text-lg disabled:opacity-50" style="box-shadow: 0 4px 20px rgba(233,69,96,0.4);">
          {{ loading ? '加入中...' : '加入聊天室' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const inviteCode = ref('')
const loading = ref(false)
const error = ref('')

const joinGroup = async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/api/groups/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inviteCode: inviteCode.value.toUpperCase(), userId: userStore.user.id })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || '加入失败')
    alert(`成功加入「${data.groupName}」！`)
    router.push(`/group/${data.groupId}`)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>
