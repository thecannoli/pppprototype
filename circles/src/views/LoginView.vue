<template>
  <div class="auth-page">
    <!-- Left panel: dot canvas -->
    <div class="auth-panel dot-bg">
      <canvas ref="canvas" class="panel-canvas" />
      <div class="panel-content">
        <div class="panel-logo">
          <div class="logo-mark">
            <span class="logo-dot" />
            <span class="logo-dot" />
            <span class="logo-dot" />
          </div>
          <div class="panel-logo-text">
            <span class="panel-logo-name">Ok good</span>
            <span class="panel-logo-by">by Punkt·Punkt·Punkt</span>
          </div>
        </div>
        <blockquote class="panel-quote">
          <p>"Damit Veränderung für alle funktioniert."</p>
          <cite>— Punkt·Punkt·Punkt</cite>
        </blockquote>
        <div class="panel-stats">
          <div class="pstat"><span class="pstat-num">9</span><span>Max per Circle</span></div>
          <div class="pstat"><span class="pstat-num">6</span><span>Circle Types</span></div>
          <div class="pstat"><span class="pstat-num">9+</span><span>Focuses</span></div>
        </div>
      </div>
    </div>

    <!-- Right panel: form -->
    <div class="auth-form-panel">
      <div class="auth-form-inner">
        <RouterLink to="/" class="back-link">← Back to home</RouterLink>

        <div class="auth-heading">
          <h1>Welcome back</h1>
          <p>Sign in to your Ok good account</p>
        </div>

        <!-- Demo credentials -->
        <div class="demo-box">
          <div class="demo-title">Demo accounts</div>
          <div class="demo-creds">
            <button
              v-for="d in demos"
              :key="d.role"
              class="demo-btn"
              :class="d.cls"
              @click="fillDemo(d)"
            >
              {{ d.role }}
            </button>
          </div>
        </div>

        <form @submit.prevent="handleLogin" class="form" novalidate>
          <div class="field">
            <label for="email">Email</label>
            <input id="email" v-model="form.email" type="email" class="input" placeholder="you@example.com" autocomplete="email" />
          </div>
          <div class="field">
            <label for="password">Password</label>
            <div class="pw-wrap">
              <input
                id="password"
                v-model="form.password"
                :type="showPw ? 'text' : 'password'"
                class="input"
                placeholder="••••••••"
                autocomplete="current-password"
              />
              <button type="button" class="pw-toggle" @click="showPw = !showPw">
                {{ showPw ? '🙈' : '👁' }}
              </button>
            </div>
          </div>

          <div v-if="error" class="error-banner">{{ error }}</div>

          <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center" :disabled="loading">
            <span v-if="loading" class="spinner" />
            <span>{{ loading ? 'Signing in…' : 'Sign in' }}</span>
          </button>
        </form>

        <p class="auth-switch">
          Don't have an account?
          <RouterLink to="/register" class="auth-link">Create one →</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth   = useAuthStore()
const router = useRouter()
const canvas = ref(null)
let raf = null

const form   = ref({ email: '', password: '' })
const error  = ref('')
const loading = ref(false)
const showPw  = ref(false)

const demos = [
  { role: 'User',  email: 'user@ok-good.de',  password: 'user123',  cls: '' },
  { role: 'Coach', email: 'coach@ok-good.de', password: 'coach123', cls: 'teal' },
  { role: 'Admin', email: 'admin@ok-good.de', password: 'admin123', cls: 'coral' },
]

function fillDemo(d) {
  form.value.email    = d.email
  form.value.password = d.password
  error.value = ''
}

async function handleLogin() {
  error.value  = ''
  loading.value = true
  await new Promise(r => setTimeout(r, 600))
  const result = auth.login(form.value.email, form.value.password)
  loading.value = false
  if (result.ok) router.push('/dashboard')
  else error.value = result.error
}

