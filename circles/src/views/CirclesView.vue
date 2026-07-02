<template>
  <AppShell>
    <div class="circles-page">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h2 class="page-h">Browse Circles</h2>
          <p class="page-sub">{{ filtered.length }} circle{{ filtered.length !== 1 ? 's' : '' }} available</p>
        </div>
      </div>

      <!-- Filters -->
      <CircleFilters v-model="filters" />

      <!-- Grid -->
      <transition-group name="grid" tag="div" class="circles-grid">
        <CircleCard
          v-for="c in filtered"
          :key="c.id"
          :circle="c"
          @join="handleJoin"
          @enter="handleEnter"
          @open="selected = c"
        />
      </transition-group>

      <div v-if="filtered.length === 0" class="no-results">
        <div class="nr-icon">◎</div>
        <h3>No circles found</h3>
        <p>Try adjusting your filters or search terms.</p>
        <button class="btn btn-ghost btn-sm" @click="resetFilters">Clear filters</button>
      </div>

      <!-- Detail modal -->
      <Transition name="modal">
        <div v-if="selected" class="modal-backdrop" @click.self="selected = null">
          <div class="modal-box">
            <button class="modal-close" @click="selected = null">✕</button>
            <div class="modal-stripe" :style="{ background: typeConf(selected.type).color }" />
            <div class="modal-body">
              <div class="modal-meta">
                <span class="badge" :class="typeConf(selected.type).cls">{{ selected.type }}</span>
                <span class="modal-focus">{{ selected.focus }}</span>
              </div>
              <h2 class="modal-title">{{ selected.title }}</h2>
              <p class="modal-desc">{{ selected.description }}</p>

              <div class="modal-details">
                <div class="detail-row">
                  <span class="detail-icon">👤</span>
                  <span><strong>Coach:</strong> {{ selected.coach }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-icon">📅</span>
                  <span><strong>Date:</strong> {{ formatDate(selected.dateStarting) }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-icon">🕐</span>
                  <span><strong>Time:</strong> {{ selected.timeStarting }} – {{ selected.timeEnding }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-icon">👥</span>
                  <div class="spots-info">
                    <span><strong>Spots:</strong> {{ selected.spotsLimit - selected.spotsLeft }} / {{ selected.spotsLimit }} filled</span>
                    <div class="spot-dots-lg">
                      <span
                        v-for="i in selected.spotsLimit"
                        :key="i"
                        class="sdot"
                        :style="i <= (selected.spotsLimit - selected.spotsLeft) ? { background: typeConf(selected.type).color } : {}"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div class="modal-actions">
                <button
                  v-if="selected.enrolled"
                  class="btn btn-teal"
                  @click="handleEnter(selected)"
                >Enter Circle →</button>
                <button
                  v-else-if="selected.spotsLeft > 0"
                  class="btn btn-primary"
                  @click="handleJoin(selected)"
                >Join Circle</button>
                <button v-else class="btn btn-ghost" disabled style="opacity:.5">Circle Full</button>
                <button v-if="selected.enrolled" class="btn btn-ghost" style="color:var(--coral)" @click="handleLeave(selected)">Leave Circle</button>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Join toast -->
      <Transition name="toast">
        <div v-if="toast" class="toast">
          <span class="toast-dot" />
          {{ toast }}
        </div>
      </Transition>
    </div>
  </AppShell>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import AppShell from '@/components/layout/AppShell.vue'
import CircleCard from '@/components/circles/CircleCard.vue'
import CircleFilters from '@/components/circles/CircleFilters.vue'
import { useCirclesStore, TYPE_CONFIG } from '@/stores/circles'

const circles = useCirclesStore()
const router  = useRouter()

const selected = ref(null)
const toast    = ref('')
let toastTimer = null

const filters = ref({ search: '', type: '', focus: '', openOnly: false })

const filtered = computed(() => {
  let list = circles.circles
  const { search, type, focus, openOnly } = filters.value
  if (search) list = list.filter(c => c.title.toLowerCase().includes(search.toLowerCase()) || c.coach.toLowerCase().includes(search.toLowerCase()) || c.focus.toLowerCase().includes(search.toLowerCase()))
  if (type)   list = list.filter(c => c.type === type)
  if (focus)  list = list.filter(c => c.focus === focus)
  if (openOnly) list = list.filter(c => c.status === 'open')
  return list
})

function typeConf(type) { return TYPE_CONFIG[type] || TYPE_CONFIG['Workshop'] }
function formatDate(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 3000)
}

function handleJoin(c) {
  circles.joinCircle(c.id)
  if (selected.value?.id === c.id) selected.value = circles.getById(c.id)
  showToast(`Joined "${c.title}"!`)
}
function handleLeave(c) {
  circles.leaveCircle(c.id)
  if (selected.value?.id === c.id) selected.value = circles.getById(c.id)
  showToast(`Left "${c.title}".`)
}
function handleEnter(c) {
  selected.value = null
  router.push(`/circles/${c.id}/room`)
}
function resetFilters() {
  filters.value = { search: '', type: '', focus: '', openOnly: false }
}
</script>

<style scoped>
.circles-page { display: flex; flex-direction: column; gap: 24px; }

.page-header { display: flex; align-items: flex-end; justify-content: space-between; }
.page-h { font-size: 26px; font-weight: 700; color: var(--ink); }
.page-sub { font-size: 14px; color: var(--ink-3); margin-top: 4px; }

/* Grid */
.circles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.grid-move,
.grid-enter-active,
.grid-leave-active { transition: all var(--t-slow) var(--ease); }
.grid-enter-from { opacity: 0; transform: scale(.96); }
.grid-leave-to   { opacity: 0; transform: scale(.96); }

/* No results */
.no-results { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 64px; text-align: center; }
.nr-icon { font-size: 48px; color: var(--ink-5); }
.no-results h3 { font-size: 20px; color: var(--ink-2); }
.no-results p  { font-size: 14px; color: var(--ink-3); }

/* Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(26,18,54,.5);
  backdrop-filter: blur(4px);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.modal-box {
  background: var(--surface);
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 520px;
  overflow: hidden;
  box-shadow: var(--shadow-xl);
  position: relative;
}
.modal-close {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 13px;
  color: var(--ink-3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  transition: all var(--t) var(--ease);
}
.modal-close:hover { background: var(--coral-pale); color: var(--coral); }
.modal-stripe { height: 5px; }
.modal-body { padding: 28px; display: flex; flex-direction: column; gap: 16px; }
.modal-meta { display: flex; align-items: center; gap: 10px; }
.modal-focus { font-size: 12px; color: var(--ink-3); background: var(--surface-2); padding: 3px 10px; border-radius: var(--radius-full); }
.modal-title { font-size: 24px; font-weight: 700; color: var(--ink); }
.modal-desc { font-size: 14px; color: var(--ink-3); line-height: 1.65; }
.modal-details { display: flex; flex-direction: column; gap: 10px; padding: 16px; background: var(--surface-2); border-radius: var(--radius-md); }
.detail-row { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; color: var(--ink-2); }
.detail-icon { width: 20px; flex-shrink: 0; }
.spots-info { display: flex; flex-direction: column; gap: 6px; }
.spot-dots-lg { display: flex; gap: 5px; }
.sdot { width: 10px; height: 10px; border-radius: 50%; background: var(--ink-5); transition: background var(--t) var(--ease); }
.modal-actions { display: flex; gap: 12px; flex-wrap: wrap; padding-top: 4px; }

.modal-enter-active, .modal-leave-active { transition: opacity var(--t) var(--ease); }
.modal-enter-active .modal-box, .modal-leave-active .modal-box { transition: transform var(--t) var(--ease); }
.modal-enter-from { opacity: 0; }
.modal-enter-from .modal-box { transform: scale(.95) translateY(8px); }
.modal-leave-to { opacity: 0; }

/* Toast */
.toast {
  position: fixed;
  bottom: 32px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--ink);
  color: #fff;
  padding: 12px 24px;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 500;
  box-shadow: var(--shadow-xl);
  z-index: 500;
  display: flex;
  align-items: center;
  gap: 8px;
}
.toast-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--teal); flex-shrink: 0; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(-50%) translateY(12px); }
.toast-enter-active, .toast-leave-active { transition: all var(--t-slow) var(--ease); }
</style>
