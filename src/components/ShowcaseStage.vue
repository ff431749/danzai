<script setup lang="ts">
import { computed, onMounted, onScopeDispose, shallowRef } from 'vue'
import type { ShowcaseConfig } from '@/config'

const props = defineProps<{
  config: ShowcaseConfig
}>()

const emit = defineEmits<{
  enterLottery: []
}>()

const activeIndex = shallowRef(0)
let timer: number | undefined
let idleHandle: number | undefined
let preloadCursor = 2
let preloadStarted = false
const preloadedImages: Array<HTMLImageElement | undefined> = []

const photos = computed(() => props.config.photos)
const total = computed(() => props.config.photos.length)
const currentPhoto = computed(() => props.config.photos[activeIndex.value] ?? props.config.photos[0])
const kenBurnsClass = computed(() => (activeIndex.value % 2 === 0 ? 'is-zoom-in' : 'is-zoom-out'))
const counterText = computed(
  () => `${String(activeIndex.value + 1).padStart(2, '0')} / ${String(total.value).padStart(2, '0')}`
)

function ensurePhoto(index: number) {
  const photo = props.config.photos[index]
  if (!photo || preloadedImages[index]) return
  const image = new Image()
  image.decoding = 'async'
  image.src = photo.src
  preloadedImages[index] = image
}

function pumpPreload(deadline?: IdleDeadline) {
  while (preloadCursor < props.config.photos.length) {
    if (deadline && !deadline.didTimeout && deadline.timeRemaining() < 4) break
    ensurePhoto(preloadCursor)
    preloadCursor += 1
  }
  if (preloadCursor < props.config.photos.length) schedulePreload()
}

function schedulePreload() {
  if (typeof window.requestIdleCallback === 'function') {
    idleHandle = window.requestIdleCallback(pumpPreload, { timeout: 500 })
  } else {
    idleHandle = window.setTimeout(() => pumpPreload(), 180)
  }
}

/** 首张照片（LCP）加载完成后再开始预加载：先下一张，其余利用空闲时间逐张加载 */
function startPreload() {
  if (preloadStarted) return
  preloadStarted = true
  ensurePhoto(1)
  schedulePreload()
}

function startTimer() {
  window.clearInterval(timer)
  timer = window.setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % photos.value.length
  }, props.config.photoIntervalMs)
}

function selectPhoto(index: number) {
  if (index === activeIndex.value) return
  activeIndex.value = index
  startTimer()
}

onMounted(() => {
  startTimer()
})
onScopeDispose(() => {
  window.clearInterval(timer)
  if (idleHandle !== undefined) {
    if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleHandle)
    else window.clearTimeout(idleHandle)
  }
})
</script>

