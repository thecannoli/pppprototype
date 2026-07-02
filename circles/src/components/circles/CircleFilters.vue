<template>
  <div class="filters-wrap">
    <!-- Search -->
    <div class="search-box">
      <span class="search-icon">⌕</span>
      <input
        class="search-input"
        type="text"
        placeholder="Search circles…"
        :value="modelValue.search"
        @input="update('search', $event.target.value)"
      />
    </div>

    <!-- Pills row -->
    <div class="filter-row">
      <!-- Type filter -->
      <div class="pill-group">
        <span class="filter-label">Type</span>
        <button
          v-for="t in ['All', ...TYPE_LIST]"
          :key="t"
          class="pill"
          :class="{ active: modelValue.type === (t === 'All' ? '' : t) }"
          @click="update('type', t === 'All' ? '' : t)"
        >{{ t }}</button>
      </div>

      <!-- Focus filter -->
      <div class="pill-group">
        <span class="filter-label">Focus</span>
        <button
          v-for="f in ['All', ...FOCUS_LIST]"
          :key="f"
          class="pill"
          :class="{ active: modelValue.focus === (f === 'All' ? '' : f) }"
          @click="update('focus', f === 'All' ? '' : f)"
        >{{ f }}</button>
      </div>

      <!-- Availability toggle -->
      <div class="pill-group">
        <span class="filter-label">Show</span>
        <button class="pill" :class="{ active: !modelValue.openOnly }" @click="update('openOnly', false)">All</button>
        <button class="pill" :class="{ active: modelValue.openOnly }" @click="update('openOnly', true)">Open only</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { TYPE_LIST, FOCUS_LIST } from '@/stores/circles'

const props = defineProps({ modelValue: { type: Object, required: true } })
const emit  = defineEmits(['update:modelValue'])

function update(key, val) {
  emit('update:modelValue', { ...props.modelValue, [key]: val })
}
</script>

<style scoped>
.filters-wrap { display: flex; flex-direction: column; gap: 16px; }
.search-box { position: relative; }
.search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); font-size: 18px; color: var(--ink-4); pointer-events: none; }
.search-input { width: 100%; padding: 11px 16px 11px 42px; border: 1.5px solid var(--border); border-radius: var(--radius-full); font-size: 14px; color: var(--ink); background: var(--surface); transition: border-color var(--t) var(--ease), box-shadow var(--t) var(--ease); }
.search-input:focus { outline: none; border-color: var(--primary-soft); box-shadow: 0 0 0 3px rgba(123,94,167,.1); }
.search-input::placeholder { color: var(--ink-4); }
.filter-row { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }
.pill-group { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.filter-label { font-size: 12px; font-weight: 600; color: var(--ink-3); text-transform: uppercase; letter-spacing: .05em; margin-right: 2px; white-space: nowrap; }
.pill { padding: 5px 14px; border-radius: var(--radius-full); font-size: 12.5px; font-weight: 500; border: 1.5px solid var(--border); background: var(--surface); color: var(--ink-3); cursor: pointer; transition: all var(--t) var(--ease); white-space: nowrap; }
.pill:hover { border-color: var(--primary-soft); color: var(--primary); background: var(--primary-pale); }
.pill.active { background: var(--primary); border-color: var(--primary); color: #fff; }
</style>
