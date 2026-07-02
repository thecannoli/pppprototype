<template>
  <div class="room" v-if="circle">
    <!-- Room header -->
    <div class="room-header">
      <div class="room-header-left">
        <button class="back-btn" @click="router.push('/circles')">← Leave</button>
        <div class="room-info">
          <div class="room-dot" :style="{ background: typeConf.color }" />
          <div>
            <div class="room-title">{{ circle.title }}</div>
            <div class="room-meta">
              <span class="badge" :class="typeConf.cls">{{ circle.type }}</span>
              <span class="room-coach">Hosted by {{ circle.coach }}</span>
              <span class="room-time">{{ circle.timeStarting }} – {{ circle.timeEnding }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="room-header-right">
        <div class="rec-indicator">
          <span class="rec-dot" />
          <span>LIVE</span>
        </div>
        <div class="room-time-live">{{ currentTime }}</div>
      </div>
    </div>

    <!-- Video grid -->
    <div class="room-body">
      <div class="video-grid" :class="`grid-${participants.length}`">
        <div
          v-for="(p, idx) in participants"
          :key="p.id"
          class="video-tile"
          :class="{ speaking: p.speaking, host: p.role === 'coach', 'video-off': p.videoOff }"
          :style="tileGradient(idx)"
        >
          <!-- Animated video simulation -->
          <div class="tile-video-bg" />

          <!-- Speaking ring -->
          <div v-if="p.speaking" class="speaking-ring" />

          <!-- Video-off overlay -->
          <div v-if="p.videoOff" class="video-off-overlay">
            <div class="avatar-tile" :style="{ background: avatarColor(p.name) }">
              {{ initials(p.name) }}
            </div>
          </div>

          <!-- Participant info bar -->
          <div class="tile-bar">
            <div class="tile-name">
              <span v-if="p.role === 'coach'" class="host-star">✦</span>
              {{ p.name }}
            </div>
            <div class="tile-icons">
              <span v-if="p.muted" class="tile-icon muted">🔇</span>
              <span v-if="p.videoOff" class="tile-icon">📷</span>
              <span v-if="p.speaking && !p.muted" class="tile-icon speaking-wave">〜</span>
            </div>
          </div>

          <!-- Empty slot -->
          <div v-if="p.id < 0" class="empty-tile">
            <div class="empty-ring" />
            <span>Open spot</span>
          </div>
        </div>

        <!-- Fill remaining spots with empty tiles -->
        <div
          v-for="i in emptySlots"
          :key="`empty-${i}`"
          class="video-tile empty-slot"
        >
          <div class="empty-tile">
            <div class="empty-ring" />
            <span>Open spot</span>
          </div>
        </div>
      </div>

      <!-- Right panel: chat -->
      <div class="room-sidebar" :class="{ open: chatOpen }">
        <div class="sidebar-header">
          <h4>Circle Chat</h4>
          <button class="close-panel" @click="chatOpen = false">✕</button>
        </div>
        <div class="chat-messages" ref="chatEl">
          <div class="chat-msg" v-for="(msg, i) in messages" :key="i" :class="{ own: msg.own }">
            <div class="msg-avatar" :style="{ background: avatarColor(msg.sender) }">{{ initials(msg.sender) }}</div>
            <div class="msg-body">
              <div class="msg-sender">{{ msg.sender }}</div>
              <div class="msg-text">{{ msg.text }}</div>
            </div>
          </div>
        </div>
        <form class="chat-input-row" @submit.prevent="sendMessage">
          <input v-model="chatInput" class="chat-input" placeholder="Message the group…" />
          <button type="submit" class="send-btn">↑</button>
        </form>
      </div>
    </div>

    <!-- Controls bar -->
    <div class="controls-bar">
      <div class="controls-left">
        <div class="ctrl-info">
          <div class="ctrl-dot" :style="{ background: typeConf.color }" />
          <span>{{ circle.focus }}</span>
        </div>
      </div>

      <div class="controls-center">
        <button class="ctrl-btn" :class="{ active: muted }" @click="muted = !muted" title="Mute/Unmute">
          <span>{{ muted ? '🔇' : '🎙' }}</span>
          <span class="ctrl-label">{{ muted ? 'Unmute' : 'Mute' }}</span>
        </button>
        <button class="ctrl-btn" :class="{ active: cameraOff }" @click="cameraOff = !cameraOff" title="Camera">
          <span>{{ cameraOff ? '📷' : '📹' }}</span>
          <span class="ctrl-label">Camera</span>
        </button>
        <button class="ctrl-btn" :class="{ active: sharing }" @click="sharing = !sharing" title="Share Screen">
          <span>{{ sharing ? '🖥' : '🖥' }}</span>
          <span class="ctrl-label">Share</span>
        </button>
        <button class="ctrl-btn" @click="chatOpen = !chatOpen" title="Chat" :class="{ active: chatOpen }">
          <span>💬</span>
          <span class="ctrl-label">Chat</span>
        </button>
        <button class="ctrl-btn" @click="showParticipants = !showParticipants" title="Participants">
          <span>👥</span>
          <span class="ctrl-label">{{ participants.length }}/{{ circle.spotsLimit }}</span>
        </button>
      </div>

      <div class="controls-right">
        <button class="leave-btn" @click="router.push('/circles')">Leave Circle</button>
      </div>
    </div>
  </div>

  <div v-else class="room-404">
    <h2>Circle not found</h2>
    <button class="btn btn-primary" @click="router.push('/circles')">Back to Circles</button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCirclesStore, TYPE_CONFIG } from '@/stores/circles'
