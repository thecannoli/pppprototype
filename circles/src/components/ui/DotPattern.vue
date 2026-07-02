<template>
  <div class="dot-pattern-wrap" :class="variant">
    <canvas ref="canvas" class="dot-canvas" />
    <slot />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  variant: { type: String, default: 'purple' }, // purple | teal | coral
  animated: { type: Boolean, default: false },
})

const canvas = ref(null)
let raf = null

const COLORS = {
  purple: 'rgba(123,94,167,',
  teal:   'rgba(16,169,149,',
  coral:  'rgba(239,123,82,',
}

onMounted(() => {
  if (!props.animated) return
  const c = canvas.value
  const ctx = c.getContext('2d')
  const color = COLORS[props.variant] || COLORS.purple

  const dots = []
  let W, H

  function resize() {
    W = c.width  = c.offsetWidth
    H = c.height = c.offsetHeight
  }
  resize()
  window.addEventListener('resize', resize)

  // Seed dots
  for (let i = 0; i < 60; i++) {
    dots.push({
      x: Math.random() * 1200, y: Math.random() * 800,
      r: Math.random() * 2 + 1,
      alpha: Math.random() * 0.3 + 0.05,
      dx: (Math.random() - 0.5) * 0.3,
      dy: (Math.random() - 0.5) * 0.3,
    })
  }

  function draw() {
    ctx.clearRect(0, 0, W, H)
    dots.forEach(d => {
      d.x += d.dx; d.y += d.dy
      if (d.x < 0) d.x = W; if (d.x > W) d.x = 0
      if (d.y < 0) d.y = H; if (d.y > H) d.y = 0
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
      ctx.fillStyle = `${color}${d.alpha})`
      ctx.fill()
    })
    raf = requestAnimationFrame(draw)
  }
  draw()

  onUnmounted(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
  })
})
</script>

<style scoped>
.dot-pattern-wrap {
  position: relative;
  overflow: hidden;
}
.dot-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
