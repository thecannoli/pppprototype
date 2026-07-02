<template>
  <div class="landing">
    <!-- Navbar -->
    <header class="nav">
      <div class="nav-logo">
        <div class="logo-mark">
          <span class="logo-dot" />
          <span class="logo-dot" />
          <span class="logo-dot" />
        </div>
        <div class="logo-text-wrap">
          <span class="logo-name">Ok good</span>
          <span class="logo-by">by Punkt·Punkt·Punkt</span>
        </div>
      </div>
      <div class="nav-links">
        <a href="#how">How it works</a>
        <a href="#types">Circle Types</a>
        <RouterLink to="/login" class="btn btn-ghost btn-sm">Sign in</RouterLink>
        <RouterLink to="/register" class="btn btn-primary btn-sm">Get started</RouterLink>
      </div>
    </header>

    <!-- Hero -->
    <section class="hero">
      <canvas ref="heroCanvas" class="hero-canvas" />
      <div class="hero-content fade-up">
        <div class="hero-label">
          <span class="hero-label-dot" />
          Make it happen. Collaborate. Step in.
        </div>
        <h1 class="hero-title">
          Change works<br />
          <em>in Circles</em>
        </h1>
        <p class="hero-sub">
          Join intimate groups of 9 professionals led by expert coaches.
          Real challenges. Structured dialogue. Lasting transformation.
        </p>
        <div class="hero-cta">
          <RouterLink to="/register" class="btn btn-primary btn-lg">Join a Circle →</RouterLink>
          <RouterLink to="/login" class="btn btn-ghost btn-lg">Sign in</RouterLink>
        </div>
        <div class="hero-stats">
          <div class="stat"><span class="stat-num">1,200+</span><span class="stat-label">Professionals</span></div>
          <div class="stat-div" />
          <div class="stat"><span class="stat-num">140+</span><span class="stat-label">Circles run</span></div>
          <div class="stat-div" />
          <div class="stat"><span class="stat-num">9</span><span class="stat-label">Max per Circle</span></div>
        </div>
      </div>

      <!-- Floating circle cards -->
      <div class="hero-cards">
        <div class="hero-card hc1" style="animation-delay:0s">
          <div class="hc-stripe" style="background:#7B5EA7" />
          <div class="hc-body">
            <span class="badge type-workshop">Workshop</span>
            <div class="hc-title">Marketing Strategy Mastery</div>
            <div class="hc-coach">
              <div class="hc-avatar" style="background:#7B5EA7">SC</div>
              Sarah Chen
            </div>
            <div class="hc-spots">
              <div class="hc-dots">
                <span v-for="i in 9" :key="i" class="hc-dot" :style="i<=6?'background:#7B5EA7':''" />
              </div>
              <span>3 spots left</span>
            </div>
          </div>
        </div>
        <div class="hero-card hc2" style="animation-delay:.4s">
          <div class="hc-stripe" style="background:#10A995" />
          <div class="hc-body">
            <span class="badge type-case-study">Case Study</span>
            <div class="hc-title">Closing Deals: Psychology of Sales</div>
            <div class="hc-coach">
              <div class="hc-avatar" style="background:#10A995">MR</div>
              Marcus Rodriguez
            </div>
            <div class="hc-spots">
              <div class="hc-dots">
                <span v-for="i in 9" :key="i" class="hc-dot" :style="i<=8?'background:#10A995':''" />
              </div>
              <span class="text-low">1 spot left</span>
            </div>
          </div>
        </div>
        <div class="hero-card hc3" style="animation-delay:.8s">
          <div class="hc-stripe" style="background:#EF7B52" />
          <div class="hc-body">
            <span class="badge type-qa">Q&amp;A Circle</span>
            <div class="hc-title">Executive Presence &amp; Influence</div>
            <div class="hc-coach">
              <div class="hc-avatar" style="background:#EF7B52">PN</div>
              Dr. Priya Nair
            </div>
            <div class="hc-spots">
              <div class="hc-dots">
                <span v-for="i in 9" :key="i" class="hc-dot" :style="i<=4?'background:#EF7B52':''" />
              </div>
              <span>5 spots left</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How it works -->
    <section id="how" class="section how-section">
      <div class="section-label"><span class="label-dot" />How it works</div>
      <h2 class="section-title">Three steps to your Circle</h2>
      <p class="section-intro">Ok good is Punkt·Punkt·Punkt's platform for professional coaching circles — intimate, structured, and built for real change.</p>
      <div class="steps">
        <div class="step" v-for="(s, i) in steps" :key="i" :style="`animation-delay:${i*.1}s`">
          <div class="step-num" :style="{ background: s.color }">{{ i + 1 }}</div>
          <h3>{{ s.title }}</h3>
          <p>{{ s.desc }}</p>
        </div>
      </div>
    </section>

    <!-- Circle Types -->
    <section id="types" class="section types-section dot-bg">
      <div class="section-label"><span class="label-dot" style="background:var(--teal)" />Circle Types</div>
      <h2 class="section-title">Six ways to grow</h2>
      <div class="types-grid">
        <div class="type-card" v-for="t in typeCards" :key="t.name">
          <div class="type-icon" :style="{ background: t.pale, color: t.color }">{{ t.icon }}</div>
          <div class="type-name" :class="t.cls">{{ t.name }}</div>
          <p class="type-desc">{{ t.desc }}</p>
        </div>
      </div>
    </section>

    <!-- CTA Banner -->
    <section class="cta-banner">
      <div class="cta-dots">
        <span v-for="i in 20" :key="i" class="cta-dot" :style="dotStyle(i)" />
      </div>
      <div class="cta-inner">
        <h2>Ready to find your Circle?</h2>
        <p>Damit Veränderung für alle funktioniert — one intimate group at a time.</p>
        <RouterLink to="/register" class="btn btn-primary btn-lg">Create your account →</RouterLink>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="footer-logo">
        <div class="logo-mark sm">
          <span class="logo-dot" />
          <span class="logo-dot" />
          <span class="logo-dot" />
        </div>
        <div>
          <div class="footer-name">Ok good</div>
          <div class="footer-sub">by Punkt·Punkt·Punkt</div>
        </div>
      </div>
      <p class="footer-copy">© 2026 Punkt·Punkt·Punkt. All rights reserved.</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'

