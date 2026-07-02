<template>
  <AppShell>
    <div class="admin-page">
      <!-- Header -->
      <div class="admin-header">
        <div>
          <h2 class="admin-title">Admin Panel</h2>
          <p class="admin-sub">Manage circles, coaches, and platform settings</p>
        </div>
        <button class="btn btn-primary" @click="openAddModal">+ New Circle</button>
      </div>

      <!-- Stats -->
      <div class="admin-stats">
        <div class="astat" v-for="s in adminStats" :key="s.label">
          <div class="astat-val" :style="{ color: s.color }">{{ s.value }}</div>
          <div class="astat-label">{{ s.label }}</div>
        </div>
      </div>

      <!-- Circles table -->
      <div class="table-card card">
        <div class="table-header">
          <h3 class="table-title">All Circles</h3>
          <input v-model="tableSearch" class="input" style="width:240px" placeholder="Search circles…" />
        </div>

        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Coach</th>
                <th>Type</th>
                <th>Focus</th>
                <th>Date</th>
                <th>Spots</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in filteredCircles" :key="c.id" class="table-row">
                <td class="td-title">{{ c.title }}</td>
                <td class="td-coach">{{ c.coach }}</td>
                <td><span class="badge" :class="typeConf(c.type).cls">{{ c.type }}</span></td>
                <td class="td-focus">{{ c.focus }}</td>
                <td class="td-date">{{ formatDate(c.dateStarting) }}</td>
                <td class="td-spots">
                  <div class="spots-mini">
                    <div class="spots-bar-track">
                      <div
                        class="spots-bar-fill"
                        :style="{ width: `${(1 - c.spotsLeft/c.spotsLimit)*100}%`, background: typeConf(c.type).color }"
                      />
                    </div>
                    <span>{{ c.spotsLeft }}/{{ c.spotsLimit }}</span>
                  </div>
                </td>
                <td>
                  <span class="status-badge" :class="c.status">{{ c.status }}</span>
                </td>
                <td class="td-actions">
                  <button class="action-btn edit" @click="openEdit(c)" title="Edit">✏️</button>
                  <button class="action-btn delete" @click="confirmDelete(c)" title="Delete">🗑</button>
                </td>
              </tr>
              <tr v-if="filteredCircles.length === 0">
                <td colspan="8" class="empty-row">No circles match your search.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Add / Edit Modal -->
      <Transition name="modal">
        <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
          <div class="modal-box admin-modal">
            <div class="modal-head">
              <h3>{{ editTarget ? 'Edit Circle' : 'New Circle' }}</h3>
              <button class="modal-close" @click="closeModal">✕</button>
            </div>

            <form @submit.prevent="handleSave" class="admin-form">
              <div class="form-grid">
                <div class="field" style="grid-column:span 2">
                  <label>Title</label>
                  <input v-model="form.title" class="input" placeholder="Circle title" required />
                </div>
                <div class="field">
                  <label>Coach</label>
                  <input v-model="form.coach" class="input" placeholder="Coach name" required />
                </div>
                <div class="field">
                  <label>Spots Limit</label>
                  <select v-model.number="form.spotsLimit" class="input">
                    <option v-for="n in 9" :key="n" :value="n">{{ n }}</option>
                  </select>
                </div>
                <div class="field">
                  <label>Type</label>
                  <select v-model="form.type" class="input" required>
                    <option v-for="t in TYPE_LIST" :key="t" :value="t">{{ t }}</option>
                  </select>
                </div>
                <div class="field">
                  <label>Focus</label>
                  <select v-model="form.focus" class="input" required>
                    <option v-for="f in FOCUS_LIST" :key="f" :value="f">{{ f }}</option>
                  </select>
                </div>
                <div class="field">
                  <label>Date</label>
                  <input v-model="form.dateStarting" class="input" type="date" required />
                </div>
                <div class="field">
                  <label>Start Time</label>
                  <input v-model="form.timeStarting" class="input" type="time" required />
                </div>
                <div class="field">
                  <label>End Time</label>
                  <input v-model="form.timeEnding" class="input" type="time" required />
                </div>
                <div class="field" style="grid-column:span 2">
                  <label>Description</label>
                  <textarea v-model="form.description" class="input" rows="3" placeholder="Describe this circle…" style="resize:vertical" />
                </div>
              </div>

              <div class="modal-actions">
                <button type="button" class="btn btn-ghost" @click="closeModal">Cancel</button>
                <button type="submit" class="btn btn-primary">{{ editTarget ? 'Save changes' : 'Create Circle' }}</button>
              </div>
            </form>
          </div>
        </div>
      </Transition>

      <!-- Delete confirm -->
      <Transition name="modal">
        <div v-if="deleteTarget" class="modal-backdrop" @click.self="deleteTarget=null">
          <div class="modal-box confirm-modal">
            <div class="confirm-icon">⚠️</div>
            <h3>Delete Circle?</h3>
            <p>Are you sure you want to delete <strong>"{{ deleteTarget.title }}"</strong>? This cannot be undone.</p>
            <div class="modal-actions" style="justify-content:center">
              <button class="btn btn-ghost" @click="deleteTarget=null">Cancel</button>
              <button class="btn" style="background:var(--coral);color:#fff" @click="doDelete">Delete</button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Toast -->
      <Transition name="toast">
        <div v-if="toast" class="toast">
          <span class="toast-dot" />{{ toast }}
        </div>
      </Transition>
    </div>
  </AppShell>
