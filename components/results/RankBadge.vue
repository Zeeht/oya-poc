<script setup lang="ts">
/**
 * RankBadge E5 — pill « N°1/N°2/N°3 » avec petit cercle. La rank 1 est en
 * orange plein, les autres en beige discret.
 */
import { computed } from 'vue'

const props = defineProps<{ rank: 1 | 2 | 3 }>()

const isFirst = computed(() => props.rank === 1)
</script>

<template>
  <span
    class="font-display font-medium uppercase inline-flex items-center"
    :style="{
      gap: '6px',
      padding: '6px 12px',
      borderRadius: 'var(--radius-pill)',
      background: isFirst ? 'var(--oya-orange)' : 'var(--oya-stone)',
      color: isFirst ? '#fff' : 'var(--oya-night)',
      letterSpacing: '0.02em',
      fontSize: '12.5px',
      boxShadow: isFirst ? '0 4px 10px -4px rgba(246,162,14,.55)' : 'none',
    }"
  >
    <span
      class="grid place-items-center font-sans font-semibold"
      :style="{
        width: '18px',
        height: '18px',
        borderRadius: '50%',
        background: isFirst ? 'rgba(255,255,255,.25)' : '#fff',
        color: isFirst ? '#fff' : 'var(--oya-text-muted)',
        fontSize: '11px',
      }"
    >
      {{ rank }}
    </span>
    N°{{ rank }}
  </span>
</template>
