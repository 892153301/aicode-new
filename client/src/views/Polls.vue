<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">投票</h1>
      <div class="w-10"></div>
    </header>

    <!-- 发起投票按钮 -->
    <div class="p-4">
      <button @click="showCreateModal = true" class="w-full btn btn-primary py-4 text-lg" style="box-shadow: 0 4px 20px rgba(233,69,96,0.4);">
        + 发起投票
      </button>
    </div>

    <!-- 投票列表 -->
    <div class="px-4 pb-24">
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style="border-color: var(--cd-accent) transparent transparent transparent;"></div>
        <p class="mt-3" style="color: var(--cd-text-muted);">加载中...</p>
      </div>
      
      <div v-else-if="polls.length === 0" class="text-center py-16">
        <div class="text-6xl mb-4 opacity-30">🗳️</div>
        <p style="color: var(--cd-text-muted);">暂无投票</p>
      </div>

      <div v-else class="space-y-3">
        <div v-for="poll in polls" :key="poll.id" @click="viewPoll(poll.id)" class="rounded-2xl p-4 relative overflow-hidden cursor-pointer transition-transform hover:scale-[1.02]" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
          <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
          <div class="relative z-10">
            <div class="flex items-start justify-between mb-2">
              <h3 class="font-semibold text-lg text-white flex-1 pr-3">{{ poll.question }}</h3>
              <span class="text-xs px-2 py-1 rounded-full" :class="poll.is_ended ? '' : ''" :style="{ background: poll.is_ended ? 'rgba(255,255,255,0.1)' : 'rgba(75,179,75,0.2)', color: poll.is_ended ? 'var(--cd-text-muted)' : '#4bb34b' }">
                {{ poll.is_ended ? '已结束' : '进行中' }}
              </span>
            </div>
            <p class="text-sm" style="color: var(--cd-text-muted);">{{ poll.is_multiple ? '多选' : '单选' }} · {{ poll.creator_name }} · {{ formatDate(poll.created_at) }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 发起投票弹窗 -->
    <div v-if="showCreateModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" style="background: rgba(0,0,0,0.8);" @click="showCreateModal = false">
      <div class="rounded-2xl p-5 w-full max-w-md max-h-[80vh] overflow-y-auto relative overflow-hidden" style="background: var(--cd-secondary); border: 1px solid rgba(255,255,255,0.1);" @click.stop>
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10">
          <h3 class="font-semibold text-white text-xl mb-4">发起投票</h3>
          <input v-model="newPoll.question" type="text" placeholder="投票问题" class="!rounded-xl mb-3" />
          <label class="flex items-center gap-2 mb-4 text-white">
            <input v-model="newPoll.isMultiple" type="checkbox" class="w-5 h-5 rounded" style="accent-color: var(--cd-accent);" />
            <span>允许多选</span>
          </label>
          <div class="mb-4">
            <label class="block text-sm mb-2" style="color: var(--cd-text-secondary);">选项：</label>
            <div class="space-y-2">
              <div v-for="(option, index) in newPoll.options" :key="index" class="flex gap-2">
                <input v-model="newPoll.options[index]" type="text" :placeholder="`选项 ${index + 1}`" class="!rounded-xl flex-1" />
                <button v-if="newPoll.options.length > 2" @click="removeOption(index)" class="px-3 rounded-xl text-white" style="background: var(--cd-danger);">✕</button>
              </div>
              <button @click="addOption" class="text-sm py-2" style="color: var(--cd-accent);">+ 添加选项</button>
            </div>
          </div>
          <div class="mb-4">
            <label class="block text-sm mb-2" style="color: var(--cd-text-secondary);">截止时间（可选）：</label>
            <input v-model="newPoll.endTime" type="datetime-local" class="!rounded-xl" />
          </div>
          <div class="flex gap-3">
            <button @click="showCreateModal = false" class="flex-1 py-3 rounded-xl font-medium" style="background: rgba(255,255,255,0.1); color: var(--cd-text-secondary);">取消</button>
            <button @click="createPoll" class="flex-1 py-3 rounded-xl font-medium text-white" style="background: var(--cd-accent);">发起</button>
          </div>
        </div>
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
const groupId = route.params.groupId

const polls = ref([])
const loading = ref(false)
const showCreateModal = ref(false)
const newPoll = ref({ question: '', isMultiple: false, options: ['', ''], endTime: '' })

const fetchPolls = async () => {
  loading.value = true
  try {
    const res = await fetch(`/api/polls/${groupId}`)
    polls.value = await res.json()
  } catch (e) {
    console.error('获取投票失败', e)
  } finally {
    loading.value = false
  }
}

const addOption = () => newPoll.value.options.push('')
const removeOption = (index) => newPoll.value.options.splice(index, 1)

const createPoll = async () => {
  if (!newPoll.value.question.trim()) { alert('请填写投票问题'); return }
  const validOptions = newPoll.value.options.filter(o => o.trim())
  if (validOptions.length < 2) { alert('至少需要两个选项'); return }
  try {
    const res = await fetch('/api/polls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groupId, question: newPoll.value.question, options: validOptions, isMultiple: newPoll.value.isMultiple, endTime: newPoll.value.endTime || null, createdBy: userStore.user.id })
    })
    if (res.ok) {
      showCreateModal.value = false
      newPoll.value = { question: '', isMultiple: false, options: ['', ''], endTime: '' }
      fetchPolls()
    }
  } catch (e) { alert('发起失败') }
}

const viewPoll = (pollId) => router.push(`/poll-detail/${pollId}?groupId=${groupId}`)
const formatDate = (iso) => new Date(iso).toLocaleDateString('zh-CN')

onMounted(fetchPolls)
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg); } }
.animate-spin { animation: spin 1s linear infinite; }
</style>