const heroCanvas = ref(null)
let raf = null

onMounted(() => {
  const c = heroCanvas.value
  if (!c) return
  const ctx = c.getContext('2d')
  let W, H

  function resize() {
    W = c.width  = c.offsetWidth
    H = c.height = c.offsetHeight
  }
  resize()
  window.addEventListener('resize', resize)

  const dots = Array.from({ length: 80 }, () => ({
    x: Math.random() * 1600, y: Math.random() * 900,
    r: Math.random() * 2.5 + 1,
    alpha: Math.random() * 0.25 + 0.08,
    dx: (Math.random() - 0.5) * 0.4,
    dy: (Math.random() - 0.5) * 0.4,
    color: ['123,94,167', '16,169,149', '239,123,82', '212,104,154'][Math.floor(Math.random()*4)]
  }))

  function draw() {
    ctx.clearRect(0, 0, W, H)
    dots.forEach(d => {
      d.x += d.dx; d.y += d.dy
      if (d.x < 0) d.x = W; if (d.x > W) d.x = 0
      if (d.y < 0) d.y = H; if (d.y > H) d.y = 0
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.r, 0, Math.PI*2)
      ctx.fillStyle = `rgba(${d.color},${d.alpha})`
      ctx.fill()
    })

    // Connection lines between close dots
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dist = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y)
        if (dist < 120) {
          ctx.beginPath()
          ctx.moveTo(dots[i].x, dots[i].y)
          ctx.lineTo(dots[j].x, dots[j].y)
          ctx.strokeStyle = `rgba(123,94,167,${0.06 * (1 - dist/120)})`
          ctx.lineWidth = 1
          ctx.stroke()
        }
      }
    }
    raf = requestAnimationFrame(draw)
  }
  draw()

  onUnmounted(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
  })
})

