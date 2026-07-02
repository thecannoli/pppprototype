<template>
  <AppShell>
    <div class="calendar-page">
      <!-- Month nav -->
      <div class="cal-header">
        <div>
          <h2 class="cal-month">{{ monthLabel }}</h2>
          <p class="cal-sub">{{ enrolledThisMonth.length }} of your circles this month</p>
        </div>
        <div class="cal-nav">
          <button class="cal-nav-btn" @click="prevMonth">‹</button>
          <button class="cal-today-btn" @click="goToday">Today</button>
          <button class="cal-nav-btn" @click="nextMonth">›</button>
        </div>
      </div>

      <div class="cal-layout">
        <!-- Calendar grid -->
        <div class="cal-grid-wrap">
          <!-- Day headers -->
          <div class="day-headers">
            <div v-for="d in dayHeaders" :key="d" class="day-header">{{ d }}</div>
          </div>

          <!-- Week rows -->
          <div class="cal-grid">
            <div
              v-for="(day, i) in calDays"
              :key="i"
              class="cal-day"
              :class="{
                'other-month': !day.current,
                'is-today': day.isToday,
                'has-circles': day.circles.length > 0,
                selected: selectedDate === day.dateStr
              }"
              @click="selectDay(day)"
            >
              <div class="day-num">{{ day.date.getDate() }}</div>
              <div class="day-circles">
                <div
                  v-for="(c, ci) in day.circles.slice(0, 3)"
                  :key="c.id"
                  class="day-circle-dot"
                  :style="{ background: typeConf(c.type).color }"
                  :title="c.title"
                />
                <span v-if="day.circles.length > 3" class="day-more">+{{ day.circles.length - 3 }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar: day detail -->
        <div class="cal-sidebar">
          <div class="cal-sidebar-header">
            <div v-if="selectedDay">
              <div class="sel-date">{{ formatSelectedDate }}</div>
              <div class="sel-count">{{ selectedDayCircles.length }} circle{{ selectedDayCircles.length !== 1 ? 's' : '' }}</div>
            </div>
            <div v-else class="sel-placeholder">Select a date to see circles</div>
          </div>

          <div v-if="selectedDay && selectedDayCircles.length > 0" class="sel-circles">
            <div
              class="sel-circle-card"
              v-for="c in selectedDayCircles"
              :key="c.id"
              @click="gotoCircle(c)"
            >
              <div class="scc-stripe" :style="{ background: typeConf(c.type).color }" />
              <div class="scc-body">
                <div class="scc-meta">
                  <span class="badge" :class="typeConf(c.type).cls">{{ c.type }}</span>
                  <span class="scc-time">{{ c.timeStarting }}</span>
                </div>
                <div class="scc-title">{{ c.title }}</div>
                <div class="scc-coach">{{ c.coach }}</div>
                <div class="scc-status">
                  <span v-if="c.enrolled" class="enrolled-tag">
                    <span class="etag-dot" />Enrolled
                  </span>
                  <span v-else-if="c.spotsLeft > 0" class="open-tag">{{ c.spotsLeft }} spots left</span>
                  <span v-else class="full-tag">Full</span>
                </div>
              </div>
            </div>
          </div>

          <div v-else-if="selectedDay" class="no-circles-day">
            <div class="nc-icon">○</div>
            <p>No circles on this day.</p>
            <RouterLink to="/circles" class="btn btn-ghost btn-sm">Browse Circles</RouterLink>
          </div>

          <!-- All enrolled upcoming -->
          <div class="upcoming-list" v-if="!selectedDay">
            <div class="upl-title">Your upcoming circles</div>
            <div v-if="allUpcoming.length === 0" class="no-circles-day" style="padding:24px 0">
              <div class="nc-icon">○</div>
              <p>No circles enrolled yet.</p>
            </div>
            <div v-for="c in allUpcoming" :key="c.id" class="upl-item" @click="gotoCircle(c)">
              <div class="upl-date">
                <div class="upl-month">{{ getMonth(c.dateStarting) }}</div>
                <div class="upl-day">{{ getDay(c.dateStarting) }}</div>
              </div>
              <div class="upl-body">
                <div class="upl-name">{{ c.title }}</div>
                <div class="upl-meta">{{ c.timeStarting }} · {{ c.coach }}</div>
              </div>
              <div class="upl-dot" :style="{ background: typeConf(c.type).color }" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppShell>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import AppShell from '@/components/layout/AppShell.vue'
import { useCirclesStore, TYPE_CONFIG } from '@/stores/circles'

const circles = useCirclesStore()
const router  = useRouter()

const today    = new Date()
const viewYear  = ref(today.getFullYear())
const viewMonth = ref(today.getMonth())
const selectedDate = ref(null)

const dayHeaders = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

function typeConf(t) { return TYPE_CONFIG[t] || TYPE_CONFIG['Workshop'] }

const monthLabel = computed(() =>
  new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
)

const calDays = computed(() => {
  const year  = viewYear.value
  const month = viewMonth.value
  const first = new Date(year, month, 1)
  const last  = new Date(year, month + 1, 0)
  const days  = []

  // Leading days from prev month
  for (let i = 0; i < first.getDay(); i++) {
    const d = new Date(year, month, -first.getDay() + i + 1)
    days.push(makeDay(d, false))
  }
  // Current month
  for (let i = 1; i <= last.getDate(); i++) {
    const d = new Date(year, month, i)
    days.push(makeDay(d, true))
  }
  // Trailing days
  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(year, month + 1, i)
    days.push(makeDay(d, false))
  }
  return days
})

