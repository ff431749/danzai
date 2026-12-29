<script setup lang="ts">
import { computed, useTemplateRef, watch } from 'vue'
import gsap from 'gsap'

type StagePhase = 'idle' | 'spinning' | 'landed'

const props = defineProps<{
  values: number[]
  phase: StagePhase
  roundNumber: number
  isExhausted: boolean
}>()

const numberListRef = useTemplateRef<HTMLElement>('numberList')
const haloRef = useTemplateRef<HTMLElement>('halo')

const layout = computed(() => {
  const count = props.values.length
  if (count <= 1) return 'single'
  if (count === 2) return 'duo'
  if (count === 3) return 'trio'
  if (count === 4) return 'quad'
  if (count <= 6) return 'six'
  return 'many'
})

const eyebrow = computed(() => {
  if (props.phase === 'spinning') {
    return props.values.length > 1 ? `正在抽取 ${props.values.length} 个幸运号码` : '幸运号码抽取中'
  }
  if (props.phase === 'landed') {
    if (props.values.length > 1) return `第 ${props.roundNumber} 轮 · 抽出 ${props.values.length} 个号码`
    return `第 ${props.roundNumber} 位幸运号码`
  }
  return props.isExhausted ? '号码已全部抽完' : '准备好了吗'
})

const hint = computed(() => {
  if (props.phase === 'spinning') {
    return props.values.length > 1 ? '号码正在飞速旋转，即将同步揭晓…' : '号码正在飞速旋转，即将揭晓…'
  }
  if (props.phase === 'landed') {
    const nums = props.values
    if (nums.length === 0) return ''
    if (nums.length <= 3) return `恭喜 ${nums.join('、')} 号，好运正在靠近你`
    return `恭喜 ${nums.slice(0, 3).join('、')} 等 ${nums.length} 个号码，好运正在靠近你`
  }
  return props.isExhausted ? '所有号码都已经找到主人啦' : '点击下方按钮，抽出幸运号码'
})

function playLanding() {
  const listEl = numberListRef.value
  const chips = listEl ? Array.from(listEl.querySelectorAll<HTMLElement>('.number-chip')) : []
  if (chips.length > 0) {
    gsap.killTweensOf(chips)
    gsap.fromTo(
      chips,
      { scale: 0.3, rotate: -8, opacity: 0, y: 26 },
      {
        scale: 1,
        rotate: 0,
        opacity: 1,
        y: 0,
        duration: 0.95,
        ease: 'elastic.out(1, 0.5)',
        stagger: 0.09
      }
    )
  }
  const haloEl = haloRef.value
  if (haloEl) {
    gsap.killTweensOf(haloEl)
    gsap.fromTo(haloEl, { scale: 0.55, opacity: 0.95 }, { scale: 1.4, opacity: 0, duration: 1.2, ease: 'power2.out' })
  }
}

watch(
  () => props.phase,
  (next, prev) => {
    if (next === 'landed' && prev === 'spinning') playLanding()
  }
)
</script>

<template>
  <section class="stage" :class="[`is-${phase}`, { 'is-exhausted': isExhausted }]">
    <div class="stage-card">
      <div class="stage-rays" aria-hidden="true"></div>
      <div ref="halo" class="stage-halo" aria-hidden="true"></div>
      <div class="stage-ring" aria-hidden="true"></div>

      <span class="stage-sticker stage-sticker-left" aria-hidden="true">LUCKY</span>
      <span class="stage-sticker stage-sticker-right" aria-hidden="true">100 DAYS</span>

      <div class="stage-head">
        <span class="stage-eyebrow">{{ eyebrow }}</span>
      </div>

      <div class="stage-number-wrap" :class="`layout-${layout}`" aria-live="polite">
        <div ref="numberList" class="number-grid">
          <template v-if="values.length === 0">
            <span class="number-chip">
              <span class="stage-number">?</span>
            </span>
          </template>
          <template v-else>
            <span v-for="(value, index) in values" :key="index" class="number-chip">
              <span class="stage-number">{{ value }}</span>
            </span>
          </template>
        </div>
      </div>

      <p class="stage-hint">{{ hint }}</p>

      <div class="stage-dots" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
}