</template>

<script setup>
import { ref, computed } from 'vue'
import AppShell from '@/components/layout/AppShell.vue'
import { useCirclesStore, TYPE_CONFIG, TYPE_LIST, FOCUS_LIST } from '@/stores/circles'

const cs = useCirclesStore()

const tableSearch  = ref('')
const showModal    = ref(false)
const editTarget   = ref(null)
const deleteTarget = ref(null)
const toast        = ref('')
let toastTimer     = null

const BLANK_FORM = {
  title: '', coach: '', spotsLimit: 9, type: 'Workshop', focus: 'Marketing',
  dateStarting: '', timeStarting: '10:00', timeEnding: '11:30', description: ''
}
const form = ref({ ...BLANK_FORM })

function typeConf(t) { return TYPE_CONFIG[t] || TYPE_CONFIG['Workshop'] }
function formatDate(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const adminStats = computed(() => [
  { label: 'Total Circles', value: cs.circles.length, color: 'var(--primary)' },
  { label: 'Open Circles', value: cs.circles.filter(c=>c.status==='open').length, color: 'var(--teal)' },
  { label: 'Full Circles', value: cs.circles.filter(c=>c.status==='full').length, color: 'var(--coral)' },
  { label: 'Total Coaches', value: [...new Set(cs.circles.map(c=>c.coach))].length, color: 'var(--gold)' },
])

const filteredCircles = computed(() => {
  const q = tableSearch.value.toLowerCase()
  if (!q) return cs.circles
  return cs.circles.filter(c =>
    c.title.toLowerCase().includes(q) ||
    c.coach.toLowerCase().includes(q) ||
    c.type.toLowerCase().includes(q) ||
    c.focus.toLowerCase().includes(q)
  )
})

function openAddModal() {
  editTarget.value = null
  form.value = { ...BLANK_FORM }
  showModal.value = true
}
function openEdit(c) {
  editTarget.value = c
  form.value = {
    title: c.title, coach: c.coach, spotsLimit: c.spotsLimit,
    type: c.type, focus: c.focus, dateStarting: c.dateStarting,
    timeStarting: c.timeStarting, timeEnding: c.timeEnding, description: c.description
  }
  showModal.value = true
}
function closeModal() { showModal.value = false; editTarget.value = null }

function handleSave() {
  if (editTarget.value) {
    cs.updateCircle(editTarget.value.id, { ...form.value })
    showToast('Circle updated!')
  } else {
    cs.addCircle({ ...form.value })
    showToast('New circle created!')
  }
  closeModal()
}

function confirmDelete(c) { deleteTarget.value = c }
function doDelete() {
  cs.deleteCircle(deleteTarget.value.id)
  showToast(`"${deleteTarget.value.title}" deleted.`)
  deleteTarget.value = null
}

function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 3000)
}
</script>

<style scoped>
.admin-page { display: flex; flex-direction: column; gap: 24px; }

.admin-header { display: flex; align-items: flex-end; justify-content: space-between; }
.admin-title  { font-size: 26px; font-weight: 700; color: var(--ink); }
.admin-sub    { font-size: 14px; color: var(--ink-3); margin-top: 4px; }

