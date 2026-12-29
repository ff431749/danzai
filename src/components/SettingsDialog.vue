<script setup lang="ts">
import { computed, nextTick, shallowRef, useTemplateRef, watch } from 'vue'
import ModalShell from './ModalShell.vue'

const props = defineProps<{
  open: boolean
  min: number
  max: number
  minAllowed: number
  maxAllowed: number
  drawnCount: number
}>()

const emit = defineEmits<{
  apply: [min: number, max: number]
  cancel: []
}>()

const draftMin = shallowRef('')
const draftMax = shallowRef('')
const minInputRef = useTemplateRef<HTMLInputElement>('minInput')

watch(
  () => props.open,
  (open) => {
    if (!open) return
    draftMin.value = String(props.min)
    draftMax.value = String(props.max)
    void nextTick(() => {
      minInputRef.value?.focus()
      minInputRef.value?.select()
    })
  },
  { immediate: true }
)

const validation = computed<{ error: string; min: number; max: number }>(() => {
  const min = Number(draftMin.value)
  const max = Number(draftMax.value)
  if (draftMin.value.trim() === '' || draftMax.value.trim() === '') {
    return { error: '请填写完整的最小号码和最大号码', min, max }
  }
  if (!Number.isInteger(min) || !Number.isInteger(max)) {
    return { error: '号码需要是整数', min, max }
  }
  if (min < props.minAllowed || max > props.maxAllowed) {
    return { error: `号码范围需在 ${props.minAllowed} – ${props.maxAllowed} 之间`, min, max }
  }
  if (max <= min) {
    return { error: '最大号码需要大于最小号码', min, max }
  }
  return { error: '', min, max }
})

const poolSize = computed(() => validation.value.max - validation.value.min + 1)

function submit() {
  if (validation.value.error) return
  emit('apply', validation.value.min, validation.value.max)
}
</script>

<template>
  <ModalShell :open="open" @close="emit('cancel')">
    <form class="settings-dialog" @submit.prevent="submit">
      <p class="dialog-kicker">DRAW SETTINGS</p>
      <h2 class="dialog-title">抽奖设置</h2>
      <p class="dialog-desc">设置号码池的最小值与最大值，每次仍会随机抽取 1 个不重复号码。</p>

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

      <p v-if="validation.error" class="field-error" role="alert">{{ validation.error }}</p>
      <p v-else class="field-tip">
        允许范围 {{ minAllowed }} – {{ maxAllowed }}，当前号码池共 {{ poolSize }} 个号码
      </p>

      <p v-if="drawnCount > 0" class="field-warning">
        应用后，已抽中的 {{ drawnCount }} 个号码会被清空，号码池重新开始。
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

.dialog-actions {
  display: flex;
  gap: 12px;
  margin-top: 28px;
}
</style>