import { useAuthStore } from '@/stores/auth'

const route   = useRoute()
const router  = useRouter()
const cs      = useCirclesStore()
const auth    = useAuthStore()

const circle = computed(() => cs.getById(route.params.id))
const typeConf = computed(() => TYPE_CONFIG[circle.value?.type] || TYPE_CONFIG['Workshop'])

const muted    = ref(false)
const cameraOff = ref(false)
const sharing  = ref(false)
const chatOpen = ref(false)
const chatInput = ref('')
const chatEl   = ref(null)
const currentTime = ref('')
const showParticipants = ref(false)

let clockTimer = null

onMounted(() => {
  updateTime()
  clockTimer = setInterval(updateTime, 1000)
  simulateSpeaking()
})
onUnmounted(() => clearInterval(clockTimer))

function updateTime() {
  currentTime.value = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

const PARTICIPANT_NAMES = [
  { name: 'Sarah Chen',       role: 'coach' },
  { name: 'Alex Johnson',     role: 'user' },
  { name: 'Maria Santos',     role: 'user' },
  { name: 'David Kim',        role: 'user' },
  { name: 'Emma Wilson',      role: 'user' },
  { name: 'James Park',       role: 'user' },
  { name: 'Lisa Chen',        role: 'user' },
  { name: 'Robert Brown',     role: 'user' },
]

const participants = ref(
  PARTICIPANT_NAMES.map((p, i) => ({
    id: i + 1,
    ...p,
    speaking: i === 0,
    muted: [2,4,7].includes(i),
    videoOff: [3,7].includes(i),
  }))
)

const emptySlots = computed(() => {
  const filled = participants.value.length
  const limit  = circle.value?.spotsLimit || 9
  return Math.max(0, limit - filled)
})

let speakTimer = null
function simulateSpeaking() {
  speakTimer = setInterval(() => {
    participants.value.forEach(p => { if (!p.muted) p.speaking = false })
    const eligible = participants.value.filter(p => !p.muted)
    if (eligible.length > 0) {
      const pick = eligible[Math.floor(Math.random() * eligible.length)]
      pick.speaking = true
    }
  }, 3500)
}
onUnmounted(() => { clearInterval(speakTimer) })

const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
  'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)',
  'linear-gradient(135deg, #ee0979 0%, #ff6a00 100%)',
  'linear-gradient(135deg, #0f3443 0%, #34e89e 100%)',
  'linear-gradient(135deg, #4568dc 0%, #b06ab3 100%)',
  'linear-gradient(135deg, #f953c6 0%, #b91d73 100%)',
  'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
]

function tileGradient(i) {
  return { '--tile-gradient': GRADIENTS[i % GRADIENTS.length] }
}

const COLORS = ['#7B5EA7','#10A995','#EF7B52','#D4689A','#DFA938','#5CA880']
function avatarColor(name) {
  return COLORS[(name||'').split('').reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length]
}
function initials(name) {
  return (name||'?').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)
}