const steps = [
  { title: 'Browse Circles', desc: 'Explore circles filtered by topic, type, and availability. Find the perfect match for where you are in your career.', color: '#7B5EA7' },
  { title: 'Join & Connect', desc: 'Claim your spot in a Circle of 9. Each seat is intentional — every member brings unique perspective and experience.', color: '#10A995' },
  { title: 'Grow Together', desc: 'Meet live with your Circle. Coached sessions, peer insights, and real-world challenges tackled collaboratively.', color: '#EF7B52' },
]

const typeCards = [
  { name: 'Workshop', cls: 'type-workshop', color: '#7B5EA7', pale: '#F0EBFF', icon: '◈', desc: 'Structured skill-building with hands-on frameworks and real-world application.' },
  { name: 'Case Study', cls: 'type-case-study', color: '#10A995', pale: '#E3F8F5', icon: '◉', desc: 'Deep-dive analysis of real business situations with group problem-solving.' },
  { name: 'Q&A Circle', cls: 'type-qa', color: '#EF7B52', pale: '#FEF3EE', icon: '○', desc: 'Open dialogue sessions where your questions drive the conversation.' },
  { name: 'Masterclass', cls: 'type-masterclass', color: '#D4689A', pale: '#FCECF4', icon: '✦', desc: 'Expert-led deep dives into a single high-impact topic or skill area.' },
  { name: 'Hot Seat', cls: 'type-hot-seat', color: '#DFA938', pale: '#FEF6E6', icon: '◎', desc: 'Your challenge takes center stage — the group focuses entirely on you.' },
  { name: 'Peer Coaching', cls: 'type-peer', color: '#5CA880', pale: '#EAF7F1', icon: '⊕', desc: 'Structured peer support where members coach and challenge each other.' },
]

function dotStyle(i) {
  return {
    width: `${4 + (i % 3) * 3}px`,
    height: `${4 + (i % 3) * 3}px`,
    top: `${Math.sin(i * 1.3) * 40 + 50}%`,
    left: `${(i / 20) * 100}%`,
    opacity: 0.2 + (i % 4) * 0.1,
    background: ['#7B5EA7','#10A995','#EF7B52','#D4689A'][i % 4],
    animationDelay: `${i * 0.3}s`
  }
}
</script>

<style scoped>
.landing { min-height: 100vh; display: flex; flex-direction: column; }

/* ── Navbar ────────────────────────────────────── */
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 48px;
  background: rgba(250,249,246,.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
}
.nav-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--ink);
}
.logo-mark {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}
.logo-mark.sm { gap: 4px; }
.logo-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
}
.logo-mark.sm .logo-dot { width: 6px; height: 6px; }
.logo-text-wrap { display: flex; flex-direction: column; gap: 1px; }
.logo-name { font-family: 'Camera', 'Manrope', sans-serif; font-weight: 700; font-size: 16px; color: var(--ink); line-height: 1; }
.logo-by  { font-size: 9px; font-weight: 500; color: var(--ink-4); letter-spacing: .03em; }
.footer-name { font-family: 'Camera', 'Manrope', sans-serif; font-weight: 700; font-size: 15px; color: #fff; line-height: 1; }
.footer-sub  { font-size: 9px; color: rgba(255,255,255,.4); letter-spacing: .03em; margin-top: 2px; }
.section-intro { font-size: 15px; color: var(--ink-3); margin-top: -36px; margin-bottom: 48px; max-width: 560px; line-height: 1.6; }

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
  font-size: 14px;
  font-weight: 500;
}
.nav-links a { color: var(--ink-3); transition: color var(--t) var(--ease); }
.nav-links a:hover { color: var(--ink); }

