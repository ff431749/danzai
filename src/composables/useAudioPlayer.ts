import { onScopeDispose, shallowRef, type Ref } from 'vue'
import gsap from 'gsap'

export interface UseAudioPlayerOptions {
  src: string
  volume?: number
}

export interface AudioPlayer {
  isPlaying: Readonly<Ref<boolean>>
  isBlocked: Readonly<Ref<boolean>>
  play: () => Promise<void>
  pause: () => void
  toggle: () => void
  tryAutoplay: () => Promise<void>
}

export function useAudioPlayer(options: UseAudioPlayerOptions): AudioPlayer {
  const targetVolume = options.volume ?? 0.55
  const isPlaying = shallowRef(false)
  const isBlocked = shallowRef(false)

  const audio = new Audio()
  audio.loop = true
  // 不预加载音频：等首屏渲染完成后再按需加载，避免大音频拖慢 LCP
  audio.preload = 'none'
  audio.volume = targetVolume
  audio.src = options.src

  let userPaused = false
  let fadeTween: gsap.core.Tween | null = null

  function handlePlay() {
    isPlaying.value = true
    isBlocked.value = false
  }

  function handlePause() {
    isPlaying.value = false
  }

  audio.addEventListener('play', handlePlay)
  audio.addEventListener('pause', handlePause)

  function fadeIn() {
    fadeTween?.kill()
    audio.volume = 0
    fadeTween = gsap.to(audio, { volume: targetVolume, duration: 1.4, ease: 'sine.out' })
  }

  async function play() {
    userPaused = false
    try {
      await audio.play()
      fadeIn()
    } catch {
      isBlocked.value = true
    }
  }

  function pause() {
    userPaused = true
    fadeTween?.kill()
    audio.pause()
  }

  function toggle() {
    if (isPlaying.value) pause()
    else void play()
  }

  async function tryAutoplay() {
    if (userPaused || isPlaying.value) return
    try {
      await audio.play()
      fadeIn()
    } catch {
      isBlocked.value = true
    }
  }

  onScopeDispose(() => {
    fadeTween?.kill()
    audio.removeEventListener('play', handlePlay)
    audio.removeEventListener('pause', handlePause)
    audio.pause()
    audio.src = ''
  })

  return { isPlaying, isBlocked, play, pause, toggle, tryAutoplay }
}
