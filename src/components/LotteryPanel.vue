<script setup lang="ts">
import { computed, nextTick, onMounted, onScopeDispose, shallowRef, useTemplateRef, watch } from 'vue'
import gsap from 'gsap'
import NumberStage from './NumberStage.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import SettingsDialog from './SettingsDialog.vue'
import { useLottery } from '@/composables/useLottery'
import { celebrate } from '@/utils/celebrate'
import { playRevealChime } from '@/utils/sound'
import type { LotteryConfig } from '@/config'

const props = defineProps<{
  config: LotteryConfig
}>()

const emit = defineEmits<{
  back: []
}>()

const lottery = useLottery(props.config)
const { min, max, drawCount, rounds, drawn, currentNumbers, remainingNumbers, totalCount, drawnCount, isExhausted } =
  lottery

const isSpinning = shallowRef(false)
const displayValues = shallowRef<number[]>([...currentNumbers.value])
const showResetConfirm = shallowRef(false)
const showSettings = shallowRef(false)

const phase = computed<'idle' | 'spinning' | 'landed'>(() => {
  if (isSpinning.value) return 'spinning'
  return rounds.value.length === 0 ? 'idle' : 'landed'
})

const latestNumbers = computed(() => new Set(currentNumbers.value))
const roundCount = computed(() => rounds.value.length)
const isDialogOpen = computed(() => showResetConfirm.value || showSettings.value)

const drawButtonLabel = computed(() => {
  if (isSpinning.value) return '抽取中…'
  if (isExhausted.value) return '号码已全部抽完'
  return drawnCount.value === 0 ? '开始抽奖' : '继续抽奖'
})

const resetMessage = computed(
  () => `已经抽中的 ${drawnCount.value} 个号码会被全部清空，号码池将恢复为 ${min.value} – ${max.value}。`
)

const selectedListRef = useTemplateRef<HTMLElement>('selectedList')
let spinTimeline: gsap.core.Timeline | null = null

watch(currentNumbers, (numbers) => {
  if (!isSpinning.value) displayValues.value = [...numbers]
})

watch(drawnCount, async () => {
  await nextTick()
  const el = selectedListRef.value
  if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
})

function pickRollValues(source: number[], count: number): number[] {
  const pool = [...source]
  const take = Math.min(count, pool.length)
  const result: number[] = []
  for (let i = 0; i < take; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i))
    const tmp = pool[i]
    pool[i] = pool[j]
    pool[j] = tmp
    result.push(pool[i])
  }
  return result
}

function startDraw() {
  if (isSpinning.value || isExhausted.value || isDialogOpen.value) return
  const finalNumbers = lottery.pickNextNumbers(drawCount.value)
  if (finalNumbers.length === 0) return

  const count = finalNumbers.length
  const pool = remainingNumbers.value
  const finals = new Set(finalNumbers)
  const others = pool.filter((number) => !finals.has(number))
  const rollPool = others.length >= count ? others : pool
  const duration = props.config.spinDurationMs

  isSpinning.value = true
  displayValues.value = pickRollValues(rollPool, count)

  const tickTimes: number[] = []
  let cursor = 0
  let gap = 55
  while (cursor + gap < duration - 60) {
    cursor += gap
    tickTimes.push(cursor)
    gap = Math.min(300, gap * 1.22)
  }

  const timeline = gsap.timeline()
  for (const at of tickTimes) {
    timeline.call(
      () => {
        displayValues.value = pickRollValues(rollPool, count)
      },
      [],
      at / 1000
    )
  }
  timeline.call(
    () => {
      spinTimeline = null
      displayValues.value = [...finalNumbers]
      lottery.commitRound(finalNumbers)
      isSpinning.value = false
      playRevealChime()
      celebrate()
    },
    [],
    duration / 1000
  )
  spinTimeline = timeline
}

function handleUndo() {
  if (isSpinning.value || isDialogOpen.value) return
  lottery.undoRound()
}

function requestReset() {
  if (isSpinning.value || drawnCount.value === 0) return
  showResetConfirm.value = true
}

function confirmReset() {
  showResetConfirm.value = false
  lottery.reset()
}

function cancelReset() {
  showResetConfirm.value = false
}

function openSettings() {
  if (isSpinning.value) return
  showSettings.value = true
}

function closeSettings() {
  showSettings.value = false
}

function applySettings(nextMin: number, nextMax: number, nextDrawCount: number) {
  showSettings.value = false
  lottery.applySettings(nextMin, nextMax, nextDrawCount)
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(target.closest('button, a, input, textarea, select, [contenteditable="true"]'))
}