<template>
  <section class="showcase" :style="{ '--photo-interval': `${config.photoIntervalMs}ms` }">
    <header class="showcase-header">
      <div class="brand">
        <span class="brand-badge">
          <span class="brand-dot" aria-hidden="true"></span>
          <span>{{ config.babyName }} · 百天宴</span>
        </span>
        <span class="brand-name">欢迎来到{{ config.babyName }}的百天宴</span>
      </div>
    </header>

    <div class="showcase-main">
      <div class="hero-copy">
        <p class="hero-kicker">
          <span class="kicker-diamond" aria-hidden="true"></span>
          <span>{{ config.kicker }}</span>
          <span class="kicker-diamond" aria-hidden="true"></span>
        </p>
        <h1 class="hero-title">
          <span class="hero-greeting">{{ config.greeting }}</span>
          <span class="hero-name">
            {{ config.heroName }}
            <svg class="name-spark" viewBox="0 0 48 48" aria-hidden="true">
              <path d="M24 3q4 16 19 21-15 5-19 21-4-16-19-21 15-5 19-21Z" fill="currentColor" />
            </svg>
          </span>
        </h1>
        <div class="hero-ribbon">
          <span class="ribbon-pill">{{ config.title }}</span>
          <span class="ribbon-date">{{ config.dateText }}</span>
        </div>
        <p class="hero-quote">{{ config.quote }}</p>

        <div class="photo-dots" role="tablist" aria-label="照片切换">
          <button
            v-for="(photo, index) in photos"
            :key="photo.src"
            type="button"
            class="dot"
            :class="{ 'is-active': index === activeIndex }"
            role="tab"
            :aria-selected="index === activeIndex"
            :aria-label="`第 ${index + 1} 张照片：${photo.caption}`"
            @click="selectPhoto(index)"
          >
            <span
              v-if="index === activeIndex"
              :key="activeIndex"
              class="dot-fill"
              :style="{ animationDuration: `${config.photoIntervalMs}ms` }"
            ></span>
          </button>
        </div>
      </div>

      <div class="photo-column">
        <div class="photo-stage">
          <svg class="deco-balloons" viewBox="0 0 220 260" aria-hidden="true">
            <g fill="none" stroke="rgba(160, 120, 110, 0.4)" stroke-width="2" stroke-linecap="round">
              <path d="M62 140 C 58 180 70 205 64 236" />
              <path d="M110 112 C 106 160 118 190 112 230" />
              <path d="M158 148 C 154 184 166 208 160 238" />
            </g>
            <ellipse cx="62" cy="92" rx="42" ry="50" fill="#FFB3BE" />
            <path d="M56 140l6 10 6-10Z" fill="#F98FA0" />
            <ellipse cx="52" cy="78" rx="9" ry="6" fill="#FFFFFF" opacity="0.5" transform="rotate(-30 52 78)" />
            <ellipse cx="110" cy="66" rx="46" ry="54" fill="#FFD889" />
            <path d="M104 118l6 10 6-10Z" fill="#F5BE63" />
            <ellipse cx="99" cy="50" rx="10" ry="6.5" fill="#FFFFFF" opacity="0.5" transform="rotate(-30 99 50)" />
            <ellipse cx="158" cy="100" rx="38" ry="46" fill="#A9DCF6" />
            <path d="M152 144l6 10 6-10Z" fill="#82C4EC" />
            <ellipse cx="149" cy="86" rx="8" ry="5.5" fill="#FFFFFF" opacity="0.55" transform="rotate(-30 149 86)" />
          </svg>

          <svg class="deco-cloud" viewBox="0 0 200 90" aria-hidden="true">
            <g fill="#FFFFFF" opacity="0.92">
              <ellipse cx="100" cy="62" rx="86" ry="24" />
              <circle cx="62" cy="48" r="26" />
              <circle cx="104" cy="36" r="34" />
              <circle cx="146" cy="52" r="22" />
            </g>
          </svg>

          <div class="deco-sticker" aria-hidden="true">
            <span class="sticker-num">100</span>
            <span class="sticker-text">DAYS</span>
          </div>

          <svg class="deco-sparkle sparkle-a" viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 2q3 13 16 18-13 5-16 18-3-13-16-18 13-5 16-18Z" fill="currentColor" />
          </svg>
          <svg class="deco-sparkle sparkle-b" viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 2q3 13 16 18-13 5-16 18-3-13-16-18 13-5 16-18Z" fill="currentColor" />
          </svg>
          <svg class="deco-sparkle sparkle-c" viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 2q3 13 16 18-13 5-16 18-3-13-16-18 13-5 16-18Z" fill="currentColor" />
          </svg>

          <div class="photo-frame">
            <span class="photo-tape" aria-hidden="true"></span>
            <div class="photo-window">
              <Transition name="photo">
                <div :key="activeIndex" class="photo-layer">
                  <img
                    class="photo-img"
                    :class="kenBurnsClass"
                    :src="currentPhoto.src"
                    :alt="currentPhoto.caption"
                    decoding="async"
                    fetchpriority="high"
                    draggable="false"
                    @load="startPreload"
                  />
                  <div class="photo-gloss" aria-hidden="true"></div>
                </div>
              </Transition>
            </div>
            <div class="photo-caption">
              <div class="caption-main">
                <span class="caption-heart" aria-hidden="true">♥</span>
                <span class="caption-text">{{ currentPhoto.caption }}</span>
              </div>
              <span class="caption-counter">{{ counterText }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <button type="button" class="lottery-entry" title="进入抽奖（点击开始幸运号码抽奖）" @click="emit('enterLottery')">
      <span class="entry-halo" aria-hidden="true"></span>
      <span class="entry-icon" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="5" y="13" width="22" height="14" rx="3" />
          <rect x="3.5" y="9" width="25" height="6" rx="2.5" />
          <path d="M16 9v18" />
          <path d="M16 9c-2.5-4-8-4-8-1s5.5 2 8 1Z" />
          <path d="M16 9c2.5-4 8-4 8-1s-5.5 2-8 1Z" />
        </svg>
      </span>
      <span class="entry-copy">
        <strong class="entry-title">抽奖</strong>
        <span class="entry-sub">LUCKY DRAW</span>
      </span>
      <svg class="entry-arrow" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
  </section>
</template>

<style scoped>
.showcase {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  padding: clamp(24px, 3.8vh, 44px) clamp(36px, 5vw, 84px) clamp(28px, 3.6vh, 48px);
  overflow: hidden;
}

.showcase-header {
  position: relative;
  z-index: 5;
  display: flex;
  align-items: center;
  padding-right: clamp(200px, 18vw, 260px);
  flex-shrink: 0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 16px;
}

.brand-badge {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 38px;
  padding: 0 16px;
  border-radius: 999px;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow-soft);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: var(--ink-soft);
  white-space: nowrap;
}

