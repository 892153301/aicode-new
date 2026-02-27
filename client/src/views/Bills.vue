<template>
  <div class="min-h-screen page-container">
    <header class="page-header">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="font-semibold text-white flex-1 text-center">群账本</h1>
      <div class="w-10"></div>
    </header>

    <!-- 总计卡片 -->
    <div class="p-4">
      <div class="rounded-2xl p-5 relative overflow-hidden" style="background: linear-gradient(135deg, rgba(233,69,96,0.9) 0%, rgba(255,107,107,0.9) 100%); box-shadow: 0 8px 32px rgba(233,69,96,0.3);">
        <div class="absolute inset-0 opacity-20" style="background-image: url('/bg.png'); background-size: cover; background-position: center;"></div>
        <div class="relative z-10">
          <h3 class="text-sm mb-1" style="color: rgba(255,255,255,0.8);">群账本总计</h3>
          <p class="text-4xl font-bold text-white">¥{{ totalAmount.toFixed(2) }}</p>
          <p class="text-sm mt-2" style="color: rgba(255,255,255,0.7);">共 {{ bills.length }} 笔记账</p>
        </div>
      </div>
    </div>

    <!-- 我的财务 -->
    <div class="px-4 mb-4">
      <div class="rounded-2xl p-4 relative overflow-hidden" style="background: rgba(15,52,96,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);">
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10">
          <h3 class="text-sm mb-4" style="color: var(--cd-text-secondary);">我的财务</h3>
          <div class="grid grid-cols-3 gap-3">
            <div class="rounded-xl p-3 text-center relative overflow-hidden" style="background: rgba(229,57,53,0.15);">
              <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
              <p class="text-lg font-bold relative z-10" style="color: #ff6b6b;">¥{{ stats.owe.toFixed(2) }}</p>
              <p class="text-xs mt-1 relative z-10" style="color: var(--cd-text-muted);">我应付</p>
            </div>
            <div class="rounded-xl p-3 text-center relative overflow-hidden" style="background: rgba(75,179,75,0.15);">
              <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
              <p class="text-lg font-bold relative z-10" style="color: #4bb34b;">¥{{ stats.owed.toFixed(2) }}</p>
              <p class="text-xs mt-1 relative z-10" style="color: var(--cd-text-muted);">我应收</p>
            </div>
            <div class="rounded-xl p-3 text-center relative overflow-hidden" :style="{ background: stats.net >= 0 ? 'rgba(75,179,75,0.15)' : 'rgba(229,57,53,0.15)' }">
              <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
              <p class="text-lg font-bold relative z-10" :style="{ color: stats.net >= 0 ? '#4bb34b' : '#ff6b6b' }">¥{{ Math.abs(stats.net).toFixed(2) }}</p>
              <p class="text-xs mt-1 relative z-10" style="color: var(--cd-text-muted);">{{ stats.net >= 0 ? '净应收' : '净应付' }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="px-4 mb-4 flex gap-3">
      <button @click="$router.push(`/create-bill/${groupId}`)" class="flex-1 btn btn-primary py-3" style="box-shadow: 0 4px 20px rgba(233,69,96,0.4);">
        + 记一笔
      </button>
      <button @click="showChat = !showChat" class="btn btn-secondary py-3 px-4" :class="{ 'bg-white/20': showChat }">
        💬 {{ showChat ? '关闭' : '讨论' }}
      </button>
      <button v-if="isOwner" @click="clearAllBills" class="btn btn-danger py-3 px-4">
        🗑️ 清空
      </button>
    </div>

    <!-- 聊天区域 -->
    <div v-if="showChat" class="px-4 mb-4">
      <div class="rounded-2xl overflow-hidden" style="background: rgba(15,52,96,0.8); border: 1px solid rgba(255,255,255,0.1);">
        <!-- 聊天记录 -->
        <div ref="chatContainer" class="p-3 h-48 overflow-y-auto space-y-2">
          <div v-if="chatMessages.length === 0" class="text-center py-8" style="color: var(--cd-text-muted);">
            <p>开始讨论记账事宜...</p>
          </div>
          <div v-for="msg in chatMessages" :key="msg.id" class="text-sm">
            <span class="font-medium" style="color: var(--cd-accent);">{{ msg.sender_name }}:</span>
            <span class="text-white">{{ msg.content }}</span>
            <span class="text-xs ml-1" style="color: var(--cd-text-muted);">{{ formatTime(msg.created_at) }}</span>
          </div>
        </div>
        <!-- 输入框 -->
        <div class="p-2 flex gap-2" style="border-top: 1px solid rgba(255,255,255,0.05);">
          <input v-model="chatInput" @keyup.enter="sendChatMessage" type="text" placeholder="说点什么..." class="flex-1 !py-2 !text-sm" />
          <button @click="sendChatMessage" class="btn btn-primary px-4 py-2 text-sm">发送</button>
        </div>
      </div>
    </div>

    <!-- 记账明细列表 -->
    <div class="px-4 pb-24">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-sm font-medium" style="color: var(--cd-text-secondary);">记账明细</h2>
        <span class="text-xs" style="color: var(--cd-text-muted);">按时间倒序</span>
      </div>
      
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style="border-color: var(--cd-accent) transparent transparent transparent;"></div>
        <p class="mt-3" style="color: var(--cd-text-muted);">加载中...</p>
      </div>
      
      <div v-else-if="bills.length === 0" class="text-center py-16">
        <div class="text-7xl mb-6 opacity-30">💰</div>
        <p class="text-lg mb-2" style="color: var(--cd-text-secondary);">暂无记账记录</p>
        <p class="text-sm mb-6" style="color: var(--cd-text-muted);">记一笔出游开销吧</p>
      </div>

      <div v-else class="space-y-3">
        <div 
          v-for="bill in bills" 
          :key="bill.id"
          class="rounded-2xl p-4 relative overflow-hidden"
          style="background: rgba(15,52,96,0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05);"
        >
          <div class="absolute inset-0 opacity-15" style="background-image: url('/bg.png'); background-size: cover; background-position: center;"></div>
          <div class="relative z-10">
            <div class="flex items-start justify-between mb-3">
              <div class="flex-1 min-w-0">
                <h3 class="font-semibold text-lg truncate text-white">{{ bill.title }}</h3>
                <p class="text-sm mt-1" style="color: var(--cd-text-muted);">记账人：{{ bill.creator_name }}</p>
              </div>
              <div class="text-right ml-4">
                <p class="text-xl font-bold" style="color: var(--cd-accent);">¥{{ bill.amount.toFixed(2) }}</p>
                <span 
                  class="text-xs px-2 py-0.5 rounded-full"
                  :style="{
                    background: bill.status === 'pending' ? 'rgba(255,214,0,0.2)' : bill.status === 'approved' ? 'rgba(75,179,75,0.2)' : 'rgba(229,57,53,0.2)',
                    color: bill.status === 'pending' ? '#ffd600' : bill.status === 'approved' ? '#4bb34b' : '#ff6b6b'
                  }"
                >
                  {{ bill.status === 'pending' ? '待审批' : bill.status === 'approved' ? '已通过' : '已驳回' }}
                </span>
              </div>
            </div>
            <div class="flex items-center justify-between text-sm pt-3" style="border-top: 1px solid rgba(255,255,255,0.05); color: var(--cd-text-muted);">
              <span>💳 {{ bill.payer_name }} 付款</span>
              <div class="flex items-center gap-3">
                <span>{{ formatDate(bill.created_at) }}</span>
                <!-- 撤销按钮 - 仅发起人可见且状态为pending -->
                <button 
                  v-if="bill.created_by === userStore.user.id && bill.status === 'pending'"
                  @click="revokeBill(bill.id)"
                  class="text-xs px-2 py-1 rounded" 
                  style="color: #ff6b6b; background: rgba(229,57,53,0.2);"
                >
                  撤销
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'
import { io } from 'socket.io-client'

