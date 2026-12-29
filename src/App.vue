<script setup lang="ts">
import { computed, onMounted, onScopeDispose, shallowRef } from 'vue'
import AmbientBackground from '@/components/AmbientBackground.vue'
import ShowcaseStage from '@/components/ShowcaseStage.vue'
import LotteryPanel from '@/components/LotteryPanel.vue'
import TopControls from '@/components/TopControls.vue'
import { lotteryConfig, showcaseConfig } from '@/config'
import { useAudioPlayer } from '@/composables/useAudioPlayer'
import { useFullscreen } from '@/composables/useFullscreen'

type ModuleKey = 'showcase' | 'lottery'

const activeModule = shallowRef<ModuleKey>('showcase')
const transitionName = computed(() => (activeModule.value === 'lottery' ? 'to-lottery' : 'to-showcase'))

const { isPlaying, isBlocked, toggle: toggleMusic, tryAutoplay } = useAudioPlayer({
  src: showcaseConfig.music.src,
  volume: showcaseConfig.music.volume
})
const { isFullscreen, toggleFullscreen } = useFullscreen()

function enterLottery() {
  activeModule.value = 'lottery'
}

function backToShowcase() {
  activeModule.value = 'showcase'
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function handleKeydown(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (isEditableTarget(event.target)) return
  const key = event.key.toLowerCase()
  if (key === 'f') {
    event.preventDefault()
    void toggleFullscreen()
  } else if (key === 'm') {
    event.preventDefault()
    toggleMusic()
  }
}

function unlockAudio(event: Event) {
  if (event.target instanceof Element && event.target.closest('[data-audio-control]')) return
  if (isBlocked.value) void tryAutoplay()
}

function scheduleAutoplay() {
  // 等首屏照片等关键资源加载完成后再启动音乐，避免 8MB 音频与首屏抢带宽/主线程
  const run = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => void tryAutoplay(), { timeout: 1200 })
    } else {
      window.setTimeout(() => void tryAutoplay(), 200)
    }
  }
  if (document.readyState === 'complete') run()
  else window.addEventListener('load', run, { once: true })
}

onMounted(() => {
  document.title = `${showcaseConfig.babyName}的百天宴`
  scheduleAutoplay()
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('pointerdown', unlockAudio, { passive: true })
})

onScopeDispose(() => {
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('pointerdown', unlockAudio)
})
</script>

<template>
  <div class="app-shell">
    <AmbientBackground />
    <main class="module-layer">
      <Transition :name="transitionName">
        <ShowcaseStage
          v-if="activeModule === 'showcase'"
          key="showcase"
          :config="showcaseConfig"
          @enter-lottery="enterLottery"
        />
        <LotteryPanel
          v-else
          key="lottery"
          :config="lotteryConfig"
          @back="backToShowcase"
        />
      </Transition>
    </main>
    <TopControls
      :is-playing="isPlaying"
      :is-blocked="isBlocked"
      :is-fullscreen="isFullscreen"
      :music-title="showcaseConfig.music.title"
      @toggle-music="toggleMusic"
      @toggle-fullscreen="toggleFullscreen"
    />
  </div>
</template>

<style scoped>
.app-shell {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.module-layer {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.module-layer > * {
  position: absolute;
  inset: 0;
}

.to-lottery-enter-active,
.to-lottery-leave-active,
.to-showcase-enter-active,
.to-showcase-leave-active {
  transition: opacity 0.7s cubic-bezier(0.22, 0.8, 0.3, 1), transform 0.7s cubic-bezier(0.22, 0.8, 0.3, 1);
  will-change: transform, opacity;
}

.to-lottery-enter-active {
  transform-origin: 86% 88%;
}

.to-lottery-enter-from {
  opacity: 0;
  transform: scale(0.66) translate(8%, 12%);
}

.to-lottery-leave-to {
  opacity: 0;
  transform: scale(1.08) translate(-2%, -1%);
}

.to-showcase-enter-from {
  opacity: 0;
  transform: scale(0.92);
}

.to-showcase-leave-to {
  opacity: 0;
  transform: scale(0.64) translate(10%, 14%);
}
</style>
