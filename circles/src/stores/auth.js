import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const MOCK_USERS = [
  { id: 1, name: 'Alex Johnson', email: 'user@ok-good.de', password: 'user123', role: 'user', title: 'Senior Marketing Manager', company: 'Acme Corp' },
  { id: 2, name: 'Sarah Chen', email: 'coach@ok-good.de', password: 'coach123', role: 'coach', title: 'Executive Coach', company: 'Punkt·Punkt·Punkt' },
  { id: 3, name: 'Admin', email: 'admin@ok-good.de', password: 'admin123', role: 'admin', title: 'Platform Administrator', company: 'Punkt·Punkt·Punkt' },
]

const AVATAR_COLORS = ['#7B5EA7', '#10A995', '#EF7B52', '#D4689A', '#DFA938', '#5CA880']

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('hhl_user') || 'null'))

  const isLoggedIn = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isCoach = computed(() => user.value?.role === 'coach' || user.value?.role === 'admin')

  function avatarColor(name) {
    const idx = (name || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length
    return AVATAR_COLORS[idx]
  }

  function initials(name) {
    return (name || '??').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  }

  function login(email, password) {
    const found = MOCK_USERS.find(u => u.email === email && u.password === password)
    if (!found) return { ok: false, error: 'Invalid email or password.' }
    const { password: _, ...safe } = found
    user.value = safe
    localStorage.setItem('hhl_user', JSON.stringify(safe))
    return { ok: true }
  }

  function register(name, email, password) {
    if (MOCK_USERS.find(u => u.email === email)) return { ok: false, error: 'Email already registered.' }
    const newUser = { id: Date.now(), name, email, role: 'user', title: 'Professional', company: '' }
    MOCK_USERS.push({ ...newUser, password })
    user.value = newUser
    localStorage.setItem('hhl_user', JSON.stringify(newUser))
    return { ok: true }
  }

  function logout() {
    user.value = null
    localStorage.removeItem('hhl_user')
  }

  return { user, isLoggedIn, isAdmin, isCoach, login, register, logout, avatarColor, initials }
})