function handleKeydown(event: KeyboardEvent) {
  if (isDialogOpen.value || isEditableTarget(event.target)) return

  if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    handleUndo()
    return
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return

  if (event.key === ' ' || event.key === 'Enter') {
    if (isInteractiveTarget(event.target)) return
    event.preventDefault()
    startDraw()
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onScopeDispose(() => {
  window.removeEventListener('keydown', handleKeydown)
  spinTimeline?.kill()
  spinTimeline = null
})
</script>

<template>
  <section class="lottery">
    <header class="lottery-header">
      <button type="button" class="back-btn" :disabled="isSpinning" title="返回照片墙" @click="emit('back')">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
        <span>照片墙</span>
      </button>
      <div class="lottery-heading">
        <p class="lottery-kicker">{{ config.kicker }}</p>
        <h1 class="lottery-title">{{ config.title }}</h1>
      </div>
    </header>

    <div class="lottery-main">
      <aside class="panel selected-panel">
        <header class="panel-head">
          <div class="panel-title-wrap">
            <span class="panel-dot" aria-hidden="true"></span>
            <h2 class="panel-title">已抽中号码</h2>
          </div>
          <span class="panel-count">{{ drawnCount }} / {{ totalCount }}</span>
        </header>

        <div v-if="drawn.length === 0" class="panel-empty">
          <div class="empty-orb" aria-hidden="true">
            <svg viewBox="0 0 40 40"><path d="M20 2q3 13 16 18-13 5-16 18-3-13-16-18 13-5 16-18Z" fill="currentColor" /></svg>
          </div>
          <p class="empty-title">还没有抽中的号码</p>
          <p class="empty-text">点击下方「开始抽奖」<br />试试今晚的手气</p>
        </div>
        <div v-else ref="selectedList" class="panel-list">
          <TransitionGroup name="selected" tag="div" class="selected-grid">
            <span
              v-for="(number, index) in drawn"
              :key="number"
              class="selected-chip"
              :class="{ 'is-latest': latestNumbers.has(number) }"
            >
              <span class="chip-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="chip-number">{{ number }}</span>
            </span>
          </TransitionGroup>
        </div>
      </aside>

      <div class="lottery-center">
        <NumberStage
          :values="displayValues"
          :phase="phase"
          :round-number="roundCount"
          :is-exhausted="isExhausted"
        />

        <div class="toolbar">
          <div class="toolbar-buttons">
            <button
              type="button"
              class="tool-btn"
              :disabled="drawnCount === 0 || isSpinning"
              title="撤销上一轮抽中的号码（Ctrl + Z）"
              @click="handleUndo"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 14 4 9l5-5" />
                <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
              </svg>
              <span>撤销</span>
            </button>

            <button
              type="button"
              class="draw-btn"
              :disabled="isSpinning || isExhausted"
              @click="startDraw"
            >
              <span class="draw-btn-shine" aria-hidden="true"></span>
              <svg class="draw-btn-icon" viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16 3q2.2 9.2 12 12.5Q18.2 18.8 16 28q-2.2-9.2-12-12.5Q14.2 12.2 16 3Z" />
              </svg>
              <span class="draw-btn-label">{{ drawButtonLabel }}</span>
            </button>

            <button
              type="button"
              class="tool-btn"
              :disabled="drawnCount === 0 || isSpinning"
              title="清空已抽中的号码"
              @click="requestReset"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              <span>重置</span>
            </button>

            <button
              type="button"
              class="tool-btn tool-btn-icon"
              :disabled="isSpinning"
              title="抽奖设置"
              aria-label="抽奖设置"
              @click="openSettings"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path
                  d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.01a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.01a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z"
                />
              </svg>
            </button>
          </div>

          <p class="toolbar-hint">
            <template v-if="isExhausted">所有号码已抽完，可点击「重置」或调整设置重新开始</template>
            <template v-else-if="drawnCount > 0">
              上次抽中的号码可撤销 · 按 <kbd>Ctrl</kbd> + <kbd>Z</kbd> 撤销
            </template>
            <template v-else>按 <kbd>空格</kbd> 也可以开始抽奖</template>
          </p>
        </div>
      </div>

      <aside class="panel pool-panel">
        <header class="panel-head">
          <div class="panel-title-wrap">
            <span class="panel-dot panel-dot-sky" aria-hidden="true"></span>
            <h2 class="panel-title">待抽号码</h2>
          </div>
          <span class="panel-count">{{ remainingNumbers.length }} / {{ totalCount }}</span>
        </header>

        <div v-if="remainingNumbers.length === 0" class="panel-empty">
          <div class="empty-orb is-sky" aria-hidden="true">
            <svg viewBox="0 0 40 40"><path d="M20 2q3 13 16 18-13 5-16 18-3-13-16-18 13-5 16-18Z" fill="currentColor" /></svg>
          </div>
          <p class="empty-title">号码已全部抽完</p>
          <p class="empty-text">可以重置或调整范围<br />开启新一轮抽奖</p>
        </div>
        <div v-else class="panel-list">
          <div class="pool-grid">
            <span v-for="number in remainingNumbers" :key="number" class="pool-chip">{{ number }}</span>
          </div>
        </div>
      </aside>
    </div>

    <ConfirmDialog
      :open="showResetConfirm"
      title="要重置抽奖吗？"
      :message="resetMessage"
      confirm-text="确认重置"
      tone="danger"
      @confirm="confirmReset"
      @cancel="cancelReset"
    />
    <SettingsDialog
      :open="showSettings"
      :min="min"
      :max="max"
      :draw-count="drawCount"
      :min-allowed="config.minAllowed"
      :max-allowed="config.maxAllowed"
      :min-draw-count="config.minDrawCount"
      :max-draw-count="config.maxDrawCount"
      :drawn-count="drawnCount"
      @apply="applySettings"
      @cancel="closeSettings"
    />
  </section>
</template>

<style scoped>
.lottery {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  padding: clamp(22px, 3.4vh, 40px) clamp(28px, 3.6vw, 60px) clamp(22px, 3.2vh, 40px);
  overflow: hidden;
}

.lottery-header {
  position: relative;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  height: clamp(52px, 7.6vh, 72px);
  margin-bottom: clamp(12px, 2vh, 22px);
}

.back-btn {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 46px;
  padding: 0 20px 0 14px;
  border-radius: 999px;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(14px);
  box-shadow: var(--shadow-soft);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
  transition: transform 0.3s var(--ease-out-soft), background 0.3s, color 0.3s, opacity 0.3s;
}

.back-btn svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.back-btn:hover:not(:disabled) {
  transform: translateY(-50%) translateX(-3px);
  background: #fff;
  color: var(--ink);
}

.back-btn:disabled {
  opacity: 0.45;
}

.lottery-heading {
  text-align: center;
}

.lottery-kicker {
  margin-bottom: 4px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.32em;
  color: #c9957f;
}

.lottery-title {
  font-family: var(--font-display);
  font-size: clamp(25px, 2.2vw, 36px);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.14em;
  color: var(--ink);
}

.lottery-main {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(230px, 318px) minmax(0, 1fr) minmax(240px, 336px);
  gap: clamp(14px, 1.6vw, 28px);
  align-items: stretch;
}

.panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: clamp(15px, 1.8vh, 22px);
  border-radius: clamp(24px, 2vw, 32px);
  background: var(--glass);
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(18px);
  box-shadow: var(--shadow-soft);
  overflow: hidden;
}

.panel-head {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 2px 4px clamp(12px, 1.4vh, 16px);
}

.panel-title-wrap {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.panel-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff8fa5, #ffb27a);
  box-shadow: 0 0 0 4px rgba(255, 158, 170, 0.2);
  flex-shrink: 0;
}

.panel-dot-sky {
  background: linear-gradient(135deg, #8acbf5, #b8e6cf);
  box-shadow: 0 0 0 4px rgba(138, 203, 245, 0.2);
}

.panel-title {
  font-family: var(--font-display);
  font-size: clamp(16px, 1.15vw, 20px);
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--ink);
  white-space: nowrap;
}

.panel-count {
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.9);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.panel-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 6px 4px 4px 2px;
}