.brand-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff9eaa, #ffc27a);
  box-shadow: 0 0 0 4px rgba(255, 158, 170, 0.22);
}

.brand-name {
  font-family: var(--font-display);
  font-size: clamp(17px, 1.3vw, 22px);
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--ink-soft);
  white-space: nowrap;
}

.showcase-main {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 0.84fr) minmax(0, 1.16fr);
  align-items: center;
  gap: clamp(16px, 2.2vw, 40px);
  padding: clamp(8px, 2vh, 24px) 0 clamp(56px, 8vh, 96px);
}

.hero-copy {
  position: relative;
  z-index: 4;
  max-width: 820px;
  padding-left: clamp(0px, 1.6vw, 24px);
}

.hero-kicker {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: clamp(11px, 0.85vw, 13px);
  font-weight: 700;
  letter-spacing: 0.34em;
  color: #c58b7c;
}

.kicker-diamond {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: linear-gradient(135deg, #ffd27d, #ffa98c);
  transform: rotate(45deg);
  flex-shrink: 0;
}

.hero-title {
  display: flex;
  flex-direction: column;
  gap: clamp(2px, 0.8vh, 12px);
  margin-top: clamp(16px, 2.6vh, 28px);
  font-family: var(--font-display);
  font-weight: 700;
  line-height: 1;
}

.hero-greeting {
  font-size: clamp(30px, 2.9vw, 54px);
  letter-spacing: 0.14em;
  color: var(--ink-soft);
}

.hero-name {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  width: fit-content;
  padding-right: clamp(30px, 3vw, 58px);
  font-size: clamp(82px, 8.4vw, 168px);
  letter-spacing: 0.04em;
  background: linear-gradient(118deg, #ff7e96 0%, #ff9c7e 48%, #ffbd6b 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 18px 28px rgba(255, 138, 140, 0.26));
}

.name-spark {
  position: absolute;
  top: 0.02em;
  right: 0;
  width: clamp(26px, 2.8vw, 52px);
  height: auto;
  color: #ffc86b;
  animation: sparkle-spin 6s ease-in-out infinite;
}

.hero-ribbon {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: clamp(22px, 3.6vh, 40px);
}

.ribbon-pill {
  display: inline-flex;
  align-items: center;
  height: clamp(42px, 4.6vh, 50px);
  padding: 0 clamp(20px, 1.8vw, 28px);
  border-radius: 999px;
  background: linear-gradient(135deg, #ff93a7, #ffb382);
  color: #fff;
  font-family: var(--font-display);
  font-size: clamp(18px, 1.3vw, 24px);
  font-weight: 700;
  letter-spacing: 0.16em;
  box-shadow: 0 16px 30px -14px rgba(244, 123, 146, 0.7), inset 0 2px 0 rgba(255, 255, 255, 0.4);
}

.ribbon-date {
  font-size: clamp(12px, 0.95vw, 16px);
  font-weight: 600;
  letter-spacing: 0.22em;
  color: var(--ink-faint);
}

.hero-quote {
  max-width: 30em;
  margin-top: clamp(18px, 3vh, 30px);
  font-size: clamp(16px, 1.25vw, 23px);
  line-height: 1.9;
  letter-spacing: 0.06em;
  color: var(--ink-soft);
}

.photo-dots {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: clamp(24px, 4.2vh, 44px);
}

.dot {
  position: relative;
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: rgba(90, 69, 69, 0.16);
  overflow: hidden;
  transition: width 0.45s var(--ease-out-soft), background 0.3s;
  flex-shrink: 0;
}

.dot:hover {
  background: rgba(244, 123, 146, 0.45);
}

.dot.is-active {
  width: 44px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 0 0 1px rgba(244, 123, 146, 0.25);
}

.dot-fill {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, #ff8fa5, #ffc07c);
  transform-origin: left center;
  animation: dot-progress linear forwards;
}

.photo-column {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
}

.photo-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px;
}

.photo-frame {
  position: relative;
  z-index: 2;
  padding: clamp(12px, 1.1vw, 18px) clamp(12px, 1.1vw, 18px) clamp(14px, 1.2vw, 20px);
  border-radius: clamp(24px, 2vw, 34px);
  background: #fffdf9;
  box-shadow: 0 44px 90px -40px rgba(164, 98, 88, 0.5), 0 18px 40px -24px rgba(164, 98, 88, 0.3),
    inset 0 0 0 1px rgba(255, 255, 255, 0.9);
  animation: frame-sway 9s ease-in-out infinite alternate;
  will-change: transform;
}

.photo-tape {
  position: absolute;
  top: -15px;
  left: 50%;
  z-index: 3;
  width: clamp(86px, 7.6vw, 124px);
  height: 32px;
  transform: translateX(-50%) rotate(-3deg);
  background: repeating-linear-gradient(
    45deg,
    rgba(255, 195, 160, 0.86) 0 10px,
    rgba(255, 216, 188, 0.86) 10px 20px
  );
  border-left: 2px dashed rgba(255, 255, 255, 0.7);
  border-right: 2px dashed rgba(255, 255, 255, 0.7);
  box-shadow: 0 6px 14px -8px rgba(160, 100, 80, 0.4);
}

.photo-window {
  position: relative;
  height: clamp(320px, min(62vh, 46vw), 700px);
  aspect-ratio: 4 / 5;
  border-radius: clamp(16px, 1.4vw, 24px);
  overflow: hidden;
  background: #ffe9dd;
  box-shadow: inset 0 0 0 1px rgba(90, 69, 69, 0.06);
}

.photo-layer {
  position: absolute;
  inset: 0;
}

.photo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation-duration: calc(var(--photo-interval) + 900ms);
  animation-timing-function: linear;
  animation-fill-mode: both;
  will-change: transform;
}

.photo-img.is-zoom-in {
  animation-name: kenburns-in;
}

.photo-img.is-zoom-out {
  animation-name: kenburns-out;
}

.photo-gloss {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    125deg,
    rgba(255, 255, 255, 0.24) 0%,
    rgba(255, 255, 255, 0) 32%,
    rgba(255, 255, 255, 0) 70%,
    rgba(255, 255, 255, 0.12) 100%
  );
}

