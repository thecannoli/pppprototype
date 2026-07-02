<template>
  <AppShell>
    <div class="dashboard">
      <!-- Welcome banner -->
      <div class="welcome-banner dot-bg">
        <div class="welcome-text">
          <p class="welcome-sub">Good {{ greeting }},</p>
          <h2 class="welcome-name">{{ auth.user?.name?.split(' ')[0] }} 👋</h2>
          <p class="welcome-desc">Here's what's happening in your Ok good Circles.</p>
        </div>
        <div class="welcome-circles">
          <div class="wc-circle" v-for="(c, i) in decorCircles" :key="i" :style="c" />
        </div>
      </div>

      <!-- Stats row -->
      <div class="stats-row">
        <div class="stat-card" v-for="s in stats" :key="s.label">
          <div class="stat-icon" :style="{ background: s.pale, color: s.color }">{{ s.icon }}</div>
          <div class="stat-info">
            <div class="stat-value">{{ s.value }}</div>
            <div class="stat-label">{{ s.label }}</div>
          </div>
        </div>
      </div>

      <!-- Main grid -->
      <div class="dash-grid">
        <!-- My Circles -->
        <section class="dash-section enrolled-section">
          <div class="section-head">
            <h3 class="section-title-sm">My Circles</h3>
            <RouterLink to="/circles" class="section-link">Browse all →</RouterLink>
          </div>

          <div v-if="circles.enrolled.length === 0" class="empty-state">
            <div class="empty-icon">○</div>
            <p>You haven't joined any Circles yet.</p>
            <RouterLink to="/circles" class="btn btn-primary btn-sm">Browse Circles</RouterLink>
          </div>

          <div class="enrolled-list" v-else>
            <div
              class="enrolled-card"
              v-for="c in circles.enrolled.slice(0, 4)"
              :key="c.id"
              @click="enterCircle(c)"
            >
              <div class="ec-accent" :style="{ background: typeConf(c.type).color }" />
              <div class="ec-body">
                <div class="ec-meta">
                  <span class="badge" :class="typeConf(c.type).cls">{{ c.type }}</span>
                  <span class="ec-time">{{ formatDate(c.dateStarting) }} · {{ c.timeStarting }}</span>
                </div>
                <div class="ec-title">{{ c.title }}</div>
                <div class="ec-coach">{{ c.coach }}</div>
              </div>
              <button class="enter-btn" @click.stop="enterCircle(c)">Enter →</button>
            </div>
          </div>
        </section>

        <!-- Upcoming schedule -->
        <section class="dash-section">
          <div class="section-head">
            <h3 class="section-title-sm">Upcoming Schedule</h3>
            <RouterLink to="/calendar" class="section-link">Calendar →</RouterLink>
          </div>
          <div class="schedule-list">
            <div class="schedule-item" v-for="c in upcoming.slice(0, 5)" :key="c.id">
              <div class="sched-date">
                <div class="sched-month">{{ getMonth(c.dateStarting) }}</div>
                <div class="sched-day">{{ getDay(c.dateStarting) }}</div>
              </div>
              <div class="sched-body">
                <div class="sched-title">{{ c.title }}</div>
                <div class="sched-meta">
                  <span class="sched-time">{{ c.timeStarting }} – {{ c.timeEnding }}</span>
                  <span class="sched-coach">{{ c.coach }}</span>
                </div>
              </div>
              <div class="sched-dot" :style="{ background: typeConf(c.type).color }" />
            </div>
            <div v-if="upcoming.length === 0" class="empty-state-sm">
              No upcoming circles this month.
            </div>
          </div>
        </section>

        <!-- Discover -->
        <section class="dash-section discover-section">
          <div class="section-head">
            <h3 class="section-title-sm">Discover</h3>
            <RouterLink to="/circles" class="section-link">See all →</RouterLink>
          </div>
          <div class="discover-list">
            <div
              class="discover-card card card-hover"
              v-for="c in discover.slice(0, 3)"
              :key="c.id"
              @click="goCircles"
            >
              <div class="dc-stripe" :style="{ background: typeConf(c.type).color }" />
              <div class="dc-body">
                <div class="dc-meta">
                  <span class="badge" :class="typeConf(c.type).cls">{{ c.type }}</span>
                  <span class="dc-focus">{{ c.focus }}</span>
                </div>
                <div class="dc-title">{{ c.title }}</div>
                <div class="dc-footer">
                  <span>{{ c.spotsLeft }} spots left</span>
                  <span class="dc-date">{{ formatDate(c.dateStarting) }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Quick links -->
        <section class="dash-section quick-section">
          <h3 class="section-title-sm" style="margin-bottom:16px">Quick links</h3>
          <div class="quick-links">
            <RouterLink to="/circles" class="quick-link">
              <span class="ql-icon" style="background:var(--primary-pale);color:var(--primary)">○</span>
              <span>Browse Circles</span>
            </RouterLink>
            <RouterLink to="/calendar" class="quick-link">
              <span class="ql-icon" style="background:var(--teal-pale);color:var(--teal)">▦</span>
              <span>My Calendar</span>
            </RouterLink>
            <RouterLink v-if="auth.isAdmin" to="/admin" class="quick-link">
              <span class="ql-icon" style="background:var(--coral-pale);color:var(--coral)">⊞</span>
              <span>Admin Panel</span>
            </RouterLink>
          </div>

          <!-- Role badge -->
          <div class="role-card">
            <div class="role-label">Your role</div>
            <div class="role-badge" :style="roleBadgeStyle">
              <span class="role-dot" :style="{ background: roleBadgeStyle.color }" />
              {{ roleLabel }}
            </div>
            <p class="role-desc">{{ roleDesc }}</p>
          </div>
        </section>
      </div>
    </div>
  </AppShell>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import AppShell from '@/components/layout/AppShell.vue'
import { useAuthStore } from '@/stores/auth'
import { useCirclesStore, TYPE_CONFIG } from '@/stores/circles'

const auth    = useAuthStore()
const circles = useCirclesStore()
const router  = useRouter()

const greeting = computed(() => {
  const h = new Date().getHours()
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'
})

function typeConf(type) { return TYPE_CONFIG[type] || TYPE_CONFIG['Workshop'] }
function formatDate(d) {
  const dt = new Date(d + 'T00:00:00')
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
function getMonth(d) { return new Date(d+'T00:00:00').toLocaleDateString('en-US',{month:'short'}) }
function getDay(d)   { return new Date(d+'T00:00:00').getDate() }

const upcoming = computed(() =>
  circles.circles
    .filter(c => c.enrolled)
    .sort((a, b) => a.dateStarting.localeCompare(b.dateStarting))
)

const discover = computed(() =>
  circles.circles.filter(c => !c.enrolled && c.status === 'open').slice(0, 3)
)

const stats = computed(() => [
  { label: 'Circles joined', value: circles.enrolled.length,     icon: '○', color: '#7B5EA7', pale: '#F0EBFF' },
  { label: 'Available spots', value: circles.circles.filter(c=>c.status==='open').reduce((a,c)=>a+c.spotsLeft,0), icon: '◈', color: '#10A995', pale: '#E3F8F5' },
  { label: 'Open circles', value: circles.circles.filter(c=>c.status==='open').length, icon: '◎', color: '#EF7B52', pale: '#FEF3EE' },
  { label: 'Total circles', value: circles.circles.length, icon: '⊕', color: '#D4689A', pale: '#FCECF4' },
])

const decorCircles = [
  { width:'160px',height:'160px',top:'-40px',right:'-40px',opacity:.12,background:'white',borderRadius:'50%' },
  { width:'90px',height:'90px',bottom:'20px',right:'120px',opacity:.1,background:'white',borderRadius:'50%' },
  { width:'50px',height:'50px',top:'40%',right:'60px',opacity:.15,background:'white',borderRadius:'50%' },
]

const roleLabel = computed(() => {
  const r = auth.user?.role
  return r === 'admin' ? 'Administrator' : r === 'coach' ? 'Coach' : 'Member'
})
const roleDesc = computed(() => {
  const r = auth.user?.role
  return r === 'admin' ? 'Full platform access including the admin panel.' : r === 'coach' ? 'You can host and manage your own Circles.' : 'Browse and join Circles across all topics.'
})
const roleBadgeStyle = computed(() => {
  const r = auth.user?.role
  if (r === 'admin') return { background: '#FEF3EE', color: '#EF7B52' }
  if (r === 'coach') return { background: '#E3F8F5', color: '#10A995' }
  return { background: '#F0EBFF', color: '#7B5EA7' }
})

function enterCircle(c) { router.push(`/circles/${c.id}/room`) }
function goCircles()    { router.push('/circles') }
</script>

<style scoped>
.dashboard { display: flex; flex-direction: column; gap: 28px; }

/* Welcome banner */
.welcome-banner {
  position: relative;
  background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
  border-radius: var(--radius-xl);
  padding: 32px 40px;
  overflow: hidden;
  color: white;
}
.welcome-text { position: relative; z-index: 2; }
.welcome-sub  { font-size: 14px; color: rgba(255,255,255,.7); margin-bottom: 4px; }
.welcome-name { font-size: 32px; font-weight: 700; color: #fff; margin-bottom: 8px; }
.welcome-desc { font-size: 15px; color: rgba(255,255,255,.75); }
.welcome-circles { position: absolute; inset: 0; pointer-events: none; }
.wc-circle { position: absolute; border-radius: 50%; }

/* Stats */
.stats-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
.stat-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border);
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--shadow-sm);
}
.stat-icon { width: 44px; height: 44px; border-radius: var(--radius-md); font-size: 20px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.stat-value { font-size: 28px; font-weight: 700; color: var(--ink); font-family: 'Camera', 'Manrope', sans-serif; line-height: 1; }
.stat-label { font-size: 12px; color: var(--ink-3); margin-top: 2px; }

/* Dashboard grid */
.dash-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.dash-section {
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border);
  padding: 24px;
  box-shadow: var(--shadow-sm);
}
.enrolled-section { grid-column: span 2; }
.discover-section { grid-column: span 2; }

