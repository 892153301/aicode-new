<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">成员管理</h1>
      <div class="w-10"></div>
    </header>

    <div class="p-4 pb-24">
      <div class="rounded-2xl p-4 mb-4 relative overflow-hidden" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <p class="relative z-10 text-center" style="color: var(--cd-text-secondary);">共 {{ members.length }} 位出游搭子</p>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="inline-block w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style="border-color: var(--cd-accent) transparent transparent transparent;"></div>
        <p class="mt-3" style="color: var(--cd-text-muted);">加载中...</p>
      </div>

      <div v-else class="space-y-3">
        <div v-for="member in members" :key="member.id" class="rounded-2xl p-4 relative overflow-hidden flex items-center gap-4" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
          <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
          <div class="relative z-10 w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg" style="background: linear-gradient(135deg, #e94560, #ff6b6b);">
            {{ member.nickname.charAt(0) }}
          </div>
          <div class="relative z-10 flex-1">
            <div class="flex items-center gap-2">
              <span class="font-semibold text-white">{{ member.nickname }}</span>
              <span v-if="member.role === 'owner'" class="text-xs px-2 py-0.5 rounded-full text-white" style="background: var(--cd-accent);">群主</span>
            </div>
            <p class="text-sm" style="color: var(--cd-text-muted);">{{ formatDate(member.joined_at) }} 加入</p>
          </div>
          <button v-if="isOwner && member.id !== userStore.user.id" @click="removeMember(member.id)" class="relative z-10 p-2 rounded-lg text-white transition-colors hover:bg-white/10" style="background: var(--cd-danger);">移除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const userStore = useUserStore()
const groupId = route.params.groupId

const members = ref([])
const loading = ref(false)
const isOwner = ref(false)

const fetchMembers = async () => {
  loading.value = true
  try {
    const res = await fetch(`/api/groups/${groupId}/members`)
    members.value = await res.json()
  } catch (e) {
    console.error('获取成员失败', e)
  } finally {
    loading.value = false
  }
}

const fetchGroupInfo = async () => {
  const res = await fetch(`/api/groups/detail/${groupId}`)
  const data = await res.json()
  isOwner.value = data.owner_id === userStore.user.id
}

const removeMember = async (memberId) => {
  if (!confirm('确定要移除该成员吗？')) return
  try {
    const res = await fetch(`/api/groups/${groupId}/members/${memberId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operatorId: userStore.user.id })
    })
    if (res.ok) fetchMembers()
    else alert('移除失败')
  } catch (e) { alert('移除失败') }
}

const formatDate = (iso) => new Date(iso).toLocaleDateString('zh-CN')

onMounted(() => { fetchMembers(); fetchGroupInfo() })
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg); } }
.animate-spin { animation: spin 1s linear infinite; }
</style>