const route = useRoute()
const userStore = useUserStore()
const groupId = route.params.groupId

const bills = ref([])
const stats = ref({ owe: 0, owed: 0, net: 0 })
const loading = ref(false)
const showChat = ref(false)
const chatInput = ref('')
const chatMessages = ref([])
const chatContainer = ref(null)
const isOwner = ref(false)

let socket = null

const fetchGroupInfo = async () => {
  try {
    const res = await fetch(`/api/groups/detail/${groupId}`)
    const group = await res.json()
    isOwner.value = group.owner_id === userStore.user.id
  } catch (e) {
    console.error('获取群组信息失败', e)
  }
}

const totalAmount = computed(() => bills.value.filter(b => b.status === 'approved').reduce((sum, b) => sum + b.amount, 0))

const fetchBills = async () => {
  loading.value = true
  try {
    const res = await fetch(`/api/bills/${groupId}`)
    bills.value = await res.json()
  } catch (e) {
    console.error('获取记账失败', e)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const res = await fetch(`/api/bills/stats/${groupId}/${userStore.user.id}`)
    stats.value = await res.json()
  } catch (e) {
    console.error('获取统计失败', e)
  }
}

const revokeBill = async (billId) => {
  if (!confirm('确定要撤销这笔记账吗？')) return
  
  try {
    const res = await fetch(`/api/bills/${billId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: userStore.user.id })
    })
    
    if (res.ok) {
      alert('撤销成功')
      fetchBills()
      fetchStats()
    } else {
      const data = await res.json()
      alert(data.error || '撤销失败')
    }
  } catch (e) {
    alert('撤销失败')
  }
}

// 清空所有记账（仅群主）
const clearAllBills = async () => {
  if (!confirm('⚠️ 警告：确定要清空所有记账记录吗？\n此操作不可恢复！')) return
  if (!confirm('再次确认：真的要清空所有记账吗？')) return
  
  try {
    const res = await fetch(`/api/bills/clear/${groupId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: userStore.user.id })
    })
    
    if (res.ok) {
      const data = await res.json()
      alert(`已清空 ${data.deletedCount} 笔记账`)
      fetchBills()
      fetchStats()
    } else {
      const data = await res.json()
      alert(data.error || '清空失败')
    }
  } catch (e) {
    alert('清空失败')
  }
}