function makeDay(date, current) {
  const dateStr = toDateStr(date)
  const isToday = dateStr === toDateStr(today)
  const dayCircles = circles.circles.filter(c => c.dateStarting === dateStr)
  return { date, dateStr, current, isToday, circles: dayCircles }
}

function toDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

const selectedDay = computed(() => calDays.value.find(d => d.dateStr === selectedDate.value) || null)
const selectedDayCircles = computed(() => selectedDay.value?.circles || [])

const formatSelectedDate = computed(() => {
  if (!selectedDate.value) return ''
  return new Date(selectedDate.value + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
})

const enrolledThisMonth = computed(() =>
  circles.enrolled.filter(c => {
    const d = new Date(c.dateStarting + 'T00:00:00')
    return d.getMonth() === viewMonth.value && d.getFullYear() === viewYear.value
  })
)

const allUpcoming = computed(() =>
  circles.enrolled
    .filter(c => c.dateStarting >= toDateStr(today))
    .sort((a,b) => a.dateStarting.localeCompare(b.dateStarting))
)

function selectDay(day) {
  selectedDate.value = selectedDate.value === day.dateStr ? null : day.dateStr
}
function prevMonth() {
  if (viewMonth.value === 0) { viewYear.value--; viewMonth.value = 11 }
  else viewMonth.value--
  selectedDate.value = null
}
function nextMonth() {
  if (viewMonth.value === 11) { viewYear.value++; viewMonth.value = 0 }
  else viewMonth.value++
  selectedDate.value = null
}
function goToday() {
  viewYear.value  = today.getFullYear()
  viewMonth.value = today.getMonth()
  selectedDate.value = toDateStr(today)
}
function getMonth(d) { return new Date(d+'T00:00:00').toLocaleDateString('en-US',{month:'short'}) }
function getDay(d)   { return new Date(d+'T00:00:00').getDate() }
function gotoCircle(c) { router.push('/circles') }
</script>

<style scoped>
.calendar-page { display: flex; flex-direction: column; gap: 24px; }

.cal-header { display: flex; align-items: flex-end; justify-content: space-between; }
.cal-month { font-size: 28px; font-weight: 700; color: var(--ink); }
.cal-sub { font-size: 14px; color: var(--ink-3); margin-top: 4px; }
.cal-nav { display: flex; align-items: center; gap: 8px; }
.cal-nav-btn {
  width: 36px; height: 36px; border-radius: 50%;
  border: 1.5px solid var(--border);
  background: var(--surface);
  color: var(--ink-2);
  font-size: 18px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: all var(--t) var(--ease);
}
.cal-nav-btn:hover { background: var(--primary-pale); border-color: var(--primary-soft); color: var(--primary); }
.cal-today-btn {
  padding: 8px 16px; border-radius: var(--radius-full);
  border: 1.5px solid var(--border); background: var(--surface);
  font-size: 13px; font-weight: 500; color: var(--ink-2);
  cursor: pointer; transition: all var(--t) var(--ease);
}
.cal-today-btn:hover { background: var(--primary-pale); border-color: var(--primary-soft); color: var(--primary); }

.cal-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 20px;
  align-items: start;
}

