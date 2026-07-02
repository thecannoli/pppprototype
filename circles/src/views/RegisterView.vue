<template>
  <div class="auth-page">
    <!-- Left panel -->
    <div class="auth-panel">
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
        <div class="panel-circles">
          <div class="pc-ring" v-for="(r, i) in rings" :key="i" :style="r" />
        </div>
        <div class="panel-text">
          <h2>Make it happen.<br /><em>Step in.</em></h2>
          <p>One account. Your first Circle awaits. Damit Veränderung für alle funktioniert.</p>
        </div>
      </div>
    </div>

    <!-- Right panel -->
    <div class="auth-form-panel">
      <div class="auth-form-inner">
        <RouterLink to="/" class="back-link">← Back to home</RouterLink>

        <div class="auth-heading">
          <h1>Create account</h1>
          <p>Join Ok good — coaching circles by Punkt·Punkt·Punkt</p>
        </div>

        <form @submit.prevent="handleRegister" class="form" novalidate>
          <div class="form-row">
            <div class="field">
              <label for="fname">First name</label>
              <input id="fname" v-model="form.firstName" type="text" class="input" placeholder="Alex" autocomplete="given-name" />
            </div>
            <div class="field">
              <label for="lname">Last name</label>
              <input id="lname" v-model="form.lastName" type="text" class="input" placeholder="Johnson" autocomplete="family-name" />
            </div>
          </div>

          <div class="field">
            <label for="email">Work email</label>
            <input id="email" v-model="form.email" type="email" class="input" placeholder="alex@company.com" autocomplete="email" />
          </div>

          <div class="field">
            <label for="password">Password</label>
            <div class="pw-wrap">
              <input
                id="password"
                v-model="form.password"
                :type="showPw ? 'text' : 'password'"
                class="input"
                placeholder="8+ characters"
                autocomplete="new-password"
              />
              <button type="button" class="pw-toggle" @click="showPw = !showPw">{{ showPw ? '🙈' : '👁' }}</button>
            </div>
            <div class="pw-strength" v-if="form.password">
              <div class="pw-bar" :class="pwStrength.cls" :style="{ width: pwStrength.width }" />
              <span class="pw-label">{{ pwStrength.label }}</span>
            </div>
          </div>

          <div class="field">
            <label for="company">Company <span class="optional">(optional)</span></label>
            <input id="company" v-model="form.company" type="text" class="input" placeholder="Acme Corp" autocomplete="organization" />
          </div>

          <div class="terms-row">
            <input id="terms" type="checkbox" v-model="form.agreed" class="checkbox" />
            <label for="terms" class="terms-label">
              I agree to the <a href="#" class="auth-link">Terms of Service</a> and <a href="#" class="auth-link">Privacy Policy</a>
            </label>
          </div>

          <div v-if="error" class="error-banner">{{ error }}</div>

          <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center" :disabled="loading || !form.agreed">
            <span v-if="loading" class="spinner" />
            <span>{{ loading ? 'Creating account…' : 'Create account' }}</span>
          </button>
        </form>

        <p class="auth-switch">
          Already have an account?
          <RouterLink to="/login" class="auth-link">Sign in →</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth   = useAuthStore()
const router = useRouter()
const canvas = ref(null)
let raf = null

const form = ref({ firstName: '', lastName: '', email: '', password: '', company: '', agreed: false })
const error   = ref('')
const loading = ref(false)
const showPw  = ref(false)

const pwStrength = computed(() => {
  const p = form.value.password
  if (!p) return {}
  const score = [p.length >= 8, /[A-Z]/.test(p), /[0-9]/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length
  const map = [
    { cls: 'weak',   width: '25%', label: 'Weak' },
    { cls: 'fair',   width: '50%', label: 'Fair' },
    { cls: 'good',   width: '75%', label: 'Good' },
    { cls: 'strong', width: '100%', label: 'Strong' },
  ]
  return map[score - 1] || map[0]
})

async function handleRegister() {
  error.value   = ''
  loading.value = true
  await new Promise(r => setTimeout(r, 700))
  const name = `${form.value.firstName} ${form.value.lastName}`.trim()
  if (!name || !form.value.email || !form.value.password) {
    error.value = 'Please fill in all required fields.'
    loading.value = false
    return
  }
  const result = auth.register(name, form.value.email, form.value.password)
  loading.value = false
  if (result.ok) router.push('/dashboard')
  else error.value = result.error
}

const rings = [
  { width:'200px',height:'200px',border:'2px solid rgba(255,255,255,.15)',top:'10%',left:'5%',borderRadius:'50%',animation:'float 5s ease-in-out infinite' },
  { width:'120px',height:'120px',border:'2px solid rgba(255,255,255,.2)',top:'60%',left:'60%',borderRadius:'50%',animation:'float 4s ease-in-out infinite',animationDelay:'.5s' },
  { width:'80px',height:'80px',background:'rgba(255,255,255,.08)',top:'30%',left:'70%',borderRadius:'50%',animation:'float 6s ease-in-out infinite',animationDelay:'1s' },
  { width:'50px',height:'50px',background:'rgba(16,169,149,.3)',top:'70%',left:'20%',borderRadius:'50%',animation:'float 3.5s ease-in-out infinite',animationDelay:'.3s' },
]

onMounted(() => {
  const c = canvas.value; if (!c) return
  const ctx = c.getContext('2d')
  let W, H
  function resize() { W=c.width=c.offsetWidth; H=c.height=c.offsetHeight }
  resize(); window.addEventListener('resize', resize)
  const dots = Array.from({length:35}, () => ({
    x:Math.random()*600,y:Math.random()*800,
    r:Math.random()*2.5+1,alpha:Math.random()*.18+.04,
    dx:(Math.random()-.5)*.3,dy:(Math.random()-.5)*.3
  }))
  function draw() {
    ctx.clearRect(0,0,W,H)
    dots.forEach(d => {
      d.x+=d.dx; d.y+=d.dy
      if(d.x<0)d.x=W;if(d.x>W)d.x=0
      if(d.y<0)d.y=H;if(d.y>H)d.y=0
      ctx.beginPath(); ctx.arc(d.x,d.y,d.r,0,Math.PI*2)
      ctx.fillStyle=`rgba(255,255,255,${d.alpha})`; ctx.fill()
    })
    raf=requestAnimationFrame(draw)
  }
  draw()
  onUnmounted(() => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) })
})
</script>

