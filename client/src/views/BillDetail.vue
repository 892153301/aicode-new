<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">记账详情</h1>
      <div class="w-10"></div>
    </header>

    <div v-if="loading" class="p-8 text-center" style="color: var(--cd-text-muted);">
      <div class="inline-block w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style="border-color: var(--cd-accent) transparent transparent transparent;"></div>
      <p class="mt-3">加载中...</p>
    </div>

    <div v-else-if="bill" class="p-4 pb-24">
      <!-- 状态卡片 -->
      <div class="rounded-2xl p-5 relative overflow-hidden mb-4" :style="{ background: bill.status === 'approved' ? 'rgba(75,179,75,0.2)' : bill.status === 'rejected' ? 'rgba(229,57,53,0.2)' : 'rgba(255,214,0,0.15)' }">
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-bold text-white">{{ bill.title }}</h2>
            <span class="px-3 py-1 rounded-full text-sm font-medium" :style="{ background: bill.status === 'approved' ? 'rgba(75,179,75,0.3)' : bill.status === 'rejected' ? 'rgba(229,57,53,0.3)' : 'rgba(255,214,0,0.3)', color: bill.status === 'approved' ? '#4bb34b' : bill.status === 'rejected' ? '#ff6b6b' : '#ffd600' }">
              {{ bill.status === 'pending' ? '待审批' : bill.status === 'approved' ? '已通过' : '已驳回' }}
            </span>
          </div>
          <p class="text-4xl font-bold mb-4" style="color: var(--cd-accent);">¥{{ bill.amount.toFixed(2) }}</p>
          <div class="space-y-2 text-sm" style="color: var(--cd-text-secondary);">
            <p><span style="color: var(--cd-text-muted);">付款人：</span>{{ bill.payer_name }}</p>
            <p><span style="color: var(--cd-text-muted);">发起人：</span>{{ bill.creator_name }}</p>
            <p><span style="color: var(--cd-text-muted);">时间：</span>{{ formatDate(bill.created_at) }}</p>
            <p v-if="bill.remark"><span style="color: var(--cd-text-muted);">备注：</span>{{ bill.remark }}</p>
          </div>
          <div v-if="bill.status === 'rejected' && bill.reject_reason" class="mt-4 p-3 rounded-xl" style="background: rgba(229,57,53,0.2);">
            <p class="text-sm" style="color: #ff6b6b;"><span class="font-medium">驳回原因：</span>{{ bill.reject_reason }}</p>
          </div>
        </div>
      </div>

      <!-- 分摊明细 -->
      <div class="rounded-2xl p-4 relative overflow-hidden" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10">
          <h3 class="font-semibold text-white mb-4">分摊明细</h3>
          <div class="space-y-3">
            <div v-for="split in bill.splits" :key="split.user_id" class="flex items-center justify-between p-3 rounded-xl" style="background: rgba(255,255,255,0.03);">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold" style="background: linear-gradient(135deg, #e94560, #ff6b6b);">
                  {{ split.nickname?.charAt(0) }}
                </div>
                <span class="text-white">{{ split.nickname }}</span>
              </div>
              <span class="font-bold" style="color: var(--cd-accent);">¥{{ split.amount.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="p-8 text-center" style="color: var(--cd-text-muted);">
      记账不存在
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const billId = route.params.billId

const bill = ref(null)
const loading = ref(true)

const fetchBillDetail = async () => {
  try {
    const res = await fetch(`/api/bills/detail/${billId}`)
    bill.value = await res.json()
  } catch (e) {
    console.error('获取记账详情失败', e)
  } finally {
    loading.value = false
  }
}

const formatDate = (iso) => new Date(iso).toLocaleString('zh-CN')

onMounted(fetchBillDetail)
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg); } }
.animate-spin { animation: spin 1s linear infinite; }
</style>