.section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.section-title-sm { font-size: 16px; font-weight: 700; color: var(--ink); }
.section-link { font-size: 13px; color: var(--primary); font-weight: 500; }
.section-link:hover { text-decoration: underline; }

/* Enrolled cards */
.enrolled-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; }
.enrolled-card {
  display: flex;
  align-items: center;
  gap: 0;
  background: var(--surface-2);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  overflow: hidden;
  cursor: pointer;
  transition: all var(--t) var(--ease);
}
.enrolled-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); border-color: var(--primary-soft); }
.ec-accent { width: 4px; min-height: 80px; flex-shrink: 0; }
.ec-body { flex: 1; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.ec-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ec-time { font-size: 11px; color: var(--ink-4); }
.ec-title { font-size: 13px; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ec-coach { font-size: 12px; color: var(--ink-3); }
.enter-btn { padding: 0 14px; font-size: 12px; font-weight: 600; color: var(--primary); background: none; white-space: nowrap; transition: color var(--t) var(--ease); }
.enter-btn:hover { color: var(--primary-dark); }

/* Schedule */
.schedule-list { display: flex; flex-direction: column; gap: 2px; }
.schedule-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px;
  border-radius: var(--radius-sm);
  transition: background var(--t) var(--ease);
}
.schedule-item:hover { background: var(--surface-2); }
.sched-date { width: 40px; text-align: center; flex-shrink: 0; }
.sched-month { font-size: 10px; text-transform: uppercase; color: var(--ink-3); letter-spacing: .05em; }
.sched-day { font-size: 22px; font-weight: 700; color: var(--ink); font-family: 'Camera', 'Manrope', sans-serif; line-height: 1; }
.sched-body { flex: 1; min-width: 0; }
.sched-title { font-size: 13px; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sched-meta { display: flex; gap: 12px; font-size: 12px; color: var(--ink-3); }
.sched-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.empty-state-sm { font-size: 13px; color: var(--ink-4); padding: 8px 0; }

/* Discover */
.discover-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
.discover-card { overflow: hidden; cursor: pointer; }
.dc-stripe { height: 3px; }
.dc-body { padding: 14px; display: flex; flex-direction: column; gap: 8px; }
.dc-meta { display: flex; align-items: center; gap: 8px; }
.dc-focus { margin-left: auto; font-size: 11px; color: var(--ink-4); }
.dc-title { font-size: 13px; font-weight: 600; color: var(--ink); line-height: 1.3; }
.dc-footer { display: flex; justify-content: space-between; font-size: 12px; color: var(--ink-3); }

/* Quick links */
.quick-links { display: flex; flex-direction: column; gap: 6px; margin-bottom: 20px; }
.quick-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: var(--radius-sm);
  font-size: 14px;
  color: var(--ink-2);
  transition: all var(--t) var(--ease);
}
.quick-link:hover { background: var(--surface-2); color: var(--primary); }
.ql-icon { width: 32px; height: 32px; border-radius: var(--radius-sm); font-size: 16px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.role-card {
  background: var(--surface-2);
  border-radius: var(--radius-md);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.role-label { font-size: 11px; font-weight: 600; color: var(--ink-4); text-transform: uppercase; letter-spacing: .06em; }
.role-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 600;
  width: fit-content;
}
.role-dot { width: 6px; height: 6px; border-radius: 50%; }
.role-desc { font-size: 12px; color: var(--ink-3); line-height: 1.4; }

/* Empty state */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 32px;
  text-align: center;
}
.empty-icon { font-size: 36px; color: var(--ink-5); }
.empty-state p { font-size: 14px; color: var(--ink-3); }
</style>