/* ── Hero ──────────────────────────────────────── */
.hero {
  position: relative;
  min-height: 90vh;
  display: flex;
  align-items: center;
  padding: 80px 48px;
  gap: 48px;
  overflow: hidden;
  background: linear-gradient(135deg, #FAF9F6 0%, #F3EFF8 50%, #EDF8F5 100%);
}
.hero-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.hero-content {
  flex: 1;
  max-width: 560px;
  position: relative;
  z-index: 2;
}
.hero-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--primary-pale);
  color: var(--primary);
  font-size: 13px;
  font-weight: 500;
  padding: 6px 14px;
  border-radius: var(--radius-full);
  border: 1px solid var(--primary-soft);
  margin-bottom: 24px;
}
.hero-label-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--primary);
  animation: pulse-ring 2s infinite;
}
.hero-title {
  font-size: clamp(44px, 6vw, 72px);
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 20px;
  line-height: 1.1;
}
.hero-title em { color: var(--primary); font-style: italic; }
.hero-sub { font-size: 18px; color: var(--ink-3); line-height: 1.65; margin-bottom: 36px; max-width: 460px; }
.hero-cta { display: flex; gap: 12px; align-items: center; margin-bottom: 48px; flex-wrap: wrap; }
.hero-stats { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
.stat { display: flex; flex-direction: column; }
.stat-num { font-size: 26px; font-weight: 700; color: var(--ink); font-family: 'Camera', 'Manrope', sans-serif; }
.stat-label { font-size: 12px; color: var(--ink-3); }
.stat-div { width: 1px; height: 32px; background: var(--border); }

/* ── Floating cards ────────────────────────────── */
.hero-cards {
  flex: 1;
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 380px;
}
.hero-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  animation: float 4s ease-in-out infinite;
}
.hc1 { margin-left: 0; }
.hc2 { margin-left: 32px; }
.hc3 { margin-left: 16px; }
.hc-stripe { height: 4px; }
.hc-body { padding: 16px; display: flex; flex-direction: column; gap: 10px; }
.hc-title { font-size: 14px; font-weight: 600; color: var(--ink); font-family: 'Camera', 'Manrope', sans-serif; }
.hc-coach { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--ink-3); }
.hc-avatar { width: 22px; height: 22px; border-radius: 50%; color: #fff; font-size: 9px; font-weight: 600; display: flex; align-items: center; justify-content: center; }
.hc-spots { display: flex; align-items: center; gap: 8px; }
.hc-dots { display: flex; gap: 3px; }
.hc-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--ink-5); }
.hc-spots span { font-size: 11px; color: var(--ink-3); font-weight: 500; }

/* ── Sections ──────────────────────────────────── */
.section { padding: 96px 48px; }
.section-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .08em;
  color: var(--primary);
  margin-bottom: 16px;
}
.label-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--primary); }
.section-title { font-size: clamp(28px, 4vw, 42px); font-weight: 700; color: var(--ink); margin-bottom: 56px; }

/* ── How section ───────────────────────────────── */
.how-section { background: var(--surface); }
.steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 32px; }
.step { display: flex; flex-direction: column; gap: 16px; }
.step-num {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  color: #fff;
  font-size: 20px;
  font-family: 'Camera', 'Manrope', sans-serif;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.step h3 { font-size: 20px; color: var(--ink); }
.step p { font-size: 14px; color: var(--ink-3); line-height: 1.6; }

/* ── Types section ─────────────────────────────── */
.types-section { background: var(--bg); }
.types-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }
.type-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: transform var(--t) var(--ease), box-shadow var(--t) var(--ease);
}
.type-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); }
.type-icon { width: 44px; height: 44px; border-radius: var(--radius-md); font-size: 20px; display: flex; align-items: center; justify-content: center; }
.type-name { font-size: 13px; font-weight: 600; }
.type-desc { font-size: 13px; color: var(--ink-3); line-height: 1.55; }

/* ── CTA Banner ────────────────────────────────── */
.cta-banner {
  position: relative;
  background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
  padding: 80px 48px;
  text-align: center;
  overflow: hidden;
}
.cta-dot {
  position: absolute;
  border-radius: 50%;
  animation: float 3s ease-in-out infinite;
}
.cta-inner { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 20px; }
.cta-inner h2 { font-size: 40px; color: #fff; }
.cta-inner p { font-size: 18px; color: rgba(255,255,255,.8); max-width: 440px; }

/* ── Footer ────────────────────────────────────── */
.footer {
  background: var(--ink);
  padding: 40px 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}
.footer-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: 'Camera', 'Manrope', sans-serif;
  font-weight: 700;
  font-size: 15px;
  color: #fff;
}
.footer-copy { font-size: 13px; color: rgba(255,255,255,.4); }

.text-low { color: var(--gold) !important; }
</style>
