<template>
  <div class="min-h-screen flex flex-col relative">
    <!-- 聊天背景图片 -->
    <div class="fixed inset-0 z-0" style="background-image: url('/bg.png'); background-size: cover; background-position: center;"></div>
    
    <!-- 顶部导航 -->
    <header class="page-header relative z-20" style="padding: 12px 16px;">
      <button @click="$router.back()" class="p-2 rounded-xl hover:bg-white/5 transition-colors">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div class="flex-1 min-w-0 text-center">
        <h1 class="text-lg font-bold text-white">出游搭子</h1>
        <p class="text-xs" style="color: var(--cd-text-muted);">{{ members.length }} 位搭子在线</p>
      </div>
      <button @click="showMenu = !showMenu" class="p-2 rounded-xl hover:bg-white/5 transition-colors relative">
        <svg class="w-6 h-6" style="color: var(--cd-text-secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
        </svg>
      </button>
    </header>

    <!-- 菜单弹窗 -->
    <div v-if="showMenu" class="absolute right-4 top-16 rounded-2xl py-2 z-50 min-w-[200px] shadow-2xl" style="background: var(--cd-card); border: 1px solid rgba(255,255,255,0.05);">
      <button @click="goToAnnouncements" class="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-3 transition-colors text-white">
        <span>📢</span> 群公告
      </button>
      <button @click="goToPolls" class="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-3 transition-colors text-white">
        <span>🗳️</span> 投票
      </button>
      <button @click="goToMembers" class="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-3 transition-colors text-white">
        <span>👥</span> 成员
      </button>
      <button @click="goToBills" class="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-3 transition-colors text-white">
        <span>💰</span> 群账本
      </button>
      <button v-if="isOwner" @click="goToApprovals" class="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-3 transition-colors text-white">
        <span>📋</span> 审批
        <span v-if="pendingCount > 0" class="ml-auto rounded-full text-xs px-2 py-0.5" style="background: var(--cd-danger);">
          {{ pendingCount }}
        </span>
      </button>
      <div class="my-1 mx-4" style="border-top: 1px solid rgba(255,255,255,0.05);"></div>
      <button @click="showInviteCode = true" class="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-3 transition-colors text-white">
        <span>🔗</span> 邀请好友
      </button>
    </div>

    <!-- 邀请链接弹窗 -->
    <div v-if="showInviteCode" class="fixed inset-0 flex items-center justify-center z-50" style="background: rgba(0,0,0,0.8);" @click="showInviteCode = false">
      <div class="rounded-2xl p-6 m-4 max-w-sm w-full" style="background: var(--cd-secondary); border: 1px solid rgba(255,255,255,0.1);" @click.stop>
        <h3 class="font-semibold mb-4 text-center text-white text-xl">邀请好友</h3>
        <div class="rounded-xl p-4 mb-4" style="background: var(--cd-primary);">
          <p class="text-sm mb-2" style="color: var(--cd-text-muted);">分享此链接给好友</p>
          <p class="text-sm break-all p-3 rounded-lg bg-black/30" style="color: var(--cd-accent);">{{ inviteLink }}</p>
        </div>
        <button @click="copyInviteLink" class="w-full btn btn-primary py-3">
          {{ copied ? '✓ 已复制' : '复制邀请链接' }}
        </button>
      </div>
    </div>

    <!-- 编辑公告弹窗 -->
    <div v-if="showEditAnnouncement" class="fixed inset-0 flex items-center justify-center z-50 p-4" style="background: rgba(0,0,0,0.8);" @click="showEditAnnouncement = false">
      <div class="rounded-2xl p-5 w-full max-w-md relative overflow-hidden" style="background: var(--cd-secondary); border: 1px solid rgba(255,255,255,0.1);" @click.stop>
        <div class="absolute inset-0 opacity-10" style="background-image: url('/bg.png'); background-size: cover;"></div>
        <div class="relative z-10">
          <h3 class="font-semibold text-white text-xl mb-4">编辑公告</h3>
          <input v-model="editForm.title" type="text" placeholder="公告标题" class="!rounded-xl mb-3" />
          <textarea v-model="editForm.content" rows="4" placeholder="公告内容..." class="!rounded-xl"></textarea>
          <div class="flex gap-3 mt-4">
            <button @click="showEditAnnouncement = false" class="flex-1 py-3 rounded-xl font-medium" style="background: rgba(255,255,255,0.1); color: var(--cd-text-secondary);">取消</button>
            <button @click="saveAnnouncement" class="flex-1 py-3 rounded-xl font-medium text-white" style="background: var(--cd-accent);">保存</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 置顶公告 -->
    <div v-if="pinnedAnnouncement" class="px-4 pt-3 pb-1 relative z-10">
      <div class="rounded-xl p-3 flex items-start gap-2" style="background: rgba(255, 214, 0, 0.15); border: 1px solid rgba(255, 214, 0, 0.3);">
        <span class="text-lg">📌</span>
        <div class="flex-1">
          <p class="font-bold text-white text-sm">{{ pinnedAnnouncement.title }}</p>
          <p class="text-xs mt-1 text-white">{{ pinnedAnnouncement.content }}</p>
        </div>
        <button v-if="isOwner" @click="editAnnouncement" class="p-1 rounded hover:bg-white/20 transition-colors" style="color: white;">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 消息列表 -->
    <div ref="messageContainer" class="flex-1 overflow-y-auto p-4 space-y-4 relative z-10">
      <div v-if="messages.length === 0" class="text-center py-12" style="color: var(--cd-text-muted);">
        <div class="text-6xl mb-4 opacity-30">👋</div>
        <p>开始聊天，规划成都之旅！</p>
      </div>
      
      <div v-for="msg in messages" :key="msg.id" class="flex gap-3" :class="msg.sender_id === userStore.user.id ? 'flex-row-reverse' : ''">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style="background: linear-gradient(135deg, #e94560 0%, #ff6b6b 100%);">
          {{ msg.sender_name?.charAt(0) }}
        </div>
        <div class="max-w-[75%]">
          <p class="text-xs mb-1 px-1" style="color: var(--cd-text-muted);">{{ msg.sender_name }}</p>
          <div class="rounded-2xl px-4 py-3 shadow-lg" :class="msg.sender_id === userStore.user.id ? 'message-own' : 'message-other'">
            <!-- 文字消息 -->
            <p v-if="msg.type === 'text'" class="text-white">{{ msg.content }}</p>
            <!-- 图片消息 -->
            <img 
              v-else-if="msg.type === 'image'" 
              :src="msg.content" 
              class="max-w-[200px] rounded-lg cursor-pointer"
              @click="previewImage(msg.content)"
            />
            <!-- 语音消息 -->
            <div v-else-if="msg.type === 'voice'" class="flex items-center gap-3 cursor-pointer min-w-[140px]" @click="playVoice(msg.content)">
              <div class="w-8 h-8 rounded-full flex items-center justify-center" style="background: rgba(255,255,255,0.2);">
                <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                  <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                </svg>
              </div>
              <div class="flex-1">
                <div class="h-1 rounded-full overflow-hidden" style="background: rgba(255,255,255,0.2);">
                  <div class="h-full rounded-full bg-white" style="width: 60%;"></div>
                </div>
              </div>
              <span class="text-sm text-white">{{ msg.duration || '3"' }}</span>
            </div>
            <!-- 位置消息 -->
            <div v-else-if="msg.type === 'location'" class="cursor-pointer min-w-[200px]" @click="openLocation(msg.content)">
              <div class="rounded-lg p-3 mb-2" style="background: rgba(233, 69, 96, 0.2);">
                <p class="font-medium flex items-center gap-2" style="color: #ff6b6b;">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {{ msg.content.name }}
                </p>
                <p class="text-sm mt-1" style="color: var(--cd-text-muted);">{{ msg.content.address }}</p>
              </div>
            </div>
          </div>
          <p class="text-xs mt-1 px-1" style="color: var(--cd-text-muted);">{{ formatTime(msg.created_at) }}</p>
        </div>
      </div>
    </div>

    <!-- 图片预览弹窗 -->
    <div v-if="previewUrl" class="fixed inset-0 flex items-center justify-center z-50" style="background: rgba(0,0,0,0.95);" @click="previewUrl = null">
      <img :src="previewUrl" class="max-w-full max-h-full p-4" @click.stop />
      <button class="absolute top-4 right-4 text-white text-3xl hover:opacity-70">&times;</button>
    </div>

    <!-- + 号功能菜单 -->
    <div v-if="showPlusMenu" class="absolute bottom-20 left-4 z-50 rounded-2xl p-3 shadow-2xl" style="background: var(--cd-card); border: 1px solid rgba(255,255,255,0.05);">
      <div class="grid grid-cols-4 gap-3 p-2">
        <button @click="toggleEmojiPanel" class="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/5 transition-colors">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style="background: linear-gradient(135deg, #ffd600 0%, #ffaa00 100%);">😀</div>
          <span class="text-xs" style="color: var(--cd-text-muted);">表情</span>
        </button>
        <button @click="triggerImageUpload" class="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/5 transition-colors">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style="background: linear-gradient(135deg, #4bb34b 0%, #2e7d32 100%);">📷</div>
          <span class="text-xs" style="color: var(--cd-text-muted);">图片</span>
        </button>
        <button @click="startVoiceMode" class="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/5 transition-colors">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style="background: linear-gradient(135deg, #e94560 0%, #c62828 100%);">🎤</div>
          <span class="text-xs" style="color: var(--cd-text-muted);">语音</span>
        </button>
        <button @click="sendLocation" class="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/5 transition-colors">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style="background: linear-gradient(135deg, #5ab3f5 0%, #1976d2 100%);">📍</div>
          <span class="text-xs" style="color: var(--cd-text-muted);">位置</span>
        </button>
      </div>
    </div>

    <!-- 表情面板 -->
    <div v-if="showEmojiPanel" class="p-4 relative z-20" style="background: var(--cd-secondary); border-top: 1px solid rgba(255,255,255,0.05);">
      <div class="grid grid-cols-8 gap-2">
        <button 
          v-for="emoji in emojis" 
          :key="emoji"
          @click="insertEmoji(emoji)"
          class="text-2xl hover:bg-white/10 rounded-lg p-2 transition-colors"
        >
          {{ emoji }}
        </button>
      </div>
    </div>

    <!-- 语音录制面板 -->
    <div v-if="isRecording" class="p-6 text-center relative z-20" style="background: var(--cd-secondary); border-top: 1px solid rgba(255,255,255,0.05);">
      <div class="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center animate-pulse" style="background: var(--cd-danger);">
        <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      </div>
      <p class="text-lg font-bold" style="color: var(--cd-danger);">正在录音 {{ recordingTime }}s</p>
      <p class="text-sm mt-1" style="color: var(--cd-text-muted);">松开发送</p>
    </div>

    <!-- 错误提醒 -->
    <div v-if="errorMessage" class="px-4 py-2 relative z-20 text-center" style="background: rgba(229, 57, 53, 0.2);">
      <p class="text-sm text-white font-medium">{{ errorMessage }}</p>
    </div>

    <!-- 输入框 -->
    <div class="px-3 py-3 relative z-20" style="background: var(--cd-primary); border-top: 1px solid rgba(255,255,255,0.05);">
      <div class="flex gap-2 items-end">
        <!-- + 按钮 -->
        <button 
          @click="showPlusMenu = !showPlusMenu; showEmojiPanel = false"
          class="w-11 h-11 rounded-xl flex items-center justify-center transition-all"
          :class="showPlusMenu ? 'bg-white/20' : 'hover:bg-white/5'"
          style="color: var(--cd-text-secondary);"
        >
          <svg class="w-6 h-6 transition-transform duration-200" :class="showPlusMenu ? 'rotate-45' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
        </button>
        
        <input
          v-model="newMessage"
          @keyup.enter="sendMessage"
          type="text"
          placeholder="输入消息..."
          class="flex-1 !rounded-xl !py-3"
        />
        
        <button 
          @click="sendMessage"
          :disabled="!newMessage.trim() || uploading"
          class="w-11 h-11 rounded-xl flex items-center justify-center transition-all disabled:opacity-30"
          :class="newMessage.trim() ? 'hover:bg-white/10' : ''"
          style="color: var(--cd-accent);"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 隐藏的文件输入 -->
    <input 
      ref="imageInput"
      type="file" 
      accept="image/*" 
      class="hidden" 
      @change="handleImageUpload"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { io } from 'socket.io-client'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const groupId = route.params.id

