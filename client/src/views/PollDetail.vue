<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">投票详情</h1>
      <div class="w-10"></div>
    </header>

    <div v-if="loading" class="p-8 text-center">
      <div class="inline-block w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style="border-color: var(--cd-accent) transparent transparent transparent;"></div>
      <p class="mt-3" style="color: var(--cd-text-muted);">加载中...</p>
    </div>

    <div v-else-if="poll" class="p-4 pb-24">
      <div class="rounded-2xl p-5 relative overflow-hidden mb-4" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10">
          <div class="flex items-center gap-2 mb-3">
            <span class="text-xs px-2 py-1 rounded-full" :style="{ background: isEnded ? 'rgba(255,255,255,0.1)' : 'rgba(75,179,75,0.2)', color: isEnded ? 'var(--cd-text-muted)' : '#4bb34b' }">{{ isEnded ? '已结束' : '进行中' }}</span>
            <span class="text-xs" style="color: var(--cd-text-muted);">{{ poll.is_multiple ? '多选' : '单选' }}</span>
          </div>
          <h2 class="text-xl font-bold text-white mb-2">{{ poll.question }}</h2>
          <p class="text-sm" style="color: var(--cd-text-muted);">{{ poll.creator_name }} 发起 · {{ formatDate(poll.created_at) }}</p>
          <p v-if="poll.end_time" class="text-sm mt-1" style="color: #ffd600;">截止：{{ formatDateTime(poll.end_time) }}</p>
        </div>
      </div>

      <div class="rounded-2xl p-4 relative overflow-hidden" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10">
          <p class="text-sm mb-4" style="color: var(--cd-text-muted);">共 {{ poll.totalVotes }} 人参与</p>
          <div class="space-y-3">
            <div v-for="option in poll.options" :key="option.id" @click="!hasVoted && !isEnded && selectOption(option.id)" class="relative p-4 rounded-xl cursor-pointer transition-all overflow-hidden" :class="{ 'border-2': selectedOptions.includes(option.id) }" :style="{ background: 'rgba(255,255,255,0.03)', borderColor: selectedOptions.includes(option.id) ? 'var(--cd-accent)' : 'transparent' }">
              <div v-if="hasVoted || isEnded" class="absolute left-0 top-0 bottom-0 rounded-xl transition-all" :style="{ width: option.percentage + '%', background: 'rgba(233,69,96,0.15)' }"></div>
              <div class="relative z-10 flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <input :type="poll.is_multiple ? 'checkbox' : 'radio'" :checked="selectedOptions.includes(option.id)" :disabled="hasVoted || isEnded" class="w-5 h-5" style="accent-color: var(--cd-accent);" />
                  <span class="text-white">{{ option.option_text }}</span>
                </div>
                <span v-if="hasVoted || isEnded" class="text-sm" style="color: var(--cd-text-secondary);">{{ option.vote_count }} 票 ({{ option.percentage }}%)</span>
              </div>
            </div>
          </div>
          <button v-if="!hasVoted && !isEnded" @click="submitVote" :disabled="selectedOptions.length === 0 || submitting" class="w-full py-4 rounded-xl font-medium text-white mt-5 disabled:opacity-50" style="background: var(--cd-accent); box-shadow: 0 4px 20px rgba(233,69,96,0.4);">{{ submitting ? '提交中...' : '提交投票' }}</button>
          <p v-if="hasVoted" class="text-center py-3 rounded-xl mt-4" style="color: #4bb34b; background: rgba(75,179,75,0.15);">✓ 您已参与投票</p>
        </div>
      </div>
    </div>

    <div v-else class="p-8 text-center" style="color: var(--cd-text-muted);">投票不存在</div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const userStore = useUserStore()
const pollId = route.params.pollId

const poll = ref(null)
const loading = ref(true)
const selectedOptions = ref([])
const hasVoted = ref(false)
const submitting = ref(false)

const isEnded = computed(() => poll.value?.end_time && new Date(poll.value.end_time) < new Date())

const fetchPollDetail = async () => {
  try {
    const res = await fetch(`/api/polls/detail/${pollId}`)
    poll.value = await res.json()
  } catch (e) {
    console.error('获取投票详情失败', e)
  } finally {
    loading.value = false
  }
}

const selectOption = (optionId) => {
  if (poll.value.is_multiple) {
    const index = selectedOptions.value.indexOf(optionId)
    index > -1 ? selectedOptions.value.splice(index, 1) : selectedOptions.value.push(optionId)
  } else {
    selectedOptions.value = [optionId]
  }
}

const submitVote = async () => {
  if (selectedOptions.value.length === 0) return
  submitting.value = true
  try {
    const res = await fetch(`/api/polls/${pollId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ optionIds: selectedOptions.value, userId: userStore.user.id })
    })
    if (res.ok) { hasVoted.value = true; fetchPollDetail() }
    else {
      const data = await res.json()
      alert(data.error || '投票失败')
    }
  } catch (e) { alert('投票失败') }
  finally { submitting.value = false }
}

const formatDate = (iso) => new Date(iso).toLocaleDateString('zh-CN')
const formatDateTime = (iso) => new Date(iso).toLocaleString('zh-CN')

onMounted(fetchPollDetail)
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg); } }
.animate-spin { animation: spin 1s linear infinite; }
</style>
