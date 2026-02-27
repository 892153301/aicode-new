<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">创建聊天室</h1>
      <div class="w-10"></div>
    </header>

    <div class="p-4 pb-24">
      <form @submit.prevent="createGroup" class="space-y-4">
        <div class="rounded-2xl p-5 relative overflow-hidden" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
          <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
          <div class="relative z-10 space-y-4">
            <div>
              <label class="block text-sm font-medium mb-2" style="color: var(--cd-text-secondary);">聊天室名称</label>
              <input v-model="name" type="text" required placeholder="例如：周末成都行" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-2" style="color: var(--cd-text-secondary);">描述（可选）</label>
              <textarea v-model="description" rows="3" placeholder="简单介绍一下这次出游..."></textarea>
            </div>
          </div>
        </div>

        <p v-if="error" class="text-center text-sm" style="color: var(--cd-danger);">{{ error }}</p>

        <button type="submit" :disabled="loading" class="w-full btn btn-primary py-4 text-lg disabled:opacity-50" style="box-shadow: 0 4px 20px rgba(233,69,96,0.4);">
          {{ loading ? '创建中...' : '创建聊天室' }}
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

const name = ref('')
const description = ref('')
const loading = ref(false)
const error = ref('')

const createGroup = async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/api/groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.value, description: description.value, ownerId: userStore.user.id })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || '创建失败')
    alert(`创建成功！邀请码：${data.inviteCode}`)
    router.push(`/group/${data.groupId}`)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>
