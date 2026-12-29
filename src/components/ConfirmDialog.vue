<script setup lang="ts">
import ModalShell from './ModalShell.vue'

defineProps<{
  open: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  tone?: 'primary' | 'danger'
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <ModalShell :open="open" @close="emit('cancel')">
    <div class="confirm-dialog">
      <div class="confirm-icon" :class="`is-${tone ?? 'primary'}`" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16 5l11 19a2 2 0 0 1-1.7 3H6.7A2 2 0 0 1 5 24L16 5Z" />
          <path d="M16 13v5" />
          <circle cx="16" cy="21.6" r="0.8" fill="currentColor" />
        </svg>
      </div>
      <h2 class="confirm-title">{{ title }}</h2>
      <p class="confirm-message">{{ message }}</p>
      <div class="confirm-actions">
        <button type="button" class="dialog-btn dialog-btn-ghost" @click="emit('cancel')">
          {{ cancelText ?? '取消' }}
        </button>
        <button
          type="button"
          class="dialog-btn"
          :class="tone === 'danger' ? 'dialog-btn-danger' : 'dialog-btn-primary'"
          @click="emit('confirm')"
        >
          {{ confirmText ?? '确认' }}
        </button>
      </div>
    </div>
  </ModalShell>
</template>

<style scoped>
.confirm-dialog {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.confirm-icon {
  display: grid;
  place-items: center;
  width: 66px;
  height: 66px;
  border-radius: 50%;
  color: #ff8f6e;
  background: rgba(255, 214, 170, 0.4);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.85);
  margin-bottom: 18px;
}

.confirm-icon.is-danger {
  color: #f0677d;
  background: rgba(255, 176, 186, 0.35);
}

.confirm-icon svg {
  width: 32px;
  height: 32px;
}

.confirm-title {
  font-family: var(--font-display);
  font-size: clamp(24px, 2.1vw, 30px);
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--ink);
}

.confirm-message {
  margin-top: 12px;
  max-width: 24em;
  font-size: 15px;
  line-height: 1.8;
  letter-spacing: 0.03em;
  color: var(--ink-soft);
}

.confirm-actions {
  display: flex;
  gap: 12px;
  width: 100%;
  margin-top: 28px;
}

@media (max-width: 860px), (max-height: 560px) {
  .confirm-icon {
    width: 54px;
    height: 54px;
    margin-bottom: 14px;
  }

  .confirm-icon svg {
    width: 26px;
    height: 26px;
  }

  .confirm-title {
    font-size: 21px;
  }

  .confirm-message {
    margin-top: 10px;
    font-size: 13px;
    line-height: 1.7;
  }

  .confirm-actions {
    gap: 10px;
    margin-top: 20px;
  }
}
</style>