<style scoped>
.auth-page { min-height: 100vh; display: flex; }

.auth-panel {
  width: 420px;
  flex-shrink: 0;
  background: linear-gradient(160deg, var(--teal) 0%, #0d8a77 100%);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.panel-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.panel-content { position: relative; z-index: 2; padding: 48px; color: #fff; display: flex; flex-direction: column; gap: 40px; width: 100%; }
.panel-logo { display: flex; align-items: center; gap: 12px; }
.logo-mark { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
.logo-dot { width: 9px; height: 9px; border-radius: 50%; background: rgba(255,255,255,.9); }
.panel-logo-text { display: flex; flex-direction: column; gap: 2px; }
.panel-logo-name { font-family: 'Camera', 'Manrope', sans-serif; font-size: 20px; font-weight: 700; color: #fff; line-height: 1; }
.panel-logo-by { font-size: 10px; color: rgba(255,255,255,.55); letter-spacing: .03em; }
.panel-circles { position: absolute; inset: 0; }
.pc-ring { position: absolute; }
.panel-text h2 { font-size: 36px; font-weight: 700; line-height: 1.2; color: #fff; margin-bottom: 12px; }
.panel-text h2 em { color: rgba(255,255,255,.75); font-style: italic; }
.panel-text p { font-size: 16px; color: rgba(255,255,255,.7); }

.auth-form-panel { flex: 1; display: flex; align-items: center; justify-content: center; padding: 48px; background: var(--bg); }
.auth-form-inner { width: 100%; max-width: 420px; display: flex; flex-direction: column; gap: 24px; }
.back-link { font-size: 13px; color: var(--ink-3); transition: color var(--t) var(--ease); }
.back-link:hover { color: var(--teal); }
.auth-heading h1 { font-size: 30px; color: var(--ink); margin-bottom: 6px; }
.auth-heading p { font-size: 14px; color: var(--ink-3); }

.form { display: flex; flex-direction: column; gap: 16px; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.optional { font-weight: 400; color: var(--ink-4); }
.pw-wrap { position: relative; }
.pw-wrap .input { padding-right: 44px; }
.pw-toggle { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; font-size: 16px; line-height: 1; }
.pw-strength { margin-top: 6px; display: flex; align-items: center; gap: 8px; }
.pw-bar { height: 3px; border-radius: 2px; transition: all var(--t-slow) var(--ease); }
.pw-bar.weak   { background: var(--coral); }
.pw-bar.fair   { background: var(--gold); }
.pw-bar.good   { background: var(--teal); }
.pw-bar.strong { background: var(--sage); }
.pw-label { font-size: 11px; color: var(--ink-3); }
.terms-row { display: flex; align-items: flex-start; gap: 10px; }
.checkbox { width: 16px; height: 16px; margin-top: 2px; accent-color: var(--teal); cursor: pointer; }
.terms-label { font-size: 13px; color: var(--ink-3); line-height: 1.5; }
.error-banner { padding: 10px 14px; background: var(--coral-pale); color: var(--coral); border-radius: var(--radius-sm); font-size: 13px; font-weight: 500; border: 1px solid var(--coral-soft); }
.spinner { width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(255,255,255,.3); border-top-color: #fff; animation: spin .7s linear infinite; }
.auth-switch { font-size: 14px; color: var(--ink-3); text-align: center; }
.auth-link { color: var(--teal); font-weight: 500; }
.auth-link:hover { text-decoration: underline; }

@media (max-width: 768px) { .auth-panel { display: none; } }
</style>
