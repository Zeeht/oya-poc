<script setup lang="ts">
/** Barre de score plein E5 (sans hand-drawn — c'est volontaire dans le proto). */
defineProps<{
  /** 0..100 */
  pct: number
  color: string
}>()
</script>

<template>
  <div style="width: 100%">
    <div
      style="
        height: 8px;
        border-radius: var(--radius-pill);
        background: rgba(231, 226, 216, 0.7);
        overflow: hidden;
        position: relative;
      "
    >
      <div
        :style="{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${pct}%`,
          background: color,
          borderRadius: 'var(--radius-pill)',
          transition: 'width 600ms var(--ease-out)',
        }"
      />
    </div>
  </div>
</template>