.photo-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: clamp(12px, 1.4vh, 18px) clamp(6px, 0.6vw, 12px) 0;
}

.caption-main {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.caption-heart {
  color: #ff9eaa;
  font-size: 15px;
  flex-shrink: 0;
}

.caption-text {
  font-family: var(--font-display);
  font-size: clamp(15px, 1.1vw, 20px);
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.caption-counter {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--ink-faint);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.deco-balloons {
  position: absolute;
  top: -62px;
  left: -60px;
  z-index: 4;
  width: clamp(120px, 10.2vw, 190px);
  height: auto;
  filter: drop-shadow(0 18px 22px rgba(164, 98, 88, 0.18));
  animation: balloon-bob 7s ease-in-out infinite alternate;
}

.deco-cloud {
  position: absolute;
  right: -56px;
  bottom: -10px;
  z-index: 4;
  width: clamp(120px, 11vw, 196px);
  opacity: 0.92;
  filter: drop-shadow(0 14px 20px rgba(140, 120, 140, 0.12));
  animation: cloud-drift 9s ease-in-out infinite alternate;
}

.deco-sticker {
  position: absolute;
  top: -34px;
  right: -38px;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: clamp(78px, 6.6vw, 112px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: linear-gradient(140deg, #ffe29a, #ffb98e);
  color: #fff;
  font-family: var(--font-display);
  box-shadow: 0 16px 30px -14px rgba(230, 140, 100, 0.65), inset 0 0 0 4px rgba(255, 255, 255, 0.36);
  animation: sticker-wiggle 6s ease-in-out infinite alternate;
}

.sticker-num {
  font-size: clamp(23px, 1.9vw, 33px);
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.02em;
  text-shadow: 0 2px 0 rgba(255, 255, 255, 0.35);
}

.sticker-text {
  margin-top: 2px;
  font-size: clamp(9px, 0.66vw, 11px);
  font-weight: 700;
  letter-spacing: 0.24em;
  opacity: 0.95;
}

.deco-sparkle {
  position: absolute;
  z-index: 4;
  animation: sparkle-twinkle 3.8s ease-in-out infinite;
}

.sparkle-a {
  top: 16%;
  left: -32px;
  width: clamp(20px, 1.9vw, 34px);
  color: #ffd27d;
}

.sparkle-b {
  bottom: 18%;
  left: -54px;
  width: clamp(13px, 1.3vw, 22px);
  color: #ffafc0;
  animation-delay: 1.2s;
}

.sparkle-c {
  top: 8%;
  right: 2%;
  width: clamp(15px, 1.4vw, 24px);
  color: #a9dcf6;
  animation-delay: 0.6s;
}

.lottery-entry {
  position: absolute;
  right: clamp(36px, 4.4vw, 72px);
  bottom: clamp(22px, 3.6vh, 44px);
  z-index: 30;
  display: inline-flex;
  align-items: center;
  gap: 14px;
  height: clamp(68px, 8vh, 84px);
  padding: 10px clamp(22px, 1.8vw, 30px) 10px 12px;
  border-radius: 999px;
  border: 3px solid rgba(255, 255, 255, 0.92);
  background: linear-gradient(135deg, #ff8fa5 0%, #ffa98c 55%, #ffc07c 100%);
  color: #fff;
  box-shadow: 0 22px 46px -16px rgba(244, 123, 146, 0.75), inset 0 2px 0 rgba(255, 255, 255, 0.4);
  transition: transform 0.35s var(--ease-out-soft), box-shadow 0.35s;
  isolation: isolate;
}

.lottery-entry::before {
  content: '';
  position: absolute;
  inset: -7px;
  z-index: -1;
  border-radius: 999px;
  border: 2px solid rgba(255, 142, 165, 0.55);
  animation: entry-ping 2.6s cubic-bezier(0, 0, 0.2, 1) infinite;
  pointer-events: none;
}

.lottery-entry:hover {
  transform: translateY(-5px) scale(1.045);
  box-shadow: 0 30px 58px -18px rgba(244, 123, 146, 0.85), inset 0 2px 0 rgba(255, 255, 255, 0.45);
}

.lottery-entry:active {
  transform: translateY(-1px) scale(0.985);
}

.entry-halo {
  position: absolute;
  inset: -22px;
  z-index: -2;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(255, 158, 170, 0.5), rgba(255, 158, 170, 0) 68%);
  animation: halo-breathe 3.4s ease-in-out infinite;
  pointer-events: none;
}

.entry-icon {
  display: grid;
  place-items: center;
  width: clamp(44px, 4vw, 54px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.24);
  border: 1px solid rgba(255, 255, 255, 0.45);
  animation: icon-bob 3s ease-in-out infinite;
  flex-shrink: 0;
}

.entry-icon svg {
  width: 56%;
  height: 56%;
}

.entry-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  line-height: 1;
}

.entry-title {
  font-family: var(--font-display);
  font-size: clamp(24px, 1.9vw, 30px);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-shadow: 0 2px 10px rgba(200, 90, 100, 0.25);
}

.entry-sub {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.24em;
  opacity: 0.88;
}

.entry-arrow {
  width: clamp(18px, 1.5vw, 23px);
  height: auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0.92;
  transition: transform 0.3s var(--ease-out-soft);
  flex-shrink: 0;
}

.lottery-entry:hover .entry-arrow {
  transform: translateX(4px);
}

.photo-enter-active,
.photo-leave-active {
  transition: opacity 0.9s ease, transform 1.1s var(--ease-out-soft);
}

.photo-enter-from {
  opacity: 0;
  transform: scale(1.06);
}

.photo-leave-to {
  opacity: 0;
  transform: scale(0.985);
}

@keyframes kenburns-in {
  from {
    transform: scale(1.02) translate3d(0, 0, 0);
  }
  to {
    transform: scale(1.13) translate3d(-1.5%, -1.5%, 0);
  }
}

@keyframes kenburns-out {
  from {
    transform: scale(1.13) translate3d(1.2%, 1.2%, 0);
  }
  to {
    transform: scale(1.02) translate3d(0, 0, 0);
  }
}

@keyframes dot-progress {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@keyframes frame-sway {
  from {
    transform: rotate(-2.6deg) translateY(-6px);
  }
  to {
    transform: rotate(-1.2deg) translateY(8px);
  }
}

@keyframes balloon-bob {
  from {
    transform: rotate(-8deg) translateY(-6px);
  }
  to {
    transform: rotate(-4deg) translateY(10px);
  }
}

@keyframes cloud-drift {
  from {
    transform: translate(0, 0);
  }
  to {
    transform: translate(-10px, -8px);
  }
}

@keyframes sticker-wiggle {
  from {
    transform: rotate(6deg) scale(1);
  }
  to {
    transform: rotate(13deg) scale(1.05);
  }
}

@keyframes sparkle-spin {
  0%,
  100% {
    transform: rotate(0deg) scale(1);
  }
  50% {
    transform: rotate(22deg) scale(1.12);
  }
}

@keyframes sparkle-twinkle {
  0%,
  100% {
    opacity: 0.35;
    transform: scale(0.8) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.15) rotate(18deg);
  }
}

@keyframes entry-ping {
  0% {
    transform: scale(1);
    opacity: 0.75;
  }
  75%,
  100% {
    transform: scale(1.16);
    opacity: 0;
  }
}

@keyframes halo-breathe {
  0%,
  100% {
    opacity: 0.6;
    transform: scale(0.94);
  }
  50% {
    opacity: 1;
    transform: scale(1.06);
  }
}

@keyframes icon-bob {
  0%,
  100% {
    transform: translateY(0) rotate(-4deg);
  }
  50% {
    transform: translateY(-4px) rotate(4deg);
  }
}

@media (max-width: 860px), (max-height: 560px) {
  .showcase {
    overflow-x: hidden;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
    padding: calc(14px + env(safe-area-inset-top)) 18px calc(96px + env(safe-area-inset-bottom));
  }

  .showcase-header {
    padding-right: 100px;
  }

  .brand {
    gap: 0;
  }

  .brand-badge {
    gap: 7px;
    height: 32px;
    padding: 0 12px;
    font-size: 11px;
    letter-spacing: 0.1em;
  }

  .brand-dot {
    width: 7px;
    height: 7px;
    box-shadow: 0 0 0 3px rgba(255, 158, 170, 0.22);
  }

  .brand-name {
    display: none;
  }

  .showcase-main {
    flex: 1 0 auto;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 18px;
    padding: 14px 0 0;
  }

  .hero-copy {
    display: flex;
    flex-direction: column;
    align-items: center;
    max-width: none;
    padding-left: 0;
    text-align: center;
  }

  .hero-kicker {
    gap: 8px;
    font-size: 10px;
    letter-spacing: 0.22em;
  }

  .kicker-diamond {
    width: 6px;
    height: 6px;
  }

  .hero-title {
    align-items: center;
    gap: 4px;
    margin-top: 10px;
  }

  .hero-greeting {
    font-size: clamp(20px, 5.6vw, 28px);
    letter-spacing: 0.12em;
  }

  .hero-name {
    padding-right: clamp(22px, 6vw, 36px);
    font-size: clamp(56px, 17vw, 100px);
    letter-spacing: 0.02em;
  }

  .name-spark {
    width: clamp(18px, 5vw, 30px);
  }

  .hero-ribbon {
    justify-content: center;
    gap: 10px;
    margin-top: 14px;
  }

  .ribbon-pill {
    height: 36px;
    padding: 0 18px;
    font-size: 16px;
    letter-spacing: 0.12em;
  }

  .ribbon-date {
    font-size: 11px;
    letter-spacing: 0.14em;
  }

  .hero-quote {
    max-width: 22em;
    margin-top: 12px;
    font-size: 14px;
    line-height: 1.75;
    letter-spacing: 0.04em;
  }

  .photo-dots {
    flex-wrap: wrap;
    justify-content: center;
    gap: 7px;
    width: 100%;
    margin-top: 16px;
  }

  .dot {
    width: 7px;
    height: 7px;
  }

  .dot.is-active {
    width: 30px;
  }

  .photo-column {
    width: 100%;
  }

  .photo-stage {
    width: 100%;
    padding: 18px 8px 6px;
  }

  .photo-frame {
    width: min(100%, 360px);
    max-width: 100%;
    padding: 9px 9px 11px;
    border-radius: 22px;
  }

  .photo-tape {
    top: -11px;
    width: 66px;
    height: 24px;
  }

  .photo-window {
    height: auto;
    width: 100%;
    aspect-ratio: 4 / 5;
    border-radius: 16px;
  }

  .photo-caption {
    gap: 8px;
    padding: 10px 4px 0;
  }

  .caption-heart {
    font-size: 12px;
  }

  .caption-text {
    font-size: 14px;
  }

  .caption-counter {
    font-size: 11px;
    letter-spacing: 0.1em;
  }

  .deco-balloons {
    top: -22px;
    left: -6px;
    width: 72px;
  }

  .deco-cloud {
    right: -8px;
    bottom: -4px;
    width: 86px;
  }

  .deco-sticker {
    top: -16px;
    right: -6px;
    width: 54px;
  }

  .sticker-num {
    font-size: 16px;
  }

  .sticker-text {
    font-size: 6px;
    letter-spacing: 0.16em;
  }

  .sparkle-a {
    top: 8%;
    left: 2px;
    width: 16px;
  }

  .sparkle-b,
  .sparkle-c {
    display: none;
  }

  .lottery-entry {
    position: fixed;
    left: 50%;
    right: auto;
    bottom: calc(16px + env(safe-area-inset-bottom));
    z-index: 40;
    gap: 10px;
    height: 58px;
    padding: 6px 20px 6px 8px;
    border-width: 2px;
    transform: translateX(-50%);
  }

  .lottery-entry:hover {
    transform: translateX(-50%) translateY(-2px);
  }

  .lottery-entry:active {
    transform: translateX(-50%) scale(0.97);
  }

  .entry-icon {
    width: 42px;
  }

  .entry-title {
    font-size: 21px;
  }

  .entry-sub {
    font-size: 8px;
    letter-spacing: 0.2em;
  }

  .entry-arrow {
    width: 17px;
  }
}

@media (max-width: 860px) and (max-height: 520px) {
  .showcase {
    padding-top: calc(8px + env(safe-area-inset-top));
  }

  .hero-kicker,
  .hero-quote {
    display: none;
  }

  .showcase-main {
    gap: 8px;
    padding-top: 6px;
  }

  .hero-title {
    gap: 0;
    margin-top: 2px;
  }

  .hero-greeting {
    font-size: 16px;
  }

  .hero-name {
    font-size: clamp(44px, 15vh, 72px);
  }

  .hero-ribbon {
    margin-top: 8px;
  }

  .ribbon-pill {
    height: 30px;
    padding: 0 14px;
    font-size: 14px;
  }

  .photo-dots {
    margin-top: 10px;
  }

  .lottery-entry {
    bottom: calc(10px + env(safe-area-inset-bottom));
    height: 50px;
  }

  .entry-icon {
    width: 36px;
  }
}
</style>