const groupInfo = ref({})
const members = ref([])
const messages = ref([])
const newMessage = ref('')
const showMenu = ref(false)
const showInviteCode = ref(false)
const showPlusMenu = ref(false)
const showEmojiPanel = ref(false)
const copied = ref(false)
const pendingCount = ref(0)
const isOwner = ref(false)
const messageContainer = ref(null)
const uploading = ref(false)
const previewUrl = ref(null)
const isRecording = ref(false)
const recordingTime = ref(0)
const imageInput = ref(null)
const pinnedAnnouncement = ref(null)
const showEditAnnouncement = ref(false)
const editForm = ref({ title: '', content: '' })
const errorMessage = ref('')

const emojis = ['😀','😂','🥰','😍','🤔','😎','😭','😡','👍','👎','🙏','💪','🔥','❤️','🎉','✨','💰','🍔','🍺','☕','🌹','🎁','🎵','⚽','🏀','🚗','✈️','🏠','💼','📱']

let socket = null
let recordingInterval = null
let mediaRecorder = null

const fetchGroupInfo = async () => {
  const res = await fetch(`/api/groups/detail/${groupId}`)
  groupInfo.value = await res.json()
  isOwner.value = groupInfo.value.owner_id === userStore.user.id
}

const fetchMembers = async () => {
  const res = await fetch(`/api/groups/${groupId}/members`)
  members.value = await res.json()
}

