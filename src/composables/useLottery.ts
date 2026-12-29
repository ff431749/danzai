import { computed, readonly, ref, watch, type ComputedRef, type DeepReadonly, type Ref } from 'vue'
import type { LotteryConfig } from '@/config'

export interface LotteryController {
  min: Readonly<Ref<number>>
  max: Readonly<Ref<number>>
  drawCount: Readonly<Ref<number>>
  rounds: DeepReadonly<Ref<number[][]>>
  drawn: ComputedRef<number[]>
  currentNumbers: ComputedRef<number[]>
  remainingNumbers: ComputedRef<number[]>
  totalCount: ComputedRef<number>
  drawnCount: ComputedRef<number>
  remainingCount: ComputedRef<number>
  isExhausted: ComputedRef<boolean>
  pickNextNumbers: (count: number) => number[]
  commitRound: (values: number[]) => void
  undoRound: () => boolean
  reset: () => void
  applySettings: (nextMin: number, nextMax: number, nextDrawCount: number) => void
}

interface PersistedLotteryState {
  min: number
  max: number
  drawCount: number
  rounds: number[][]
}

interface LegacyPersistedState {
  min?: unknown
  max?: unknown
  drawCount?: unknown
  rounds?: unknown
  drawn?: unknown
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

function sanitizeDrawCount(input: number, poolSize: number, config: LotteryConfig): number {
  const upper = Math.max(1, Math.min(config.maxDrawCount, poolSize))
  const lower = Math.min(config.minDrawCount, upper)
  const value = Math.round(input)
  return Math.min(Math.max(value, lower), upper)
}

function collectRounds(rawRounds: unknown, min: number, max: number): number[][] {
  if (!Array.isArray(rawRounds)) return []
  const seen = new Set<number>()
  const rounds: number[][] = []
  for (const rawRound of rawRounds) {
    if (!Array.isArray(rawRound)) continue
    const round: number[] = []
    for (const item of rawRound) {
      if (!isInteger(item)) continue
      if (item < min || item > max || seen.has(item)) continue
      seen.add(item)
      round.push(item)
    }
    if (round.length > 0) rounds.push(round)
  }
  return rounds
}

function createFallback(config: LotteryConfig): PersistedLotteryState {
  return {
    min: config.defaultMin,
    max: config.defaultMax,
    drawCount: config.defaultDrawCount,
    rounds: []
  }
}

function loadState(config: LotteryConfig): PersistedLotteryState {
  const fallback = createFallback(config)
  try {
    const raw = localStorage.getItem(config.storageKey)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as LegacyPersistedState
    if (!isInteger(parsed.min) || !isInteger(parsed.max)) return fallback
    if (parsed.min < config.minAllowed || parsed.max > config.maxAllowed || parsed.max <= parsed.min) {
      return fallback
    }
    const poolSize = parsed.max - parsed.min + 1
    const drawCount = isInteger(parsed.drawCount)
      ? sanitizeDrawCount(parsed.drawCount, poolSize, config)
      : sanitizeDrawCount(config.defaultDrawCount, poolSize, config)

    let rounds: number[][]
    if (Array.isArray(parsed.rounds)) {
      rounds = collectRounds(parsed.rounds, parsed.min, parsed.max)
    } else if (Array.isArray(parsed.drawn)) {
      // 兼容旧版仅记录已抽号码数组的存储格式
      rounds = collectRounds(
        parsed.drawn.map((item) => [item]),
        parsed.min,
        parsed.max
      )
    } else {
      rounds = []
    }

    return { min: parsed.min, max: parsed.max, drawCount, rounds }
  } catch {
    return fallback
  }
}

export function useLottery(config: LotteryConfig): LotteryController {
  const initial = loadState(config)
  const min = ref(initial.min)
  const max = ref(initial.max)
  const drawCount = ref(initial.drawCount)
  const rounds = ref<number[][]>(initial.rounds)

  const totalCount = computed(() => max.value - min.value + 1)
  const drawn = computed(() => rounds.value.flat())
  const drawnCount = computed(() => drawn.value.length)
  const currentNumbers = computed(() => {
    const list = rounds.value
    return list.length > 0 ? [...list[list.length - 1]] : []
  })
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

  function pickNextNumbers(count: number): number[] {
    const pool = [...remainingNumbers.value]
    if (pool.length === 0) return []
    const take = Math.min(Math.max(1, Math.floor(count) || 1), pool.length)
    const picked: number[] = []
    for (let i = 0; i < take; i++) {
      const j = i + Math.floor(Math.random() * (pool.length - i))
      const tmp = pool[i]
      pool[i] = pool[j]
      pool[j] = tmp
      picked.push(pool[i])
    }
    return picked
  }

  function commitRound(values: number[]): void {
    const used = new Set(drawn.value)
    const valid: number[] = []
    for (const value of values) {
      if (!Number.isInteger(value)) continue
      if (value < min.value || value > max.value) continue
      if (used.has(value)) continue
      used.add(value)
      valid.push(value)
    }
    if (valid.length === 0) return
    rounds.value = [...rounds.value, valid]
  }

  function undoRound(): boolean {
    if (rounds.value.length === 0) return false
    rounds.value = rounds.value.slice(0, -1)
    return true
  }

  function reset(): void {
    rounds.value = []
  }

  function applySettings(nextMin: number, nextMax: number, nextDrawCount: number): void {
    const range = sanitizeRange(nextMin, nextMax, config)
    const rangeChanged = range.min !== min.value || range.max !== max.value
    const poolSize = range.max - range.min + 1
    min.value = range.min
    max.value = range.max
    drawCount.value = sanitizeDrawCount(nextDrawCount, poolSize, config)
    if (rangeChanged) rounds.value = []
  }

  watch(
    [min, max, drawCount, rounds],
    () => {
      const state: PersistedLotteryState = {
        min: min.value,
        max: max.value,
        drawCount: drawCount.value,
        rounds: rounds.value
      }
      try {
        localStorage.setItem(config.storageKey, JSON.stringify(state))
      } catch {
        // 存储不可用时仅保留内存状态
      }
    },
    { immediate: true }
  )

  return {
    min: readonly(min),
    max: readonly(max),
    drawCount: readonly(drawCount),
    rounds: readonly(rounds),
    drawn,
    currentNumbers,
    remainingNumbers,
    totalCount,
    drawnCount,
    remainingCount,
    isExhausted,
    pickNextNumbers,
    commitRound,
    undoRound,
    reset,
    applySettings
  }
}