.stage-card {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(6px, 1.4vh, 16px);
  padding: clamp(24px, 3vh, 38px) clamp(16px, 1.6vw, 28px);
  border-radius: clamp(28px, 2.4vw, 40px);
  background: radial-gradient(circle at 12% 12%, rgba(255, 190, 200, 0.38), transparent 36%),
    radial-gradient(circle at 88% 88%, rgba(255, 222, 162, 0.42), transparent 38%),
    linear-gradient(165deg, rgba(255, 255, 255, 0.92), rgba(255, 246, 238, 0.82));
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 40px 90px -48px rgba(190, 116, 108, 0.55), inset 0 1px 0 #fff;
  backdrop-filter: blur(16px);
  overflow: hidden;
  min-height: 0;
}

.stage-rays {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 150%;
  aspect-ratio: 1;
  margin: -75% 0 0 -75%;
  border-radius: 50%;
  background: repeating-conic-gradient(from 0deg, rgba(255, 205, 160, 0.2) 0deg 8deg, transparent 8deg 21deg);
  mask-image: radial-gradient(circle, transparent 26%, #000 44%, transparent 70%);
  -webkit-mask-image: radial-gradient(circle, transparent 26%, #000 44%, transparent 70%);
  animation: rays-spin 46s linear infinite;
  pointer-events: none;
  opacity: 0.85;
}

.stage-halo {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(72%, 580px);
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 190, 160, 0.5) 0%, rgba(255, 190, 160, 0.16) 42%, transparent 70%);
  filter: blur(6px);
  pointer-events: none;
}

.stage-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(62%, 480px);
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 2px dashed rgba(255, 158, 170, 0.4);
  animation: ring-spin 30s linear infinite;
  pointer-events: none;
}

.stage-sticker {
  position: absolute;
  top: clamp(16px, 2.4vh, 24px);
  z-index: 2;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px dashed rgba(90, 69, 69, 0.22);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: rgba(90, 69, 69, 0.46);
  pointer-events: none;
}

.stage-sticker-left {
  left: clamp(16px, 1.6vw, 26px);
  transform: rotate(-6deg);
}

.stage-sticker-right {
  right: clamp(16px, 1.6vw, 26px);
  transform: rotate(5deg);
}

.stage-head {
  position: relative;
  z-index: 2;
}

.stage-eyebrow {
  display: inline-flex;
  align-items: center;
  height: clamp(34px, 4.2vh, 42px);
  padding: 0 clamp(16px, 1.4vw, 24px);
  border-radius: 999px;
  background: rgba(255, 243, 232, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 10px 22px -16px rgba(190, 116, 108, 0.5);
  font-size: clamp(13px, 1vw, 17px);
  font-weight: 700;
  letter-spacing: 0.22em;
  color: #c27d6e;
  white-space: nowrap;
}

.stage-number-wrap {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: clamp(140px, 21vh, 240px);
  padding: 0 4px;
}

.number-grid {
  display: grid;
  justify-content: center;
  align-items: center;
  gap: clamp(8px, 0.9vw, 16px);
  width: 100%;
  max-width: 100%;
}

.layout-single .number-grid {
  grid-template-columns: minmax(0, auto);
}

.layout-duo .number-grid {
  grid-template-columns: repeat(2, max-content);
}

.layout-trio .number-grid {
  grid-template-columns: repeat(3, max-content);
}

.layout-quad .number-grid {
  grid-template-columns: repeat(2, max-content);
}

.layout-six .number-grid {
  grid-template-columns: repeat(3, max-content);
}

.layout-many .number-grid {
  grid-template-columns: repeat(5, max-content);
  gap: clamp(6px, 0.6vw, 12px);
}

.number-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  min-width: 0;
  will-change: transform;
}

.layout-duo .number-chip,
.layout-trio .number-chip,
.layout-quad .number-chip,
.layout-six .number-chip,
.layout-many .number-chip {
  padding: 0.16em 0.22em 0.1em;
  border-radius: clamp(16px, 1.5vw, 26px);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.97), rgba(255, 245, 235, 0.92));
  border: 1px solid rgba(255, 255, 255, 0.98);
  box-shadow: 0 18px 32px -22px rgba(190, 116, 108, 0.55), inset 0 1px 0 #fff;
}

.layout-many .number-chip {
  padding: 0.12em 0.16em 0.08em;
  border-radius: clamp(12px, 1.1vw, 18px);
}

