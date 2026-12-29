import { computed, readonly, ref, watch, type ComputedRef, type DeepReadonly, type Ref } from 'vue'
import type { LotteryConfig } from '@/config'

export interface LotteryController {
  min: Readonly<Ref<number>>
  max: Readonly<Ref<number>>
  drawn: DeepReadonly<Ref<number[]>>
  currentNumber: ComputedRef<number | null>
  remainingNumbers: ComputedRef<number[]>
  totalCount: ComputedRef<number>
  drawnCount: ComputedRef<number>
  remainingCount: ComputedRef<number>
  isExhausted: ComputedRef<boolean>
  pickNextNumber: () => number | null
  commitDrawn: (value: number) => void
  undo: () => boolean
  reset: () => void
  applyRange: (nextMin: number, nextMax: number) => void
}

interface PersistedLotteryState {
  min: number
  max: number
  drawn: number[]
}

function isInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value)
}

function sanitizeRange(
  inputMin: number,
  inputMax: number,
  config: LotteryConfig
): { min: number; max: number } {
  let min = Math.round(inputMin)
  let max = Math.round(inputMax)
  min = Math.min(Math.max(min, config.minAllowed), config.maxAllowed)
  max = Math.min(Math.max(max, config.minAllowed), config.maxAllowed)
  if (max <= min) {
    min = config.defaultMin
    max = config.defaultMax
  }
  return { min, max }
}

function loadState(config: LotteryConfig): PersistedLotteryState {
  const fallback = { min: config.defaultMin, max: config.defaultMax, drawn: [] }
  try {
    const raw = localStorage.getItem(config.storageKey)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<PersistedLotteryState>
    if (!isInteger(parsed.min) || !isInteger(parsed.max)) return fallback
    if (parsed.min < config.minAllowed || parsed.max > config.maxAllowed || parsed.max <= parsed.min) {
      return fallback
    }
    const seen = new Set<number>()
    const drawn: number[] = []
    if (Array.isArray(parsed.drawn)) {
      for (const item of parsed.drawn) {
        if (!isInteger(item)) continue
        if (item < parsed.min || item > parsed.max || seen.has(item)) continue
        seen.add(item)
        drawn.push(item)
      }
    }
    return { min: parsed.min, max: parsed.max, drawn }
  } catch {
    return fallback
  }
}

export function useLottery(config: LotteryConfig): LotteryController {
  const initial = loadState(config)
  const min = ref(initial.min)
  const max = ref(initial.max)
  const drawn = ref<number[]>(initial.drawn)

  const totalCount = computed(() => max.value - min.value + 1)
  const drawnCount = computed(() => drawn.value.length)
  const remainingNumbers = computed(() => {
    const used = new Set(drawn.value)
    const list: number[] = []
    for (let value = min.value; value <= max.value; value++) {
      if (!used.has(value)) list.push(value)
    }
    return list
  })
  const remainingCount = computed(() => remainingNumbers.value.length)
  const isExhausted = computed(() => remainingCount.value === 0)
  const currentNumber = computed(() => {
    const list = drawn.value
    return list.length > 0 ? list[list.length - 1] : null
  })

  function pickNextNumber(): number | null {
    const pool = remainingNumbers.value
    if (pool.length === 0) return null
    const index = Math.floor(Math.random() * pool.length)
    return pool[index]
  }

  function commitDrawn(value: number): void {
    if (value < min.value || value > max.value) return
    if (drawn.value.includes(value)) return
    drawn.value = [...drawn.value, value]
  }

  function undo(): boolean {
    if (drawn.value.length === 0) return false
    drawn.value = drawn.value.slice(0, -1)
    return true
  }

  function reset(): void {
    drawn.value = []
  }

  function applyRange(nextMin: number, nextMax: number): void {
    const range = sanitizeRange(nextMin, nextMax, config)
    min.value = range.min
    max.value = range.max
    drawn.value = []
  }

  watch(
    [min, max, drawn],
    () => {
      const state: PersistedLotteryState = {
        min: min.value,
        max: max.value,
        drawn: drawn.value
      }
      try {
        localStorage.setItem(config.storageKey, JSON.stringify(state))
      } catch {
        // 存储不可用时仅保留内存状态
      }
    }
  )

  return {
    min: readonly(min),
    max: readonly(max),
    drawn: readonly(drawn),
    currentNumber,
    remainingNumbers,
    totalCount,
    drawnCount,
    remainingCount,
    isExhausted,
    pickNextNumber,
    commitDrawn,
    undo,
    reset,
    applyRange
  }
}