const messages = ref([
  { sender: 'Sarah Chen', text: "Welcome everyone! Let's get started — today we'll work through the case study framework.", own: false },
  { sender: 'Alex Johnson', text: "Excited for this one! I've been working on a real challenge that fits perfectly.", own: true },
  { sender: 'Maria Santos', text: 'Same here. Ready to dig in 🙌', own: false },
  { sender: 'Sarah Chen', text: "Perfect. Let's start with a 60-second context set from each person. Alex, would you like to go first?", own: false },
])

async function sendMessage() {
  if (!chatInput.value.trim()) return
  messages.value.push({ sender: auth.user?.name || 'You', text: chatInput.value.trim(), own: true })
  chatInput.value = ''
  await nextTick()
  if (chatEl.value) chatEl.value.scrollTop = chatEl.value.scrollHeight
}
</script>

<style scoped>
.room {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0f0d1a;
  overflow: hidden;
}

/* Header */
.room-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 24px;
  background: rgba(255,255,255,.04);
  border-bottom: 1px solid rgba(255,255,255,.08);
  flex-shrink: 0;
}
.room-header-left { display: flex; align-items: center; gap: 20px; }
.back-btn {
  padding: 7px 16px;
  border-radius: var(--radius-full);
  border: 1px solid rgba(255,255,255,.15);
  background: rgba(255,255,255,.06);
  color: rgba(255,255,255,.7);
  font-size: 13px;
  cursor: pointer;
  transition: all var(--t) var(--ease);
}
.back-btn:hover { background: rgba(255,255,255,.12); color: #fff; }
.room-info { display: flex; align-items: center; gap: 12px; }
.room-dot { width: 8px; height: 8px; border-radius: 50%; animation: pulse-ring 2s infinite; flex-shrink: 0; }
.room-title { font-size: 15px; font-weight: 600; color: #fff; font-family: 'Manrope', sans-serif; }
.room-meta { display: flex; align-items: center; gap: 10px; margin-top: 3px; flex-wrap: wrap; }
.room-coach { font-size: 12px; color: rgba(255,255,255,.5); }
.room-time { font-size: 12px; color: rgba(255,255,255,.4); }

.room-header-right { display: flex; align-items: center; gap: 16px; }
.rec-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .08em;
  color: #ff4d4d;
}
.rec-dot { width: 7px; height: 7px; border-radius: 50%; background: #ff4d4d; animation: pulse-ring 1.5s infinite; }
.room-time-live { font-size: 14px; font-weight: 500; color: rgba(255,255,255,.6); font-variant-numeric: tabular-nums; }

/* Body */
.room-body {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
}

/* Video Grid */
.video-grid {
  flex: 1;
  display: grid;
  gap: 6px;
  padding: 12px;
  overflow: hidden;
}
.video-grid.grid-1 { grid-template-columns: 1fr; }
.video-grid.grid-2 { grid-template-columns: 1fr 1fr; }
.video-grid.grid-3, .video-grid.grid-4 { grid-template-columns: repeat(2, 1fr); }
.video-grid.grid-5, .video-grid.grid-6 { grid-template-columns: repeat(3, 1fr); }
.video-grid.grid-7, .video-grid.grid-8, .video-grid.grid-9 { grid-template-columns: repeat(3, 1fr); }

.video-tile {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: #1a1730;
  transition: box-shadow var(--t) var(--ease);
  min-height: 120px;
}
.tile-video-bg {
  position: absolute;
  inset: 0;
  background: var(--tile-gradient, linear-gradient(135deg, #667eea, #764ba2));
  opacity: .35;
  animation: meshFloat 8s ease infinite;
  background-size: 200% 200%;
}
.video-tile.speaking .tile-video-bg { opacity: .55; }

@keyframes meshFloat {
  0%, 100% { background-position: 0% 50%; opacity: .35; }
  50% { background-position: 100% 50%; opacity: .5; }
}

.speaking-ring {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-lg);
  border: 2.5px solid #4ade80;
  animation: speaking-pulse 1.5s ease-in-out infinite;
  pointer-events: none;
}
@keyframes speaking-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: .5; }
}

.video-off-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15,13,26,.85);
  display: flex;
  align-items: center;
  justify-content: center;
}
.avatar-tile {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tile-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24px 10px 8px;
  background: linear-gradient(transparent, rgba(0,0,0,.7));
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.tile-name {
  font-size: 12px;
  font-weight: 500;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 4px;
}
.host-star { color: #ffd700; font-size: 10px; }
.tile-icons { display: flex; gap: 4px; font-size: 12px; }
.tile-icon { opacity: .8; }
.speaking-wave { color: #4ade80; animation: pulse-ring 1s infinite; }

/* Empty slot */
.empty-slot { background: rgba(255,255,255,.02); border: 1px dashed rgba(255,255,255,.08); }
.empty-tile {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: rgba(255,255,255,.2);
  font-size: 12px;
}
.empty-ring {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1.5px dashed rgba(255,255,255,.15);
}

/* Chat sidebar */
.room-sidebar {
  width: 0;
  overflow: hidden;
  background: rgba(255,255,255,.03);
  border-left: 1px solid rgba(255,255,255,.06);
  display: flex;
  flex-direction: column;
  transition: width var(--t-slow) var(--ease);
}
.room-sidebar.open { width: 320px; }

.sidebar-header {
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255,255,255,.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}
.sidebar-header h4 { font-size: 14px; font-weight: 600; color: #fff; white-space: nowrap; }
.close-panel { background: none; color: rgba(255,255,255,.4); font-size: 14px; transition: color var(--t) var(--ease); }
.close-panel:hover { color: #fff; }

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.chat-msg { display: flex; gap: 8px; }
.chat-msg.own { flex-direction: row-reverse; }
.msg-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.msg-body { max-width: 210px; }
.msg-sender { font-size: 11px; color: rgba(255,255,255,.4); margin-bottom: 3px; }
.chat-msg.own .msg-sender { text-align: right; }
.msg-text {
  font-size: 13px;
  color: rgba(255,255,255,.85);
  background: rgba(255,255,255,.07);
  padding: 8px 12px;
  border-radius: 12px;
  line-height: 1.45;
}
.chat-msg.own .msg-text { background: var(--primary); color: #fff; }

.chat-input-row {
  padding: 12px 16px;
  border-top: 1px solid rgba(255,255,255,.06);
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}
.chat-input {
  flex: 1;
  background: rgba(255,255,255,.07);
  border: 1px solid rgba(255,255,255,.1);
  border-radius: var(--radius-full);
  padding: 8px 16px;
  font-size: 13px;
  color: #fff;
  outline: none;
  transition: border-color var(--t) var(--ease);
  min-width: 0;
}
.chat-input::placeholder { color: rgba(255,255,255,.25); }
.chat-input:focus { border-color: rgba(255,255,255,.25); }
.send-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background var(--t) var(--ease);
}
.send-btn:hover { background: var(--primary-dark); }

/* Controls */
.controls-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  background: rgba(255,255,255,.04);
  border-top: 1px solid rgba(255,255,255,.06);
  flex-shrink: 0;
}
.controls-left, .controls-right { flex: 1; }
.controls-right { display: flex; justify-content: flex-end; }
.ctrl-info { display: flex; align-items: center; gap: 8px; font-size: 13px; color: rgba(255,255,255,.5); }
.ctrl-dot { width: 7px; height: 7px; border-radius: 50%; }
.controls-center { display: flex; align-items: center; gap: 6px; }
.ctrl-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  background: rgba(255,255,255,.06);
  border: 1px solid rgba(255,255,255,.08);
  color: rgba(255,255,255,.7);
  font-size: 18px;
  cursor: pointer;
  transition: all var(--t) var(--ease);
}
.ctrl-btn:hover { background: rgba(255,255,255,.12); color: #fff; }
.ctrl-btn.active { background: rgba(255,60,60,.15); border-color: rgba(255,60,60,.3); color: #ff7070; }
.ctrl-label { font-size: 10px; font-weight: 500; white-space: nowrap; }
.leave-btn {
  padding: 9px 22px;
  border-radius: var(--radius-full);
  background: #c0392b;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background var(--t) var(--ease);
}
.leave-btn:hover { background: #a93226; }

.room-404 {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
}
</style>
