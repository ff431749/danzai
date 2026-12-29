<script setup lang="ts">
import { computed, nextTick, shallowRef, useTemplateRef, watch } from 'vue'
import ModalShell from './ModalShell.vue'

const props = defineProps<{
  open: boolean
  min: number
  max: number
  drawCount: number
  minAllowed: number
  maxAllowed: number
  minDrawCount: number
  maxDrawCount: number
  drawnCount: number
}>()

const emit = defineEmits<{
  apply: [min: number, max: number, drawCount: number]
  cancel: []
}>()

const draftMin = shallowRef('')
const draftMax = shallowRef('')
const draftCount = shallowRef('')
const minInputRef = useTemplateRef<HTMLInputElement>('minInput')

watch(
  () => props.open,
  (open) => {
    if (!open) return
    draftMin.value = String(props.min)
    draftMax.value = String(props.max)
    draftCount.value = String(props.drawCount)
    void nextTick(() => {
      minInputRef.value?.focus()
      minInputRef.value?.select()
    })
  },
  { immediate: true }
)

const validation = computed<{ error: string; min: number; max: number; drawCount: number }>(() => {
  const min = Number(draftMin.value)
  const max = Number(draftMax.value)
  const count = Number(draftCount.value)
  const base = { min, max, drawCount: count }
  if (draftMin.value.trim() === '' || draftMax.value.trim() === '' || draftCount.value.trim() === '') {
    return { ...base, error: '请填写完整的号码范围与每次抽取个数' }
  }
  if (!Number.isInteger(min) || !Number.isInteger(max)) {
    return { ...base, error: '号码需要是整数' }
  }
  if (min < props.minAllowed || max > props.maxAllowed) {
    return { ...base, error: `号码范围需在 ${props.minAllowed} – ${props.maxAllowed} 之间` }
  }
  if (max <= min) {
    return { ...base, error: '最大号码需要大于最小号码' }
  }
  if (!Number.isInteger(count)) {
    return { ...base, error: '每次抽取个数需要是整数' }
  }
  if (count < props.minDrawCount || count > props.maxDrawCount) {
    return { ...base, error: `每次抽取个数需在 ${props.minDrawCount} – ${props.maxDrawCount} 之间` }
  }
  const size = max - min + 1
  if (count > size) {
    return { ...base, error: `每次抽取个数不能超过号码池总数（${size} 个）` }
  }
  return { ...base, error: '' }
})

const poolSize = computed(() => validation.value.max - validation.value.min + 1)
const rangeChanged = computed(
  () => !validation.value.error && (validation.value.min !== props.min || validation.value.max !== props.max)
)
const countChanged = computed(() => !validation.value.error && validation.value.drawCount !== props.drawCount)

function submit() {
  if (validation.value.error) return
  emit('apply', validation.value.min, validation.value.max, validation.value.drawCount)
}
</script>

<template>
  <ModalShell :open="open" @close="emit('cancel')">
    <form class="settings-dialog" @submit.prevent="submit">
      <p class="dialog-kicker">DRAW SETTINGS</p>
      <h2 class="dialog-title">抽奖设置</h2>
      <p class="dialog-desc">设置号码池范围与每轮抽取的号码个数，每轮会从剩余号码中随机抽取不重复的号码。</p>

      <div class="field-grid">
        <label class="field">
          <span class="field-label">最小号码</span>
          <input
            ref="minInput"
            v-model="draftMin"
            class="field-input"
            type="text"
            inputmode="numeric"
            maxlength="4"
            autocomplete="off"
          />
        </label>
        <span class="field-divider" aria-hidden="true">—</span>
        <label class="field">
          <span class="field-label">最大号码</span>
          <input
            v-model="draftMax"
            class="field-input"
            type="text"
            inputmode="numeric"
            maxlength="4"
            autocomplete="off"
          />
        </label>
      </div>

      <label class="field field-draw">
        <span class="field-label">每次抽取个数</span>
        <div class="draw-count-row">
          <input
            v-model="draftCount"
            class="field-input field-input-count"
            type="text"
            inputmode="numeric"
            maxlength="2"
            autocomplete="off"
          />
          <span class="draw-count-unit">个 / 每轮（可设 {{ minDrawCount }} – {{ maxDrawCount }} 个）</span>
        </div>
      </label>

      <p v-if="validation.error" class="field-error" role="alert">{{ validation.error }}</p>
      <p v-else class="field-tip">
        允许范围 {{ minAllowed }} – {{ maxAllowed }}，当前号码池共 {{ poolSize }} 个号码，每轮抽取
        {{ validation.drawCount }} 个
      </p>

      <p v-if="rangeChanged && drawnCount > 0" class="field-warning">
        修改号码范围后，已抽中的 {{ drawnCount }} 个号码会被清空，号码池重新开始。
      </p>
      <p v-else-if="countChanged && drawnCount > 0" class="field-note">
        仅修改抽取个数，已抽中的 {{ drawnCount }} 个号码会保留。
      </p>

      <div class="dialog-actions">
        <button type="button" class="dialog-btn dialog-btn-ghost" @click="emit('cancel')">取消</button>
        <button type="submit" class="dialog-btn dialog-btn-primary" :disabled="Boolean(validation.error)">
          保存并应用
        </button>
      </div>
    </form>
  </ModalShell>