/* Grid */
.cal-grid-wrap {
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}
.day-headers {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  background: var(--surface-2);
  border-bottom: 1px solid var(--border);
}
.day-header { padding: 10px 0; text-align: center; font-size: 12px; font-weight: 600; color: var(--ink-3); text-transform: uppercase; letter-spacing: .05em; }
.cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); }

.cal-day {
  min-height: 90px;
  padding: 8px;
  border-right: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  cursor: pointer;
  transition: background var(--t) var(--ease);
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.cal-day:hover { background: var(--primary-pale); }
.cal-day:nth-child(7n) { border-right: none; }
.cal-day.other-month { background: var(--surface-2); }
.cal-day.other-month .day-num { color: var(--ink-5); }
.cal-day.is-today .day-num {
  background: var(--primary);
  color: #fff;
  border-radius: 50%;
  width: 26px; height: 26px;
  display: flex; align-items: center; justify-content: center;
}
.cal-day.selected { background: var(--primary-pale); }
.cal-day.selected::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 2px solid var(--primary);
  border-radius: 0;
  pointer-events: none;
}

.day-num { font-size: 13px; font-weight: 600; color: var(--ink-2); }
.day-circles { display: flex; gap: 3px; flex-wrap: wrap; margin-top: 4px; align-items: center; }
.day-circle-dot { width: 7px; height: 7px; border-radius: 50%; }
.day-more { font-size: 10px; color: var(--ink-3); font-weight: 500; }

/* Sidebar */
.cal-sidebar {
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}
.cal-sidebar-header {
  padding: 20px;
  border-bottom: 1px solid var(--border);
  background: var(--surface-2);
}
.sel-date { font-size: 16px; font-weight: 700; color: var(--ink); }
.sel-count { font-size: 13px; color: var(--ink-3); margin-top: 2px; }
.sel-placeholder { font-size: 14px; color: var(--ink-4); }

.sel-circles { display: flex; flex-direction: column; gap: 2px; padding: 12px; max-height: 480px; overflow-y: auto; }
.sel-circle-card {
  display: flex;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--border);
  overflow: hidden;
  cursor: pointer;
  transition: all var(--t) var(--ease);
}
.sel-circle-card:hover { transform: translateX(2px); box-shadow: var(--shadow-sm); border-color: var(--primary-soft); }
.scc-stripe { width: 4px; flex-shrink: 0; }
.scc-body { flex: 1; padding: 12px; display: flex; flex-direction: column; gap: 5px; }
.scc-meta { display: flex; align-items: center; gap: 8px; }
.scc-time { font-size: 11px; color: var(--ink-4); margin-left: auto; }
.scc-title { font-size: 13px; font-weight: 600; color: var(--ink); }
.scc-coach { font-size: 12px; color: var(--ink-3); }
.scc-status { display: flex; }
.enrolled-tag { display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--teal); font-weight: 500; }
.etag-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--teal); }
.open-tag { font-size: 11px; color: var(--primary); font-weight: 500; }
.full-tag { font-size: 11px; color: var(--coral); font-weight: 500; }

.no-circles-day { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 32px; text-align: center; }
.nc-icon { font-size: 28px; color: var(--ink-5); }
.no-circles-day p { font-size: 13px; color: var(--ink-4); }

.upcoming-list { padding: 16px; display: flex; flex-direction: column; gap: 4px; }
.upl-title { font-size: 12px; font-weight: 600; color: var(--ink-3); text-transform: uppercase; letter-spacing: .05em; margin-bottom: 8px; }
.upl-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background var(--t) var(--ease);
}
.upl-item:hover { background: var(--surface-2); }
.upl-date { width: 36px; text-align: center; flex-shrink: 0; }
.upl-month { font-size: 9px; text-transform: uppercase; color: var(--ink-4); letter-spacing: .05em; }
.upl-day { font-size: 20px; font-weight: 700; color: var(--ink); font-family: 'Camera', 'Manrope', sans-serif; line-height: 1; }
.upl-body { flex: 1; min-width: 0; }
.upl-name { font-size: 13px; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.upl-meta { font-size: 11px; color: var(--ink-3); }
.upl-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
</style>
