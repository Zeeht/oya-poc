<script setup lang="ts">
/**
 * Top progress bar full-bleed E3 — gradient orange + glow.
 * Référence : `oya-prototype/project/questionnaire.jsx` `<TopProgress>`.
 */
import { computed } from 'vue'

const props = defineProps<{ value: number }>()
const pct = computed(() => Math.max(0, Math.min(1, props.value)) * 100)
</script>

<template>
  <div
    style="
      width: 100%;
      height: 6px;
      background: rgba(231, 226, 216, 0.6);
      position: relative;
      overflow: hidden;
    "
  >
    <div
      :style="{
        position: 'absolute',
        inset: 0,
        width: `${pct}%`,
        background:
          'linear-gradient(90deg, var(--oya-orange) 0%, var(--oya-orange-light) 100%)',
        transition: 'width 480ms var(--ease-out)',
        boxShadow: '0 0 8px rgba(246,162,14,.45)',
      }"
    />
  </div>
</template>
