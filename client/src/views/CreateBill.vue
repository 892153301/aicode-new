<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">发起记账</h1>
      <div class="w-10"></div>
    </header>

    <div class="p-4 pb-24">
      <form @submit.prevent="createBill" class="space-y-4">
        <div class="rounded-2xl p-4 relative overflow-hidden" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
          <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
          <div class="relative z-10 space-y-4">
            <div>
              <label class="block text-sm font-medium mb-2" style="color: var(--cd-text-secondary);">消费名称</label>
              <input v-model="title" type="text" required placeholder="例如：宽窄巷子火锅" />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" style="color: var(--cd-text-secondary);">总金额</label>
              <div class="relative">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-xl" style="color: var(--cd-accent);">¥</span>
                <input v-model="amount" type="number" step="0.01" required placeholder="0.00" class="!pl-10" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" style="color: var(--cd-text-secondary);">付款人</label>
              <select v-model="paidBy" class="!bg-[var(--cd-secondary)]">
                <option :value="userStore.user.id">我 ({{ userStore.user.nickname }})</option>
                <option v-for="member in members" :key="member.id" :value="member.id">{{ member.nickname }}</option>
              </select>
            </div>
          </div>
        </div>

        <div class="rounded-2xl p-4 relative overflow-hidden" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
          <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
          <div class="relative z-10">
            <label class="block text-sm font-medium mb-3" style="color: var(--cd-text-secondary);">分摊人员</label>
            <div class="space-y-2">
              <label class="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors" style="background: rgba(255,255,255,0.05);">
                <input type="checkbox" :checked="selectedMembers.length === allMembers.length" @change="toggleAll" class="w-5 h-5 rounded" style="accent-color: var(--cd-accent);" />
                <span class="font-medium text-white">全选</span>
              </label>
              <div class="pt-2 space-y-2">
                <label v-for="member in allMembers" :key="member.id" class="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors hover:bg-white/5" style="background: rgba(255,255,255,0.03);">
                  <input type="checkbox" :value="member.id" v-model="selectedMembers" class="w-5 h-5 rounded" style="accent-color: var(--cd-accent);" />
                  <span class="text-white">{{ member.nickname }}</span>
                </label>
              </div>
            </div>
            <p v-if="selectedMembers.length > 0 && amount" class="text-sm mt-3" style="color: var(--cd-accent);">
              每人分摊：¥{{ (amount / selectedMembers.length).toFixed(2) }}
            </p>
          </div>
        </div>

        <div class="rounded-2xl p-4 relative overflow-hidden" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
          <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
          <div class="relative z-10">
            <label class="block text-sm font-medium mb-2" style="color: var(--cd-text-secondary);">备注（可选）</label>
            <textarea v-model="remark" rows="3" placeholder="添加备注说明..."></textarea>
          </div>
        </div>

        <p v-if="error" class="text-center text-sm" style="color: var(--cd-danger);">{{ error }}</p>

        <button type="submit" :disabled="loading || selectedMembers.length === 0" class="w-full btn btn-primary py-4 text-lg disabled:opacity-50" style="box-shadow: 0 4px 20px rgba(233,69,96,0.4);">
          {{ loading ? '提交中...' : '提交记账（需群主审批）' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const groupId = route.params.groupId

const title = ref('')
const amount = ref('')
const paidBy = ref(userStore.user.id)
const remark = ref('')
const members = ref([])
const selectedMembers = ref([])
const loading = ref(false)
const error = ref('')

const allMembers = computed(() => [
  { id: userStore.user.id, nickname: userStore.user.nickname },
  ...members.value.filter(m => m.id !== userStore.user.id)
])

const toggleAll = (e) => {
  selectedMembers.value = e.target.checked ? allMembers.value.map(m => m.id) : []
}

const fetchMembers = async () => {
  try {
    const res = await fetch(`/api/groups/${groupId}/members`)
    members.value = await res.json()
  } catch (e) {
    console.error('获取成员失败', e)
  }
}

const createBill = async () => {
  if (selectedMembers.value.length === 0) {
    error.value = '请至少选择一位分摊人员'
    return
  }
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/api/bills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        groupId, title: title.value, amount: parseFloat(amount.value),
        paidBy: paidBy.value, splitType: 'equal',
        participants: selectedMembers.value, remark: remark.value,
        createdBy: userStore.user.id
      })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || '提交失败')
    alert('记账已提交，等待群主审批')
    router.push(`/bills/${groupId}`)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchMembers)
</script>