/* Stats */
.admin-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.astat {
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border);
  padding: 20px 24px;
  box-shadow: var(--shadow-sm);
}
.astat-val { font-size: 36px; font-weight: 700; font-family: 'Camera', 'Manrope', sans-serif; line-height: 1; }
.astat-label { font-size: 13px; color: var(--ink-3); margin-top: 4px; }

/* Table */
.table-card { overflow: hidden; }
.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border);
}
.table-title { font-size: 16px; font-weight: 700; color: var(--ink); }
.table-wrap { overflow-x: auto; }
.table { width: 100%; border-collapse: collapse; font-size: 13px; }
.table th {
  padding: 11px 16px;
  text-align: left;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .05em;
  color: var(--ink-3);
  background: var(--surface-2);
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}
.table-row { transition: background var(--t) var(--ease); }
.table-row:hover { background: var(--surface-2); }
.table td { padding: 12px 16px; border-bottom: 1px solid var(--border); color: var(--ink-2); vertical-align: middle; }
.td-title { font-weight: 600; color: var(--ink); max-width: 220px; }
.td-coach { white-space: nowrap; }
.td-focus { white-space: nowrap; color: var(--ink-3); }
.td-date  { white-space: nowrap; color: var(--ink-3); }
.td-spots { }
.spots-mini { display: flex; align-items: center; gap: 8px; }
.spots-bar-track { width: 60px; height: 5px; background: var(--ink-5); border-radius: 3px; overflow: hidden; }
.spots-bar-fill { height: 100%; border-radius: 3px; transition: width var(--t) var(--ease); }
.status-badge {
  padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
}
.status-badge.open { background: var(--teal-pale); color: var(--teal); }
.status-badge.full { background: var(--coral-pale); color: var(--coral); }
.td-actions { display: flex; gap: 6px; }
.action-btn {
  width: 30px; height: 30px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 14px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: all var(--t) var(--ease);
}
.action-btn.delete:hover { background: var(--coral-pale); border-color: var(--coral-soft); }
.action-btn.edit:hover   { background: var(--primary-pale); border-color: var(--primary-soft); }
.empty-row { text-align: center; padding: 32px; color: var(--ink-4); font-size: 14px; }

/* Admin modal */
.admin-modal { max-width: 640px; }
.modal-head { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid var(--border); }
.modal-head h3 { font-size: 18px; font-weight: 700; color: var(--ink); }
.modal-close { width: 30px; height: 30px; border-radius: 50%; background: var(--surface-2); border: 1px solid var(--border); font-size: 12px; color: var(--ink-3); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all var(--t) var(--ease); }
.modal-close:hover { background: var(--coral-pale); color: var(--coral); }
.admin-form { padding: 24px; display: flex; flex-direction: column; gap: 20px; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.modal-actions { display: flex; justify-content: flex-end; gap: 10px; padding-top: 4px; }

/* Confirm modal */
.confirm-modal {
  max-width: 400px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
}
.confirm-icon { font-size: 36px; }
.confirm-modal h3 { font-size: 20px; color: var(--ink); }
.confirm-modal p { font-size: 14px; color: var(--ink-3); line-height: 1.5; }

/* Modal transitions */
.modal-backdrop {
  position: fixed; inset: 0;
  background: rgba(26,18,54,.5);
  backdrop-filter: blur(4px);
  z-index: 200;
  display: flex; align-items: center; justify-content: center;
  padding: 24px;
}
.modal-box {
  background: var(--surface);
  border-radius: var(--radius-xl);
  width: 100%;
  overflow: hidden;
  box-shadow: var(--shadow-xl);
}
.modal-enter-active, .modal-leave-active { transition: opacity var(--t) var(--ease); }
.modal-enter-active .modal-box, .modal-leave-active .modal-box { transition: transform var(--t) var(--ease); }
.modal-enter-from { opacity: 0; }
.modal-enter-from .modal-box { transform: scale(.95) translateY(8px); }
.modal-leave-to { opacity: 0; }

/* Toast */
.toast { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%); background: var(--ink); color: #fff; padding: 12px 24px; border-radius: var(--radius-full); font-size: 14px; font-weight: 500; box-shadow: var(--shadow-xl); z-index: 500; display: flex; align-items: center; gap: 8px; }
.toast-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--teal); flex-shrink: 0; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(-50%) translateY(12px); }
.toast-enter-active, .toast-leave-active { transition: all var(--t-slow) var(--ease); }
</style>