const fetchMessages = async () => {
  const res = await fetch(`/api/messages/${groupId}`)
  messages.value = await res.json()
  scrollToBottom()
}

const fetchPendingCount = async () => {
  if (!isOwner.value) return
  const res = await fetch(`/api/bills/pending/${groupId}`)
  const data = await res.json()
  pendingCount.value = data.length
}

const fetchPinnedAnnouncement = async () => {
  try {
    const res = await fetch(`/api/announcements/${groupId}`)
    const data = await res.json()
    pinnedAnnouncement.value = data.find(a => a.is_pinned === 1 || a.is_pinned === true) || null
  } catch (e) {
    console.error('获取公告失败', e)
  }
}

const editAnnouncement = () => {
  if (!pinnedAnnouncement.value) return
  editForm.value = {
    title: pinnedAnnouncement.value.title,
    content: pinnedAnnouncement.value.content
  }
  showEditAnnouncement.value = true
}

const saveAnnouncement = async () => {
  if (!editForm.value.title.trim() || !editForm.value.content.trim()) {
    alert('请填写完整信息')
    return
  }
  try {
    const res = await fetch(`/api/announcements/${pinnedAnnouncement.value.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editForm.value.title,
        content: editForm.value.content,
        operatorId: userStore.user.id
      })
    })
    if (res.ok) {
      showEditAnnouncement.value = false
      fetchPinnedAnnouncement()
    } else {
      alert('保存失败')
    }
  } catch (e) {
    alert('保存失败')
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messageContainer.value) {
      messageContainer.value.scrollTop = messageContainer.value.scrollHeight
    }
  })
}

const sendMessage = () => {
  if (!newMessage.value.trim()) return
  
  const content = newMessage.value.trim()
  
  // 检查连接状态
  if (!socket || !socket.connected) {
    errorMessage.value = '⚠️ 连接已断开，请刷新页面重试'
    setTimeout(() => errorMessage.value = '', 3000)
    return
  }
  
  // 清空输入框并关闭面板
  newMessage.value = ''
  showEmojiPanel.value = false
  showPlusMenu.value = false
  
  // 发送消息到服务器（不等待回调，依靠socket事件接收）
  socket.emit('send_message', {
    groupId,
    senderId: userStore.user.id,
    content: content,
    type: 'text'
  })
}

const insertEmoji = (emoji) => {
  newMessage.value += emoji
  showEmojiPanel.value = false
}

const toggleEmojiPanel = () => {
  showEmojiPanel.value = !showEmojiPanel.value
  showPlusMenu.value = false
}

const triggerImageUpload = () => {
  showPlusMenu.value = false
  imageInput.value?.click()
}

const startVoiceMode = () => {
  showPlusMenu.value = false
  startRecording()
}

const startRecording = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    mediaRecorder = new MediaRecorder(stream)
    const chunks = []
    
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data)
    }
    
    mediaRecorder.onstop = async () => {
      const duration = recordingTime.value
      socket.emit('send_message', {
        groupId,
        senderId: userStore.user.id,
        content: '[语音消息]',
        type: 'voice',
        duration: duration + '"'
      })
      stream.getTracks().forEach(track => track.stop())
      isRecording.value = false
    }
    
    mediaRecorder.start()
    isRecording.value = true
    recordingTime.value = 0
    
    recordingInterval = setInterval(() => {
      recordingTime.value++
      if (recordingTime.value >= 60) stopRecording()
    }, 1000)
  } catch (e) {
    alert('无法访问麦克风')
  }
}

const stopRecording = () => {
  if (mediaRecorder && isRecording.value) {
    mediaRecorder.stop()
    clearInterval(recordingInterval)
  }
}

const sendLocation = () => {
  showPlusMenu.value = false
  if (!navigator.geolocation) {
    alert('您的浏览器不支持定位')
    return
  }
  navigator.geolocation.getCurrentPosition(
    (position) => {
      socket.emit('send_message', {
        groupId,
        senderId: userStore.user.id,
        content: {
          name: '我的位置',
          address: `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`,
          lat: position.coords.latitude,
          lng: position.coords.longitude
        },
        type: 'location'
      })
    },
    () => alert('无法获取位置信息')
  )
}

const openLocation = (location) => {
  window.open(`https://maps.google.com/?q=${location.lat},${location.lng}`, '_blank')
}

const handleImageUpload = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('image', file)
    const res = await fetch('/api/upload', { method: 'POST', body: formData })
    const data = await res.json()
    if (data.success) {
      socket.emit('send_message', { groupId, senderId: userStore.user.id, content: data.url, type: 'image' })
    }
  } catch (e) {
    alert('图片发送失败')
  } finally {
    uploading.value = false
    e.target.value = ''
  }
}

