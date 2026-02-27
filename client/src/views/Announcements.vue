<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">群公告</h1>
      <div class="w-10"></div>
    </header>

    <!-- 发布公告按钮 -->
    <div v-if="isOwner" class="p-4">
      <button @click="showCreateModal = true" class="w-full btn btn-primary py-4 text-lg" style="box-shadow: 0 4px 20px rgba(233,69,96,0.4);">
        + 发布公告
      </button>
    </div>

    <!-- 公告列表 -->
    <div class="px-4 pb-24">
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style="border-color: var(--cd-accent) transparent transparent transparent;"></div>
        <p class="mt-3" style="color: var(--cd-text-muted);">加载中...</p>
      </div>
      
      <div v-else-if="announcements.length === 0" class="text-center py-16">
        <div class="text-6xl mb-4 opacity-30">📢</div>
        <p style="color: var(--cd-text-muted);">暂无公告</p>
      </div>

      <div v-else class="space-y-3">
        <div v-for="announcement in announcements" :key="announcement.id" class="rounded-2xl p-4 relative overflow-hidden" :class="announcement.is_pinned ? 'border-l-4' : ''" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border-color: var(--cd-accent);">
          <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
          <div class="relative z-10">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-2 flex-1">
                <span v-if="announcement.is_pinned" style="color: var(--cd-accent);">📌</span>
                <h3 class="font-semibold text-lg text-white">{{ announcement.title }}</h3>
              </div>
              <span class="text-xs" style="color: var(--cd-text-muted);">{{ formatDate(announcement.created_at) }}</span>
            </div>
            <p class="text-white whitespace-pre-wrap" style="color: var(--cd-text-secondary);">{{ announcement.content }}</p>
            <p class="text-sm mt-3" style="color: var(--cd-text-muted);">发布者：{{ announcement.creator_name }}</p>
            <div v-if="isOwner" class="flex gap-3 mt-4 pt-3" style="border-top: 1px solid rgba(255,255,255,0.05);">
              <button @click="togglePin(announcement)" class="text-sm font-medium hover:underline" style="color: var(--cd-accent);">
                {{ announcement.is_pinned ? '取消置顶' : '置顶' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 发布公告弹窗 -->
    <div v-if="showCreateModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" style="background: rgba(0,0,0,0.8);" @click="showCreateModal = false">
      <div class="rounded-2xl p-5 w-full max-w-md relative overflow-hidden" style="background: var(--cd-secondary); border: 1px solid rgba(255,255,255,0.1);" @click.stop>
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10">
          <h3 class="font-semibold text-white text-xl mb-4">发布公告</h3>
          <input v-model="newAnnouncement.title" type="text" placeholder="公告标题" class="!rounded-xl mb-3" />
          <textarea v-model="newAnnouncement.content" rows="4" placeholder="公告内容..." class="!rounded-xl"></textarea>
          <div class="flex gap-3 mt-4">
            <button @click="showCreateModal = false" class="flex-1 py-3 rounded-xl font-medium" style="background: rgba(255,255,255,0.1); color: var(--cd-text-secondary);">取消</button>
            <button @click="createAnnouncement" class="flex-1 py-3 rounded-xl font-medium text-white" style="background: var(--cd-accent);">发布</button>
          </div>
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

const announcements = ref([])
const loading = ref(false)
const showCreateModal = ref(false)
const isOwner = ref(false)
const newAnnouncement = ref({ title: '', content: '' })

const fetchAnnouncements = async () => {
  loading.value = true
  try {
    const res = await fetch(`/api/announcements/${groupId}`)
    announcements.value = await res.json()
  } catch (e) {
    console.error('获取公告失败', e)
  } finally {
    loading.value = false
  }
}

const fetchGroupInfo = async () => {
  const res = await fetch(`/api/groups/detail/${groupId}`)
  const data = await res.json()
  isOwner.value = data.owner_id === userStore.user.id
}

const createAnnouncement = async () => {
  if (!newAnnouncement.value.title.trim() || !newAnnouncement.value.content.trim()) {
    alert('请填写完整信息')
    return
  }
  try {
    const res = await fetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groupId, title: newAnnouncement.value.title, content: newAnnouncement.value.content, createdBy: userStore.user.id })
    })
    if (res.ok) {
      showCreateModal.value = false
      newAnnouncement.value = { title: '', content: '' }
      fetchAnnouncements()
    }
  } catch (e) {
    alert('发布失败')
  }
}

const togglePin = async (announcement) => {
  try {
    const res = await fetch(`/api/announcements/${announcement.id}/pin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPinned: !announcement.is_pinned, operatorId: userStore.user.id })
    })
    if (res.ok) fetchAnnouncements()
  } catch (e) {
    alert('操作失败')
  }
}

const formatDate = (iso) => new Date(iso).toLocaleDateString('zh-CN')

onMounted(() => { fetchAnnouncements(); fetchGroupInfo() })
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg); } }
.animate-spin { animation: spin 1s linear infinite; }
</style>
