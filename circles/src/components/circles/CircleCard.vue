<template>
  <div class="circle-card card card-hover" @click="emit('open', circle)">
    <!-- Type stripe -->
    <div class="card-stripe" :style="{ background: typeConf.color }" />

    <div class="card-body">
      <!-- Header row -->
      <div class="card-header">
        <span class="badge" :class="typeConf.cls">
          <span class="dot">●</span> {{ circle.type }}
        </span>
        <span class="focus-chip">{{ circle.focus }}</span>
      </div>

      <!-- Title -->
      <h3 class="card-title">{{ circle.title }}</h3>

      <!-- Coach -->
      <div class="coach-row">
        <div class="avatar-sm" :style="{ background: avatarColor(circle.coach) }">
          {{ initials(circle.coach) }}
        </div>
        <span class="coach-name">{{ circle.coach }}</span>
      </div>

      <!-- Description -->
      <p class="card-desc">{{ circle.description }}</p>

      <!-- Footer -->
      <div class="card-footer">
        <div class="spots-block">
          <!-- Spot dots -->
          <div class="spot-dots">
            <span
              v-for="i in circle.spotsLimit"
              :key="i"
              class="spot-dot"
              :class="{ filled: i <= (circle.spotsLimit - circle.spotsLeft) }"
              :style="i <= (circle.spotsLimit - circle.spotsLeft) ? { background: typeConf.color } : {}"
            />
          </div>
          <span class="spots-label">
            <span :class="circle.spotsLeft === 0 ? 'text-full' : circle.spotsLeft <= 2 ? 'text-low' : ''">
              {{ circle.spotsLeft === 0 ? 'Full' : `${circle.spotsLeft} spot${circle.spotsLeft !== 1 ? 's' : ''} left` }}
            </span>
          </span>
        </div>

        <div class="date-block">
          <span class="date-icon">📅</span>
          <span>{{ formatDate(circle.dateStarting) }}</span>
          <span class="time-sep">·</span>
          <span>{{ circle.timeStarting }}</span>
        </div>
      </div>

      <!-- Action -->
      <div class="card-action">
        <button
          v-if="circle.enrolled"
          class="btn btn-teal btn-sm"
          @click.stop="emit('enter', circle)"
        >
          Enter Circle →
        </button>
        <button
          v-else-if="circle.spotsLeft > 0"
          class="btn btn-primary btn-sm"
          @click.stop="emit('join', circle)"
        >
          Join Circle
        </button>
        <button v-else class="btn btn-ghost btn-sm" disabled style="opacity:.5;cursor:not-allowed">
          Circle Full
        </button>

        <span v-if="circle.enrolled" class="enrolled-badge">
          <span class="enrolled-dot" />Enrolled
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { TYPE_CONFIG } from '@/stores/circles'

const props = defineProps({
  circle: { type: Object, required: true }
})
const emit = defineEmits(['join', 'enter', 'open'])

const typeConf = computed(() => TYPE_CONFIG[props.circle.type] || TYPE_CONFIG['Workshop'])

const COLORS = ['#7B5EA7','#10A995','#EF7B52','#D4689A','#DFA938','#5CA880']
function avatarColor(name) {
  return COLORS[(name || '').split('').reduce((a,c) => a + c.charCodeAt(0), 0) % COLORS.length]
}
function initials(name) {
  return (name||'?').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)
}
function formatDate(d) {
  if (!d) return ''
  const dt = new Date(d + 'T00:00:00')
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
</script>

<style scoped>
.circle-card {
  position: relative;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  height: 100%;
}
.card-stripe {
  height: 4px;
  width: 100%;
}
.card-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  flex: 1;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.dot { font-size: 10px; }
.focus-chip {
  margin-left: auto;
  font-size: 11px;
  font-weight: 500;
  color: var(--ink-3);
  background: var(--surface-2);
  padding: 3px 9px;
  border-radius: var(--radius-full);
}
.card-title {
  font-size: 17px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.25;
}
.coach-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.avatar-sm {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.coach-name { font-size: 13px; color: var(--ink-3); font-weight: 500; }
.card-desc {
  font-size: 13px;
  color: var(--ink-3);
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: auto;
  padding-top: 4px;
}
.spots-block { display: flex; flex-direction: column; gap: 5px; }
.spot-dots {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.spot-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ink-5);
  transition: background var(--t) var(--ease);
}
.spots-label { font-size: 12px; color: var(--ink-3); font-weight: 500; }
.text-full { color: var(--coral); }
.text-low  { color: var(--gold); }
.date-block {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--ink-3);
}
.date-icon { font-size: 11px; }
.time-sep { color: var(--ink-5); margin: 0 1px; }
.card-action {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 4px;
  border-top: 1px solid var(--border);
  margin-top: 4px;
}
.enrolled-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--teal);
  font-weight: 500;
}
.enrolled-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--teal);
  animation: pulse-ring 2s infinite;
}
</style>