// 聊天功能
const scrollChatToBottom = () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

const sendChatMessage = () => {
  if (!chatInput.value.trim()) return
  if (!socket || !socket.connected) {
    alert('连接已断开')
    return
  }
  
  socket.emit('send_message', {
    groupId,
    senderId: userStore.user.id,
    content: chatInput.value.trim(),
    type: 'text'
  })
  
  chatInput.value = ''
}

const formatDate = (iso) => {
  const date = new Date(iso)
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const formatTime = (iso) => {
  const date = new Date(iso)
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  fetchBills()
  fetchStats()
  fetchGroupInfo()
  
  // 初始化聊天Socket
  const socketUrl = window.location.hostname === 'localhost' ? 'http://localhost:3001' : undefined
  socket = io(socketUrl, { transports: ['websocket', 'polling'] })
  
  socket.on('connect', () => {
    socket.emit('user_online', userStore.user.id)
    socket.emit('join_group', groupId)
  })
  
  socket.on('new_message', (message) => {
    chatMessages.value.push(message)
    scrollChatToBottom()
  })
  
  // 加载历史消息
  fetch(`/api/messages/${groupId}`).then(res => res.json()).then(data => {
    chatMessages.value = data.slice(-50) // 只显示最近50条
  })
})

onUnmounted(() => {
  if (socket) {
    socket.emit('leave_group', groupId)
    socket.disconnect()
  }
})
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg); } }
.animate-spin { animation: spin 1s linear infinite; }
</style>