</template>

<style scoped>
.dialog-kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3em;
  color: #c9957f;
}

.dialog-title {
  margin-top: 8px;
  font-family: var(--font-display);
  font-size: clamp(24px, 2.1vw, 30px);
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--ink);
}

.dialog-desc {
  margin-top: 12px;
  font-size: 14px;
  line-height: 1.75;
  letter-spacing: 0.03em;
  color: var(--ink-soft);
}

.field-grid {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-top: 26px;
}

.field {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.field-label {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--ink-soft);
}

.field-input {
  width: 100%;
  height: 64px;
  border-radius: 20px;
  border: 2px solid rgba(255, 158, 170, 0.3);
  background: rgba(255, 255, 255, 0.88);
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  text-align: center;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  transition: border-color 0.25s, box-shadow 0.25s;
}

.field-input:focus {
  outline: none;
  border-color: var(--pink);
  box-shadow: 0 0 0 5px rgba(255, 158, 170, 0.18);
}

.field-divider {
  padding-bottom: 20px;
  font-size: 20px;
  color: var(--ink-faint);
  flex-shrink: 0;
}

.field-error {
  margin-top: 14px;
  font-size: 13px;
  font-weight: 600;
  color: #e0576a;
  letter-spacing: 0.03em;
}

.field-tip {
  margin-top: 14px;
  font-size: 13px;
  letter-spacing: 0.03em;
  color: var(--ink-faint);
}

.field-warning {
  margin-top: 14px;
  padding: 12px 16px;
  border-radius: 16px;
  background: rgba(255, 214, 170, 0.35);
  font-size: 13px;
  line-height: 1.65;
  letter-spacing: 0.03em;
  color: #a06a55;
}

.field-draw {
  margin-top: 18px;
}

.draw-count-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.field-input-count {
  flex: none;
  width: 112px;
  height: 58px;
  font-size: 26px;
}

.draw-count-unit {
  font-size: 13px;
  line-height: 1.5;
  letter-spacing: 0.03em;
  color: var(--ink-faint);
}

.field-note {
  margin-top: 14px;
  padding: 12px 16px;
  border-radius: 16px;
  background: rgba(184, 230, 207, 0.35);
  font-size: 13px;
  line-height: 1.65;
  letter-spacing: 0.03em;
  color: #4f7d68;
}

.dialog-actions {
  display: flex;
  gap: 12px;
  margin-top: 28px;
}

@media (max-width: 860px), (max-height: 560px) {
  .dialog-title {
    margin-top: 6px;
    font-size: 22px;
  }

  .dialog-desc {
    margin-top: 8px;
    font-size: 13px;
    line-height: 1.65;
  }

  .field-grid {
    gap: 8px;
    margin-top: 18px;
  }

  .field {
    gap: 6px;
  }

  .field-label {
    font-size: 12px;
  }

  .field-input {
    height: 52px;
    border-radius: 16px;
    font-size: 24px;
  }

  .field-divider {
    padding-bottom: 14px;
    font-size: 18px;
  }

  .field-draw {
    margin-top: 14px;
  }

  .field-input-count {
    width: 92px;
    height: 48px;
    font-size: 22px;
  }

  .draw-count-unit {
    font-size: 12px;
  }

  .field-error,
  .field-tip {
    margin-top: 10px;
    font-size: 12px;
  }

  .field-warning,
  .field-note {
    margin-top: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    font-size: 12px;
  }

  .dialog-actions {
    gap: 10px;
    margin-top: 20px;
  }
}
</style>
