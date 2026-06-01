<script setup lang="ts">
/**
 * Liste de 4 étapes E4 — pending / active (pulse orange) / done (check lime).
 * Référence : `oya-prototype/project/loading.jsx` `<Step>` + boucle.
 */
const props = defineProps<{
  /** Liste de labels, ordre = ordre d'exécution */
  steps: readonly string[]
  /** Index de l'étape active (0..steps.length, length = toutes done) */
  activeIdx: number
  /** Si true, force toutes les étapes en done */
  done: boolean
}>()

const stateOf = (i: number): 'pending' | 'active' | 'done' => {
  if (props.done) return 'done'
  if (i < props.activeIdx) return 'done'
  if (i === props.activeIdx) return 'active'
  return 'pending'
}
</script>

<template>
  <ul
    role="status"
    aria-live="polite"
    style="
      list-style: none;
      margin: 32px 0 0;
      padding: 0;
      width: 100%;
      max-width: 460px;
      text-align: left;
    "
  >
    <li
      v-for="(label, i) in steps"
      :key="i"
      :style="{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '10px 0',
        opacity: stateOf(i) === 'pending' ? 0.55 : 1,
        animation:
          stateOf(i) !== 'pending'
            ? 'oyaFadeUp 360ms var(--ease-out)'
            : 'none',
      }"
    >
      <span
        aria-hidden="true"
        :style="{
          flexShrink: 0,
          width: '26px',
          height: '26px',
          borderRadius: '50%',
          background:
            stateOf(i) === 'done'
              ? 'rgba(172,203,65,.18)'
              : stateOf(i) === 'active'
                ? 'rgba(246,162,14,.14)'
                : 'transparent',
          border:
            stateOf(i) === 'pending'
              ? '1.5px dashed var(--oya-line)'
              : 'none',
          display: 'grid',
          placeItems: 'center',
          transition: 'all 220ms',
        }"
      >
        <svg
          v-if="stateOf(i) === 'done'"
          width="14"
          height="14"
          viewBox="0 0 14 14"
          aria-hidden="true"
        >
          <path
            d="M3 7.5 L6 10.5 L11.5 4.5"
            stroke="var(--oya-lime)"
            stroke-width="2"
            fill="none"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span
          v-else-if="stateOf(i) === 'active'"
          style="
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--oya-orange);
            animation: oyaPulse 1.2s ease-in-out infinite;
          "
        />
      </span>
      <span
        class="font-sans"
        :style="{
          fontSize: '14px',
          lineHeight: 1.4,
          color:
            stateOf(i) === 'done'
              ? 'var(--oya-lime)'
              : stateOf(i) === 'active'
                ? 'var(--oya-night)'
                : 'var(--oya-pencil-faint)',
          fontWeight: stateOf(i) === 'active' ? 500 : 400,
        }"
      >
        {{ label }}
      </span>
    </li>
  </ul>
</template>