.panel-list::-webkit-scrollbar {
  width: 6px;
}

.panel-list::-webkit-scrollbar-track {
  background: transparent;
}

.panel-list::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(244, 123, 146, 0.28);
}

.panel-list::-webkit-scrollbar-thumb:hover {
  background: rgba(244, 123, 146, 0.45);
}

.panel-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(8px, 1.2vh, 12px);
  padding: 20px 10px;
  text-align: center;
}

.empty-orb {
  display: grid;
  place-items: center;
  width: clamp(62px, 5.6vw, 82px);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px dashed rgba(255, 158, 170, 0.55);
  background: rgba(255, 255, 255, 0.55);
  color: #ffb3b8;
  animation: orb-float 5s ease-in-out infinite;
}

.empty-orb.is-sky {
  border-color: rgba(138, 203, 245, 0.6);
  color: #8acbf5;
}

.empty-orb svg {
  width: 42%;
  height: 42%;
}

.empty-title {
  font-family: var(--font-display);
  font-size: clamp(15px, 1.1vw, 19px);
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--ink-soft);
}

.empty-text {
  font-size: 13px;
  line-height: 1.8;
  letter-spacing: 0.04em;
  color: var(--ink-faint);
}

.selected-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(8px, 0.8vw, 12px);
  align-content: start;
}

