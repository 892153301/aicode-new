<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">记账审批</h1>
      <div class="w-10"></div>
    </header>

    <div class="p-4 pb-24">
      <!-- 标签切换 -->
      <div class="flex gap-2 mb-4 p-1 rounded-xl" style="background: rgba(15,52,96,0.6);">
        <button @click="activeTab = 'pending'" class="flex-1 py-2 rounded-lg font-medium transition-all" :class="activeTab === 'pending' ? 'text-white' : ''" :style="activeTab === 'pending' ? { background: 'var(--cd-accent)' } : { color: 'var(--cd-text-muted)' }">
          待审批 ({{ pendingBills.length }})
        </button>
        <button @click="activeTab = 'processed'" class="flex-1 py-2 rounded-lg font-medium transition-all" :class="activeTab === 'processed' ? 'text-white' : ''" :style="activeTab === 'processed' ? { background: 'var(--cd-accent)' } : { color: 'var(--cd-text-muted)' }">
          已处理
        </button>
      </div>

      <!-- 待审批列表 -->
      <div v-if="activeTab === 'pending'">
        <div v-if="loading" class="text-center py-12">
          <div class="inline-block w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style="border-color: var(--cd-accent) transparent transparent transparent;"></div>
          <p class="mt-3" style="color: var(--cd-text-muted);">加载中...</p>
        </div>
        
        <div v-else-if="pendingBills.length === 0" class="text-center py-16">
          <div class="text-6xl mb-4 opacity-30">✅</div>
          <p style="color: var(--cd-text-muted);">没有待审批的记账</p>
        </div>

        <div v-else class="space-y-3">
          <div v-for="bill in pendingBills" :key="bill.id" class="rounded-2xl p-4 relative overflow-hidden" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
            <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
            <div class="relative z-10">
              <div class="mb-3">
                <h3 class="font-semibold text-lg text-white">{{ bill.title }}</h3>
                <p class="text-sm" style="color: var(--cd-text-muted);">{{ bill.creator_name }} · {{ formatDate(bill.created_at) }}</p>
              </div>
              <p class="text-2xl font-bold mb-4" style="color: var(--cd-accent);">¥{{ bill.amount.toFixed(2) }}</p>
              <div class="flex gap-3">
                <button @click="approve(bill.id)" class="flex-1 py-3 rounded-xl font-medium text-white transition-all hover:opacity-90" style="background: linear-gradient(135deg, #4bb34b, #2e7d32);">
                  ✓ 通过
                </button>
                <button @click="reject(bill.id)" class="flex-1 py-3 rounded-xl font-medium text-white transition-all hover:opacity-90" style="background: linear-gradient(135deg, #e94560, #c62828);">
                  ✗ 驳回
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 已处理列表 -->
      <div v-else>
        <div v-if="processedBills.length === 0" class="text-center py-16" style="color: var(--cd-text-muted);">
          暂无已处理的记账
        </div>
        <div v-else class="space-y-3">
          <div v-for="bill in processedBills" :key="bill.id" class="rounded-2xl p-4 relative overflow-hidden opacity-70" style="background: rgba(15,52,96,0.4); border: 1px solid rgba(255,255,255,0.05);">
            <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
            <div class="relative z-10 flex items-start justify-between">
              <div>
                <h3 class="font-medium text-white">{{ bill.title }}</h3>
                <p class="text-sm" style="color: var(--cd-text-muted);">{{ bill.creator_name }}</p>
              </div>
              <span class="text-xs px-2 py-1 rounded-full" :style="{ background: bill.status === 'approved' ? 'rgba(75,179,75,0.3)' : 'rgba(229,57,53,0.3)', color: bill.status === 'approved' ? '#4bb34b' : '#ff6b6b' }">
                {{ bill.status === 'approved' ? '已通过' : '已驳回' }}
              </span>
            </div>
            <p class="text-xl font-bold mt-2" style="color: var(--cd-accent);">¥{{ bill.amount.toFixed(2) }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 驳回原因弹窗 -->
    <div v-if="showRejectModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" style="background: rgba(0,0,0,0.8);" @click="showRejectModal = false">
      <div class="rounded-2xl p-5 w-full max-w-sm relative overflow-hidden" style="background: var(--cd-secondary); border: 1px solid rgba(255,255,255,0.1);" @click.stop>
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10">
          <h3 class="font-semibold text-white mb-4">填写驳回原因</h3>
          <textarea v-model="rejectReason" rows="3" placeholder="请输入原因..." class="!rounded-xl"></textarea>
          <div class="flex gap-3 mt-4">
            <button @click="showRejectModal = false" class="flex-1 py-3 rounded-xl font-medium" style="background: rgba(255,255,255,0.1); color: var(--cd-text-secondary);">取消</button>
            <button @click="confirmReject" class="flex-1 py-3 rounded-xl font-medium text-white" style="background: var(--cd-danger);">确认</button>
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

const activeTab = ref('pending')
const pendingBills = ref([])
const processedBills = ref([])
const loading = ref(false)
const showRejectModal = ref(false)
const rejectReason = ref('')
const currentBillId = ref(null)

const fetchBills = async () => {
  loading.value = true
  try {
    const res = await fetch(`/api/bills/${groupId}`)
    const allBills = await res.json()
    pendingBills.value = allBills.filter(b => b.status === 'pending')
    processedBills.value = allBills.filter(b => b.status !== 'pending')
  } catch (e) {
    console.error('获取记账失败', e)
  } finally {
    loading.value = false
  }
}

const formatDate = (iso) => new Date(iso).toLocaleDateString('zh-CN')

const approve = async (billId) => {
  try {
    const res = await fetch(`/api/bills/${billId}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'approve', operatorId: userStore.user.id })
    })
    if (res.ok) fetchBills()
  } catch (e) {
    alert('审批失败')
  }
}

const reject = (billId) => {
  currentBillId.value = billId
  rejectReason.value = ''
  showRejectModal.value = true
}

const confirmReject = async () => {
  try {
    const res = await fetch(`/api/bills/${currentBillId.value}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reject', operatorId: userStore.user.id, reason: rejectReason.value })
    })
    if (res.ok) { showRejectModal.value = false; fetchBills() }
  } catch (e) {
    alert('驳回失败')
  }
}

onMounted(fetchBills)
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg); } }
.animate-spin { animation: spin 1s linear infinite; }
</style>