onMounted(() => {
  const c = canvas.value; if (!c) return
  const ctx = c.getContext('2d')
  let W, H

  function resize() { W = c.width = c.offsetWidth; H = c.height = c.offsetHeight }
  resize(); window.addEventListener('resize', resize)

  const dots = Array.from({length:40}, () => ({
    x: Math.random()*600, y: Math.random()*800,
    r: Math.random()*2.5+1, alpha: Math.random()*.2+.05,
    dx: (Math.random()-.5)*.3, dy: (Math.random()-.5)*.3,
    color: ['255,255,255','220,200,255'][Math.floor(Math.random()*2)]
  }))

  function draw() {
    ctx.clearRect(0,0,W,H)
    dots.forEach(d => {
      d.x+=d.dx; d.y+=d.dy
      if(d.x<0)d.x=W;if(d.x>W)d.x=0
      if(d.y<0)d.y=H;if(d.y>H)d.y=0
      ctx.beginPath(); ctx.arc(d.x,d.y,d.r,0,Math.PI*2)
      ctx.fillStyle=`rgba(${d.color},${d.alpha})`; ctx.fill()
    })
    raf = requestAnimationFrame(draw)
  }
  draw()

  onUnmounted(() => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) })
})
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
}

/* ── Left panel ─────────────────────────────────── */
.auth-panel {
  width: 420px;
  min-height: 100vh;
  background: linear-gradient(160deg, var(--primary) 0%, var(--primary-dark) 100%);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.panel-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.panel-content { position: relative; z-index: 2; padding: 48px; color: #fff; display: flex; flex-direction: column; gap: 48px; }

.panel-logo { display: flex; align-items: center; gap: 12px; }
.logo-mark { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
.logo-dot { width: 9px; height: 9px; border-radius: 50%; background: rgba(255,255,255,.9); }
.panel-logo-text { display: flex; flex-direction: column; gap: 2px; }
.panel-logo-name { font-family: 'Camera', 'Manrope', sans-serif; font-size: 20px; font-weight: 700; color: #fff; line-height: 1; }
.panel-logo-by   { font-size: 10px; color: rgba(255,255,255,.55); letter-spacing: .03em; }

.panel-quote p { font-family: 'Camera', 'Manrope', sans-serif; font-size: 22px; font-style: italic; line-height: 1.4; color: rgba(255,255,255,.95); margin-bottom: 12px; }
.panel-quote cite { font-size: 13px; color: rgba(255,255,255,.6); }

.panel-stats { display: flex; gap: 32px; }
.pstat { display: flex; flex-direction: column; gap: 2px; }
.pstat-num { font-family: 'Camera', 'Manrope', sans-serif; font-size: 32px; font-weight: 700; color: #fff; }
.pstat span:last-child { font-size: 12px; color: rgba(255,255,255,.6); }

/* ── Right panel ────────────────────────────────── */
.auth-form-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
  background: var(--bg);
}
.auth-form-inner { width: 100%; max-width: 400px; display: flex; flex-direction: column; gap: 28px; }
.back-link { font-size: 13px; color: var(--ink-3); transition: color var(--t) var(--ease); }
.back-link:hover { color: var(--primary); }

.auth-heading h1 { font-size: 32px; color: var(--ink); margin-bottom: 6px; }
.auth-heading p { font-size: 15px; color: var(--ink-3); }

.demo-box {
  background: var(--primary-pale);
  border: 1px solid var(--primary-soft);
  border-radius: var(--radius-md);
  padding: 14px 16px;
}
.demo-title { font-size: 12px; font-weight: 600; color: var(--primary); text-transform: uppercase; letter-spacing: .06em; margin-bottom: 10px; }
.demo-creds { display: flex; gap: 8px; }
.demo-btn {
  padding: 6px 16px;
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 500;
  border: 1.5px solid var(--primary-soft);
  background: var(--surface);
  color: var(--primary);
  cursor: pointer;
  transition: all var(--t) var(--ease);
}
.demo-btn.teal { border-color: var(--teal-soft); color: var(--teal); }
.demo-btn.coral { border-color: var(--coral-soft); color: var(--coral); }
.demo-btn:hover { filter: brightness(.96); transform: translateY(-1px); }

.form { display: flex; flex-direction: column; gap: 18px; }
.pw-wrap { position: relative; }
.pw-wrap .input { padding-right: 44px; }
.pw-toggle { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; font-size: 16px; line-height: 1; }

.error-banner {
  padding: 10px 14px;
  background: var(--coral-pale);
  color: var(--coral);
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 500;
  border: 1px solid var(--coral-soft);
}

.spinner {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid rgba(255,255,255,.3);
  border-top-color: #fff;
  animation: spin .7s linear infinite;
}

.auth-switch { font-size: 14px; color: var(--ink-3); text-align: center; }
.auth-link { color: var(--primary); font-weight: 500; }
.auth-link:hover { text-decoration: underline; }

@media (max-width: 768px) {
  .auth-panel { display: none; }
}
</style>
