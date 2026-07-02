<template>
  <div class="shell">
    <!-- Sidebar -->
    <aside class="sidebar" :class="{ collapsed: sidebarCollapsed }">
      <div class="sidebar-logo">
        <div class="logo-mark">
          <span class="logo-dot" />
          <span class="logo-dot" />
          <span class="logo-dot" />
        </div>
        <div class="logo-text" v-show="!sidebarCollapsed">
          <span class="logo-name">Ok good</span>
          <span class="logo-by">by Punkt·Punkt·Punkt</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-item"
          active-class="nav-active"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label" v-show="!sidebarCollapsed">{{ item.label }}</span>
          <span v-if="item.badge && !sidebarCollapsed" class="nav-badge">{{ item.badge }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-bottom">
        <div class="user-block" v-show="!sidebarCollapsed">
          <div class="user-avatar" :style="{ background: auth.avatarColor(auth.user?.name) }">
            {{ auth.initials(auth.user?.name) }}
          </div>
          <div class="user-info">
            <div class="user-name">{{ auth.user?.name }}</div>
            <div class="user-role">{{ roleLabel }}</div>
          </div>
        </div>
        <button class="logout-btn" @click="handleLogout" :title="sidebarCollapsed ? 'Logout' : ''">
          <span>↩</span>
          <span v-show="!sidebarCollapsed">Logout</span>
        </button>
      </div>

      <button class="collapse-btn" @click="sidebarCollapsed = !sidebarCollapsed">
        {{ sidebarCollapsed ? '›' : '‹' }}
      </button>
    </aside>

    <!-- Main -->
    <main class="main-content">
      <div class="topbar">
        <div class="topbar-left">
          <div class="page-breadcrumb">
            <span class="breadcrumb-dot" />
            <h2 class="page-title">{{ pageTitle }}</h2>
          </div>
        </div>
        <div class="topbar-right">
          <div class="user-chip">
            <div class="user-avatar-sm" :style="{ background: auth.avatarColor(auth.user?.name) }">
              {{ auth.initials(auth.user?.name) }}
            </div>
            <span>{{ auth.user?.name }}</span>
          </div>
        </div>
      </div>

      <div class="content-area">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCirclesStore } from '@/stores/circles'

const auth    = useAuthStore()
const circles = useCirclesStore()
const router  = useRouter()
const route   = useRoute()

const sidebarCollapsed = ref(false)

const enrolledCount = computed(() => circles.enrolled.length)

const baseNav = [
  { to: '/dashboard', icon: '◈', label: 'Dashboard' },
  { to: '/circles',   icon: '○', label: 'Circles', badge: enrolledCount.value || null },
  { to: '/calendar',  icon: '▦', label: 'Calendar' },
]
const adminNav = [
  { to: '/admin', icon: '⊞', label: 'Admin Panel' },
]

const navItems = computed(() => auth.isAdmin ? [...baseNav, ...adminNav] : baseNav)

const roleLabel = computed(() => {
  const r = auth.user?.role
  return r === 'admin' ? 'Administrator' : r === 'coach' ? 'Coach' : 'Member'
})

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  circles:   'Circles',
  'circle-room': 'Circle Room',
  calendar:  'Calendar',
  admin:     'Admin Panel',
}
const pageTitle = computed(() => PAGE_TITLES[route.name] || '')

function handleLogout() {
  auth.logout()
  router.push('/')
}
</script>

<style scoped>
.shell {
  display: flex;
  min-height: 100vh;
  background: var(--bg);
}

/* ── Sidebar ─────────────────────────────────────── */
.sidebar {
  width: 240px;
  min-height: 100vh;
  background: var(--surface);
  border-right: 1.5px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 24px 0;
  position: sticky;
  top: 0;
  height: 100vh;
  flex-shrink: 0;
  transition: width var(--t-slow) var(--ease);
  overflow: hidden;
}
.sidebar.collapsed { width: 68px; }

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 20px 28px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 16px;
}
.logo-mark {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}
.logo-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
}
.logo-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  white-space: nowrap;
}
.logo-name {
  font-family: 'Camera', 'Manrope', sans-serif;
  font-weight: 700;
  font-size: 15px;
  color: var(--ink);
  line-height: 1;
}
.logo-by {
  font-size: 9px;
  font-weight: 500;
  color: var(--ink-4);
  letter-spacing: .03em;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 12px;
  flex: 1;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-3);
  transition: all var(--t) var(--ease);
  white-space: nowrap;
}
.nav-item:hover { background: var(--surface-2); color: var(--ink); }
.nav-active { background: var(--primary-pale); color: var(--primary); }
.nav-icon { font-size: 16px; flex-shrink: 0; width: 20px; text-align: center; }
.nav-label { flex: 1; }
.nav-badge {
  background: var(--primary);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sidebar-bottom {
  padding: 16px 12px 0;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.user-block {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
}
.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.user-info { overflow: hidden; }
.user-name { font-size: 13px; font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.user-role { font-size: 11px; color: var(--ink-3); }
.logout-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-3);
  background: transparent;
  transition: all var(--t) var(--ease);
  white-space: nowrap;
}
.logout-btn:hover { background: var(--coral-pale); color: var(--coral); }

.collapse-btn {
  position: absolute;
  right: -14px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--surface);
  border: 1.5px solid var(--border);
  font-size: 14px;
  color: var(--ink-3);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  transition: all var(--t) var(--ease);
  z-index: 10;
}
.collapse-btn:hover { background: var(--primary-pale); color: var(--primary); border-color: var(--primary-soft); }

/* ── Main ────────────────────────────────────────── */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 32px;
  background: var(--surface);
  border-bottom: 1.5px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 5;
}
.topbar-left { display: flex; align-items: center; gap: 16px; }
.page-breadcrumb { display: flex; align-items: center; gap: 10px; }
.breadcrumb-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
}
.page-title { font-size: 18px; font-weight: 700; color: var(--ink); }
.topbar-right { display: flex; align-items: center; gap: 12px; }
.user-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  padding: 6px 14px 6px 8px;
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-2);
}
.user-avatar-sm {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}
.content-area {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
}
</style>