.selected-chip {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  height: clamp(46px, 5.6vh, 58px);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 10px 20px -16px rgba(190, 116, 108, 0.5);
  color: var(--ink);
}

.chip-index {
  font-size: 10px;
  line-height: 1;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: var(--ink-faint);
  font-variant-numeric: tabular-nums;
}

.chip-number {
  font-family: var(--font-display);
  font-size: clamp(17px, 1.4vw, 23px);
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.selected-chip.is-latest {
  background: linear-gradient(140deg, #ff8fa5 0%, #ffa98c 60%, #ffc07c 100%);
  border-color: rgba(255, 255, 255, 0.7);
  color: #fff;
  box-shadow: 0 16px 28px -14px rgba(244, 123, 146, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.selected-chip.is-latest .chip-index {
  color: rgba(255, 255, 255, 0.82);
}

.selected-chip.is-latest::after {
  content: '★';
  position: absolute;
  top: 4px;
  right: 7px;
  font-size: 9px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.88);
}

.selected-enter-active {
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease;
}

.selected-enter-from {
  opacity: 0;
  transform: scale(0.35) translateY(10px);
}

.selected-leave-active {
  transition: transform 0.28s ease, opacity 0.22s ease;
}

.selected-leave-to {
  opacity: 0;
  transform: scale(0.6);
}

.pool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
  gap: clamp(6px, 0.6vw, 10px);
  align-content: start;
}

.pool-chip {
  display: flex;
  align-items: center;
  justify-content: center;
  height: clamp(34px, 4vh, 42px);
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 6px 12px -10px rgba(190, 116, 108, 0.35);
  font-size: clamp(13px, 1vw, 17px);
  font-weight: 700;
  color: var(--ink-soft);
  font-variant-numeric: tabular-nums;
}

.lottery-center {
  display: flex;
  flex-direction: column;
  gap: clamp(10px, 1.6vh, 18px);
  min-height: 0;
  min-width: 0;
}

.toolbar {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
}

.toolbar-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(6px, 0.6vw, 12px);
  flex-wrap: wrap;
}

.tool-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: clamp(44px, 5.2vh, 58px);
  padding: 0 clamp(12px, 1.1vw, 20px);
  border-radius: 999px;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(14px);
  box-shadow: var(--shadow-soft);
  font-size: clamp(14px, 1.1vw, 16px);
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
  white-space: nowrap;
  transition: transform 0.3s var(--ease-out-soft), background 0.3s, color 0.3s, box-shadow 0.3s, opacity 0.3s;
}

.tool-btn svg {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

.tool-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  background: #fff;
  color: var(--ink);
  box-shadow: 0 16px 30px -18px rgba(190, 116, 108, 0.6);
}

.tool-btn:active:not(:disabled) {
  transform: translateY(0) scale(0.97);
}

.tool-btn:disabled {
  opacity: 0.42;
  box-shadow: none;
}

.tool-btn-icon {
  width: clamp(44px, 5.2vh, 58px);
  padding: 0;
}

.draw-btn {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: clamp(56px, 7.2vh, 76px);
  min-width: clamp(186px, 15.5vw, 290px);
  padding: 0 clamp(20px, 1.8vw, 36px);
  border-radius: 999px;
  border: 3px solid rgba(255, 255, 255, 0.92);
  background: linear-gradient(135deg, #ff8aa1 0%, #ffa688 55%, #ffbf7c 100%);
  color: #fff;
  font-family: var(--font-display);
  font-size: clamp(20px, 1.6vw, 28px);
  font-weight: 700;
  letter-spacing: 0.12em;
  box-shadow: 0 24px 44px -16px rgba(244, 123, 146, 0.75), inset 0 2px 0 rgba(255, 255, 255, 0.38);
  transition: transform 0.35s var(--ease-out-soft), box-shadow 0.35s, filter 0.3s, opacity 0.3s;
}

.draw-btn:hover:not(:disabled) {
  transform: translateY(-4px) scale(1.025);
  box-shadow: 0 30px 54px -16px rgba(244, 123, 146, 0.85), inset 0 2px 0 rgba(255, 255, 255, 0.4);
}

.draw-btn:active:not(:disabled) {
  transform: translateY(-1px) scale(0.985);
}

.draw-btn:disabled {
  opacity: 0.55;
  filter: saturate(0.7);
  box-shadow: 0 14px 26px -18px rgba(244, 123, 146, 0.6);
}

.draw-btn-icon {
  width: clamp(21px, 1.8vw, 28px);
  height: auto;
  fill: currentColor;
  animation: draw-icon-spin 6s ease-in-out infinite;
  flex-shrink: 0;
}

.draw-btn-shine {
  position: absolute;
  top: 0;
  bottom: 0;
  left: -60%;
  width: 38%;
  background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.45), transparent);
  transform: skewX(-20deg);
  animation: btn-shine 3.2s ease-in-out infinite;
  pointer-events: none;
}

