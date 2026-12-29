<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  isPlaying: boolean
  isBlocked: boolean
  isFullscreen: boolean
  musicTitle: string
}>()

const emit = defineEmits<{
  toggleMusic: []
  toggleFullscreen: []
}>()

const musicLabel = computed(() => {
  if (props.isPlaying) return '音乐播放中'
  if (props.isBlocked) return '点击播放音乐'
  return '音乐已暂停'
})

const musicButtonTitle = computed(() => {
  if (props.isPlaying) return `暂停背景音乐：${props.musicTitle}（M）`
  return `播放背景音乐：${props.musicTitle}（M）`
})
</script>

<template>
  <div class="top-controls">
    <button
      type="button"
      class="music-btn"
      :class="{ 'is-playing': isPlaying, 'is-blocked': isBlocked }"
      :title="musicButtonTitle"
      :aria-label="musicButtonTitle"
      :aria-pressed="isPlaying"
      data-audio-control
      @click="emit('toggleMusic')"
    >
      <span class="music-icon" aria-hidden="true">
        <span class="eq-bar"></span>
        <span class="eq-bar"></span>
        <span class="eq-bar"></span>
        <span class="eq-bar"></span>
      </span>
      <span class="music-label">{{ musicLabel }}</span>
    </button>
    <button
      type="button"
      class="fullscreen-btn"
      :title="isFullscreen ? '退出全屏（F）' : '全屏（F）'"
      :aria-label="isFullscreen ? '退出全屏' : '进入全屏'"
      @click="emit('toggleFullscreen')"
    >
      <svg v-if="!isFullscreen" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
      </svg>
      <svg v-else viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.top-controls {
  position: fixed;
  top: clamp(20px, 3vh, 32px);
  right: clamp(24px, 3.2vw, 48px);
  z-index: 60;
  display: flex;
  align-items: center;
  gap: 12px;
}

.music-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 18px 0 15px;
  border-radius: 999px;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow-soft);
  color: var(--ink-soft);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  transition: transform 0.3s var(--ease-out-soft), background 0.3s, color 0.3s, box-shadow 0.3s;
}

.music-btn:hover {
  transform: translateY(-2px);
  background: #fff;
  color: var(--ink);
  box-shadow: 0 18px 34px -20px rgba(190, 116, 108, 0.65);
}

.music-btn:active {
  transform: translateY(0) scale(0.98);
}

.music-icon {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  width: 20px;
  height: 18px;
}

.eq-bar {
  flex: 1;
  height: 100%;
  border-radius: 2px;
  background: linear-gradient(180deg, #ffc07c, #ff8fa5);
  transform-origin: center bottom;
  transition: transform 0.35s var(--ease-out-soft);
}

.eq-bar:nth-child(1) {
  transform: scaleY(0.35);
}

.eq-bar:nth-child(2) {
  transform: scaleY(0.62);
}

.eq-bar:nth-child(3) {
  transform: scaleY(0.46);
}

.eq-bar:nth-child(4) {
  transform: scaleY(0.28);
}

.music-btn.is-playing .eq-bar {
  animation: eq-bounce 0.9s ease-in-out infinite;
}

.music-btn.is-playing .eq-bar:nth-child(1) {
  animation-delay: -0.2s;
}

.music-btn.is-playing .eq-bar:nth-child(2) {
  animation-delay: -0.55s;
}

.music-btn.is-playing .eq-bar:nth-child(3) {
  animation-delay: -0.32s;
}

.music-btn.is-playing .eq-bar:nth-child(4) {
  animation-delay: -0.72s;
}

.music-btn.is-blocked {
  color: var(--pink-deep);
}

/* 用 transform/opacity 的伪元素圆环替代 box-shadow 动画，避免每帧重绘 */
.music-btn.is-blocked::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  border: 2px solid rgba(244, 123, 146, 0.5);
  pointer-events: none;
  animation: blocked-ring 1.9s cubic-bezier(0, 0, 0.2, 1) infinite;
}

.music-label {
  min-width: 6.3em;
  white-space: nowrap;
}

.fullscreen-btn {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow-soft);
  color: var(--ink-soft);
  transition: transform 0.3s var(--ease-out-soft), background 0.3s, color 0.3s, box-shadow 0.3s;
}

.fullscreen-btn svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.1;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.fullscreen-btn:hover {
  transform: translateY(-2px) scale(1.04);
  background: #fff;
  color: var(--ink);
  box-shadow: 0 18px 34px -20px rgba(190, 116, 108, 0.65);
}

.fullscreen-btn:active {
  transform: scale(0.96);
}

@keyframes eq-bounce {
  0%,
  100% {
    transform: scaleY(0.32);
  }
  50% {
    transform: scaleY(1);
  }
}

@keyframes blocked-ring {
  0% {
    transform: scale(1);
    opacity: 0.85;
  }
  70%,
  100% {
    transform: scale(1.16);
    opacity: 0;
  }
}

@media (max-width: 860px), (max-height: 560px) {
  .top-controls {
    top: calc(10px + env(safe-area-inset-top));
    right: calc(12px + env(safe-area-inset-right));
    gap: 8px;
  }

  .music-btn {
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 0;
  }

  .music-icon {
    width: 18px;
    height: 16px;
  }

  .music-label {
    display: none;
  }

  .fullscreen-btn {
    width: 40px;
    height: 40px;
  }

  .fullscreen-btn svg {
    width: 17px;
    height: 17px;
  }
}
</style>
