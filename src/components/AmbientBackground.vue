<script setup lang="ts">
import { onMounted, onScopeDispose, useTemplateRef } from 'vue'

interface Particle {
  originX: number
  x: number
  y: number
  radius: number
  speed: number
  swayAmp: number
  swaySpeed: number
  phase: number
  color: string
  alpha: number
  kind: 'bokeh' | 'star'
}

const COLORS = ['255, 176, 186', '255, 214, 150', '173, 221, 247', '190, 232, 208', '208, 192, 246']

const canvasRef = useTemplateRef<HTMLCanvasElement>('canvas')
let ctx: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let rafId = 0
let width = 0
let height = 0
let lastTime = 0

function createParticle(randomY: boolean): Particle {
  const kind: Particle['kind'] = Math.random() < 0.3 ? 'star' : 'bokeh'
  const originX = Math.random() * width
  return {
    originX,
    x: originX,
    y: randomY ? Math.random() * height : height + 40,
    radius: kind === 'star' ? 4 + Math.random() * 7 : 8 + Math.random() * 44,
    speed: kind === 'star' ? 7 + Math.random() * 10 : 10 + Math.random() * 22,
    swayAmp: 8 + Math.random() * 26,
    swaySpeed: 0.0004 + Math.random() * 0.0007,
    phase: Math.random() * Math.PI * 2,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    alpha: kind === 'star' ? 0.45 + Math.random() * 0.4 : 0.1 + Math.random() * 0.2,
    kind
  }
}

function rebuildParticles() {
  const count = Math.min(46, Math.max(20, Math.round((width * height) / 46000)))
  particles = Array.from({ length: count }, () => createParticle(true))
}

function resize() {
  const canvas = canvasRef.value
  if (!canvas) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  width = window.innerWidth
  height = window.innerHeight
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  ctx = canvas.getContext('2d')
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  rebuildParticles()
}

function drawStar(particle: Particle) {
  if (!ctx) return
  const { x, y, radius: r, color, alpha } = particle
  ctx.save()
  ctx.translate(x, y)
  ctx.globalAlpha = alpha
  ctx.fillStyle = `rgb(${color})`
  ctx.beginPath()
  ctx.moveTo(0, -r)
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0)
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r)
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0)
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r)
  ctx.fill()
  ctx.restore()
}

function drawBokeh(particle: Particle) {
  if (!ctx) return
  const { x, y, radius: r, color, alpha } = particle
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r)
  gradient.addColorStop(0, `rgba(${color}, ${alpha})`)
  gradient.addColorStop(0.55, `rgba(${color}, ${alpha * 0.55})`)
  gradient.addColorStop(1, `rgba(${color}, 0)`)
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function render(time: number) {
  const delta = lastTime === 0 ? 0 : Math.min((time - lastTime) / 1000, 0.05)
  lastTime = time
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  for (const particle of particles) {
    if (!reduceMotion) {
      particle.y -= particle.speed * delta
      particle.x = particle.originX + Math.sin(time * particle.swaySpeed + particle.phase) * particle.swayAmp
      if (particle.y < -particle.radius - 40) {
        Object.assign(particle, createParticle(false))
      }
    }
    if (particle.kind === 'star') {
      const twinkle = reduceMotion ? 1 : 0.7 + 0.3 * Math.sin(time * 0.002 + particle.phase)
      drawStar({ ...particle, alpha: particle.alpha * twinkle })
    } else {
      drawBokeh(particle)
    }
  }
}

function loop(time: number) {
  if (!document.hidden) render(time)
  rafId = requestAnimationFrame(loop)
}

onMounted(() => {
  resize()
  window.addEventListener('resize', resize)
  rafId = requestAnimationFrame(loop)
})

onScopeDispose(() => {
  cancelAnimationFrame(rafId)
  window.removeEventListener('resize', resize)
})
</script>

<template>
  <div class="ambient" aria-hidden="true">
    <div class="ambient-blob blob-pink"></div>
    <div class="ambient-blob blob-butter"></div>
    <div class="ambient-blob blob-sky"></div>
    <div class="ambient-blob blob-mint"></div>
    <canvas ref="canvas" class="ambient-canvas"></canvas>
    <div class="ambient-vignette"></div>
  </div>
</template>

<style scoped>
.ambient {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  background: linear-gradient(135deg, #fff9f0 0%, #fff2e4 44%, #fdf1f4 100%);
}

.ambient-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.55;
  will-change: transform;
}

.blob-pink {
  width: 46vw;
  height: 46vw;
  top: -16vw;
  left: -10vw;
  background: radial-gradient(circle at 40% 40%, rgba(255, 176, 190, 0.85), rgba(255, 176, 190, 0) 70%);
  animation: blob-drift-a 22s ease-in-out infinite alternate;
}

.blob-butter {
  width: 40vw;
  height: 40vw;
  top: -14vw;
  right: -8vw;
  background: radial-gradient(circle at 50% 50%, rgba(255, 224, 150, 0.8), rgba(255, 224, 150, 0) 70%);
  animation: blob-drift-b 26s ease-in-out infinite alternate;
}

.blob-sky {
  width: 42vw;
  height: 42vw;
  bottom: -18vw;
  left: 14vw;
  background: radial-gradient(circle at 50% 50%, rgba(169, 217, 245, 0.7), rgba(169, 217, 245, 0) 70%);
  animation: blob-drift-b 24s ease-in-out -6s infinite alternate;
}

.blob-mint {
  width: 34vw;
  height: 34vw;
  bottom: -14vw;
  right: 4vw;
  background: radial-gradient(circle at 50% 50%, rgba(184, 230, 207, 0.75), rgba(184, 230, 207, 0) 70%);
  animation: blob-drift-a 20s ease-in-out -4s infinite alternate;
}

.ambient-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.ambient-vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at center, transparent 52%, rgba(255, 226, 204, 0.28) 100%);
}

@keyframes blob-drift-a {
  from {
    transform: translate3d(0, 0, 0) scale(1);
  }
  to {
    transform: translate3d(4vw, 3vh, 0) scale(1.08);
  }
}

@keyframes blob-drift-b {
  from {
    transform: translate3d(0, 0, 0) scale(1.04);
  }
  to {
    transform: translate3d(-4vw, 4vh, 0) scale(0.96);
  }
}
</style>