.draw-btn:disabled .draw-btn-shine {
  display: none;
}

.draw-btn-label {
  position: relative;
  z-index: 1;
}

.toolbar-hint {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
  min-height: 18px;
  font-size: 13px;
  letter-spacing: 0.06em;
  color: var(--ink-faint);
  text-align: center;
}

.toolbar-hint kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 20px;
  padding: 0 6px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(90, 69, 69, 0.14);
  box-shadow: 0 1px 0 rgba(90, 69, 69, 0.15);
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-soft);
}

@keyframes orb-float {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-6px) rotate(6deg);
  }
}

@keyframes draw-icon-spin {
  0%,
  100% {
    transform: rotate(0deg) scale(1);
  }
  50% {
    transform: rotate(18deg) scale(1.12);
  }
}

@keyframes btn-shine {
  0%,
  55% {
    left: -60%;
  }
  100% {
    left: 130%;
  }
}

@media (max-width: 860px), (max-height: 560px) {
  .lottery {
    overflow-x: hidden;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
    padding: calc(12px + env(safe-area-inset-top)) 14px calc(20px + env(safe-area-inset-bottom));
  }

  .lottery-header {
    justify-content: center;
    height: 44px;
    margin-bottom: 10px;
  }

  .back-btn {
    gap: 3px;
    height: 36px;
    padding: 0 12px 0 8px;
    font-size: 13px;
  }

  .back-btn svg {
    width: 17px;
    height: 17px;
  }

  .lottery-kicker {
    margin-bottom: 2px;
    font-size: 9px;
    letter-spacing: 0.2em;
  }

  .lottery-title {
    font-size: clamp(18px, 5vw, 24px);
    letter-spacing: 0.08em;
  }

  .lottery-main {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .lottery-center {
    order: 1;
    flex: none;
    gap: 12px;
  }

  .selected-panel {
    order: 2;
  }

  .pool-panel {
    order: 3;
  }

  .panel {
    padding: 12px 12px 14px;
    border-radius: 22px;
  }

  .panel-head {
    padding: 2px 2px 10px;
  }

  .panel-dot {
    width: 8px;
    height: 8px;
    box-shadow: 0 0 0 3px rgba(255, 158, 170, 0.2);
  }

  .panel-title {
    font-size: 16px;
  }

  .panel-count {
    padding: 4px 10px;
    font-size: 12px;
  }

  .panel-list {
    padding: 4px 2px 2px;
  }

  .selected-panel .panel-list {
    max-height: 196px;
  }

  .pool-panel .panel-list {
    max-height: 180px;
  }

  .selected-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }

  .selected-chip {
    height: 44px;
    border-radius: 15px;
  }

  .chip-number {
    font-size: 17px;
  }

  .pool-grid {
    grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
    gap: 6px;
  }

  .pool-chip {
    height: 34px;
    border-radius: 10px;
    font-size: 13px;
  }

  .panel-empty {
    gap: 6px;
    padding: 14px 8px;
  }

  .empty-orb {
    width: 48px;
  }

  .empty-title {
    font-size: 14px;
  }

  .empty-text {
    font-size: 12px;
    line-height: 1.6;
  }

  .toolbar {
    gap: 8px;
  }

  .toolbar-buttons {
    flex-wrap: wrap;
    gap: 8px;
    width: 100%;
  }

  .draw-btn {
    order: -1;
    flex: 1 0 100%;
    width: 100%;
    min-width: 0;
    height: 56px;
    gap: 8px;
    border-width: 2.5px;
    font-size: 21px;
  }

  .draw-btn-icon {
    width: 22px;
  }

  .tool-btn {
    flex: 1;
    gap: 5px;
    height: 44px;
    padding: 0 10px;
    font-size: 14px;
  }

  .tool-btn svg {
    width: 17px;
    height: 17px;
  }

  .tool-btn-icon {
    flex: 0 0 44px;
    width: 44px;
    padding: 0;
  }

  .toolbar-hint {
    display: none;
  }
}
</style>