const previewImage = (url) => previewUrl.value = url
const playVoice = (url) => console.log('播放语音:', url)
const formatTime = (iso) => new Date(iso).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })

// 邀请链接
const inviteLink = computed(() => {
  if (!groupInfo.value.invite_code) return ''
  const baseUrl = window.location.origin
  return `${baseUrl}/invite/${groupInfo.value.invite_code}`
})

const copyInviteLink = () => {
  navigator.clipboard.writeText(inviteLink.value)
  copied.value = true
  setTimeout(() => copied.value = false, 2000)
}
const goToAnnouncements = () => { showMenu.value = false; router.push(`/announcements/${groupId}`) }
const goToPolls = () => { showMenu.value = false; router.push(`/polls/${groupId}`) }
const goToMembers = () => { showMenu.value = false; router.push(`/members/${groupId}`) }
const goToBills = () => { showMenu.value = false; router.push(`/bills/${groupId}`) }
const goToApprovals = () => { showMenu.value = false; router.push(`/approvals/${groupId}`) }

onMounted(() => {
  fetchGroupInfo()
  fetchMembers()
  fetchMessages()
  fetchPendingCount()
  fetchPinnedAnnouncement()
  
  // 初始化 Socket.io 连接
  const socketUrl = window.location.hostname === 'localhost' ? 'http://localhost:3001' : undefined
  socket = io(socketUrl, {
    transports: ['websocket', 'polling']
  })
  
  socket.on('connect', () => {
    console.log('Socket 已连接')
    socket.emit('user_online', userStore.user.id)
    socket.emit('join_group', groupId)
  })
  
  socket.on('connect_error', (err) => {
    console.error('Socket 连接错误:', err)
  })
  
  socket.on('new_message', (message) => {
    // 如果消息已存在（通过临时ID），则不重复添加
    const exists = messages.value.find(m => m.id === message.id)
    if (!exists) {
      messages.value.push(message)
      scrollToBottom()
    }
  })
})

onUnmounted(() => {
  if (socket) { socket.emit('leave_group', groupId); socket.disconnect() }
  if (recordingInterval) clearInterval(recordingInterval)
})
</script>

<style scoped>
.message-own { background: var(--cd-accent); color: white; border-bottom-right-radius: 4px; }
.message-other { background: var(--cd-tertiary); color: white; border-bottom-left-radius: 4px; }
@keyframes pulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.1); opacity: 0.8; } }
.animate-pulse { animation: pulse 1s ease-in-out infinite; }
</style>
