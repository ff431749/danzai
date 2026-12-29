import { onScopeDispose, shallowRef, type Ref } from 'vue'

export interface FullscreenController {
  isFullscreen: Readonly<Ref<boolean>>
  toggleFullscreen: () => Promise<void>
}

export function useFullscreen(): FullscreenController {
  const isFullscreen = shallowRef(false)

  function sync() {
    isFullscreen.value = document.fullscreenElement != null
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await document.documentElement.requestFullscreen()
      }
    } catch {
      // 浏览器拒绝全屏请求时保持当前状态
    }
  }

  sync()
  document.addEventListener('fullscreenchange', sync)
  onScopeDispose(() => document.removeEventListener('fullscreenchange', sync))

  return { isFullscreen, toggleFullscreen }
}
