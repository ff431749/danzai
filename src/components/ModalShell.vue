<script setup lang="ts">
import { onScopeDispose, watch } from 'vue'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

function handleKeydown(event: KeyboardEvent) {
  if (!props.open || event.key !== 'Escape') return
  event.stopPropagation()
  emit('close')
}

watch(
  () => props.open,
  (open) => {
    if (open) window.addEventListener('keydown', handleKeydown, true)
    else window.removeEventListener('keydown', handleKeydown, true)
  }
)

onScopeDispose(() => window.removeEventListener('keydown', handleKeydown, true))
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal-mask" @click.self="emit('close')">
        <div class="modal-card" role="dialog" aria-modal="true">
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-mask {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: grid;
  place-items: center;
  padding: 32px;
  background: rgba(90, 62, 62, 0.32);
  backdrop-filter: blur(10px);
}

.modal-card {
  position: relative;
  width: min(540px, 100%);
  padding: clamp(28px, 3vw, 40px);
  border-radius: 34px;
  background: linear-gradient(170deg, #fffdfa 0%, #fff6ee 100%);
  box-shadow: 0 50px 110px -40px rgba(120, 70, 60, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.9);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-active .modal-card,
.modal-leave-active .modal-card {
  transition: transform 0.38s var(--ease-out-soft), opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-card,
.modal-leave-to .modal-card {
  transform: translateY(18px) scale(0.94);
  opacity: 0;
}

@media (max-width: 860px), (max-height: 560px) {
  .modal-mask {
    padding: 14px;
  }

  .modal-card {
    max-height: calc(100dvh - 28px);
    padding: 22px 18px;
    border-radius: 26px;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
}
</style>