.stage-number {
  display: inline-block;
  padding: 0 0.04em;
  font-family: var(--font-display);
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
  background: linear-gradient(135deg, #ff7e96 0%, #ff9c7e 52%, #ffbf68 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 18px 30px rgba(255, 140, 140, 0.32));
  transform-origin: center;
  will-change: transform;
}

.layout-single .stage-number {
  font-size: clamp(116px, 13.5vw, 248px);
}

.layout-duo .stage-number {
  font-size: clamp(88px, 9vw, 172px);
}

.layout-trio .stage-number {
  font-size: clamp(64px, 6.6vw, 126px);
}

.layout-quad .stage-number {
  font-size: clamp(72px, 7.4vw, 140px);
}

.layout-six .stage-number {
  font-size: clamp(50px, 5.2vw, 100px);
}

.layout-many .stage-number {
  font-size: clamp(36px, 3.8vw, 76px);
}

.stage.is-idle .stage-number {
  background: linear-gradient(135deg, #ffb7c2 0%, #ffcfae 55%, #ffe0a8 100%);
  -webkit-background-clip: text;
  background-clip: text;
  filter: drop-shadow(0 14px 24px rgba(255, 170, 150, 0.24));
}

.stage.is-spinning .stage-number {
  filter: blur(1.2px) drop-shadow(0 18px 30px rgba(255, 140, 140, 0.26));
}

.stage.is-spinning .number-chip {
  animation: number-jitter 0.16s linear infinite;
}

.stage.is-landed .stage-ring {
  border-color: rgba(255, 178, 130, 0.65);
}

.stage.is-landed .stage-eyebrow {
  color: #fff;
  background: linear-gradient(135deg, #ff93a7, #ffb382);
  border-color: rgba(255, 255, 255, 0.6);
  box-shadow: 0 14px 26px -14px rgba(244, 123, 146, 0.7);
}

.stage-hint {
  position: relative;
  z-index: 2;
  max-width: 100%;
  font-size: clamp(14px, 1.12vw, 20px);
  line-height: 1.7;
  letter-spacing: 0.08em;
  color: var(--ink-soft);
  text-align: center;
}

.stage.is-landed .stage-hint {
  color: #c9707f;
  font-weight: 700;
}

.stage-dots {
  position: relative;
  z-index: 2;
  display: flex;
  gap: 7px;
  margin-top: 2px;
}

.stage-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255, 158, 170, 0.42);
  animation: dot-twinkle 1.8s ease-in-out infinite;
}

.stage-dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.stage-dots span:nth-child(3) {
  background: var(--pink-deep);
  animation-delay: 0.4s;
}

.stage-dots span:nth-child(4) {
  animation-delay: 0.6s;
}

.stage-dots span:nth-child(5) {
  animation-delay: 0.8s;
}

.stage.is-landed .stage-dots span {
  background: rgba(255, 178, 130, 0.75);
}

@keyframes rays-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes ring-spin {
  from {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  to {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

@keyframes number-jitter {
  0%,
  100% {
    transform: translateY(-2px) scale(0.985);
  }
  50% {
    transform: translateY(3px) scale(1.01);
  }
}

@keyframes dot-twinkle {
  0%,
  100% {
    transform: scale(0.7);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.2);
    opacity: 1;
  }
}

@media (max-width: 860px), (max-height: 560px) {
  .stage {
    flex: none;
    height: clamp(290px, 46vh, 400px);
    min-height: 290px;
  }

  .stage-card {
    gap: 8px;
    padding: 18px 10px 16px;
    border-radius: 26px;
  }

  .stage-sticker {
    display: none;
  }

  .stage-eyebrow {
    height: 30px;
    padding: 0 14px;
    font-size: 12px;
    letter-spacing: 0.16em;
  }

  .stage-number-wrap {
    min-height: 110px;
  }

  .layout-single .stage-number {
    font-size: clamp(92px, 33vw, 160px);
  }

  .layout-duo .stage-number {
    font-size: clamp(62px, 23vw, 110px);
  }

  .layout-trio .stage-number {
    font-size: clamp(46px, 17vw, 82px);
  }

  .layout-quad .stage-number {
    font-size: clamp(50px, 18vw, 88px);
  }

  .layout-six .stage-number {
    font-size: clamp(36px, 13vw, 64px);
  }

  .layout-many .stage-number {
    font-size: clamp(26px, 9.5vw, 46px);
  }

  .layout-many .number-grid {
    grid-template-columns: repeat(4, max-content);
    gap: 6px;
  }

  .stage-hint {
    font-size: 13px;
    letter-spacing: 0.04em;
  }
}
</style>
