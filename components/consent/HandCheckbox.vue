<script setup lang="ts">
/**
 * `<HandCheckbox>` — case à cocher composite (HandCheck + label avec slot
 * pour le rich text + badge Obligatoire/Optionnel). Cliquable sur tout le
 * bloc. Variante d'erreur : bordure coral.
 * Référence : `oya-prototype/project/consent.jsx` `<HandCheckbox>`.
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    id: string
    required?: boolean
    error?: boolean
  }>(),
  { required: false, error: false },
)

defineEmits<{
  (e: 'update:modelValue', v: boolean): void
}>()

const checked = computed(() => props.modelValue)

const containerStyle = computed(() => ({
  position: 'relative' as const,
  display: 'flex',
  gap: '14px',
  padding: '16px 18px',
  cursor: 'pointer',
  isolation: 'isolate' as const,
  minHeight: '60px',
  borderRadius: '8px',
  background: checked.value
    ? 'rgba(63,136,107,.05)'
    : props.error
      ? 'rgba(244,111,76,.04)'
      : '#fff',
  border: `1.5px solid ${
    checked.value
      ? 'var(--oya-green)'
      : props.error
        ? 'var(--oya-coral)'
        : 'var(--oya-line)'
  }`,
  transition: 'background 180ms, border-color 180ms',
}))
</script>

<template>
  <label :for="id" :style="containerStyle">
    <input
      :id="id"
      type="checkbox"
      :checked="modelValue"
      style="position: absolute; opacity: 0; pointer-events: none"
      @change="(e) => $emit('update:modelValue', (e.target as HTMLInputElement).checked)"
    />
    <span aria-hidden="true" style="flex-shrink: 0; margin-top: 1px">
      <HandCheck :checked="modelValue" color="var(--oya-green)" :size="26" />
    </span>
    <span class="text-ink" style="font-size: 14px; line-height: 1.5; flex: 1">
      <slot />
      <span
        v-if="required"
        class="font-sans font-semibold uppercase inline-block align-middle"
        style="
          margin-left: 8px;
          font-size: 10px;
          letter-spacing: 0.06em;
          color: var(--oya-coral);
          padding: 2px 8px;
          border-radius: var(--radius-pill);
          background: rgba(244, 111, 76, 0.08);
        "
      >
        Obligatoire
      </span>
      <span
        v-else
        class="font-sans font-semibold uppercase inline-block align-middle"
        style="
          margin-left: 8px;
          font-size: 10px;
          letter-spacing: 0.06em;
          color: var(--oya-text-muted);
          padding: 2px 8px;
          border-radius: var(--radius-pill);
          background: rgba(89, 89, 89, 0.08);
        "
      >
        Optionnel
      </span>
    </span>
  </label>
</template>
