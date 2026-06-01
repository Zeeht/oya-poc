<script setup lang="ts">
/**
 * `<HandButton>` — bouton modern pill (charte OYA), 4 variants.
 * Référence : `oya-prototype/project/components.jsx` section 10.
 *
 * Pas de hardcoding couleur — chaque variant pointe sur les tokens CSS
 * exposés par `tokens.css`.
 */
import { computed, ref } from 'vue'

type Variant = 'primary' | 'secondary' | 'dark' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    variant?: Variant
    size?: Size
    disabled?: boolean
    full?: boolean
    /** Type natif du bouton (défaut `button` pour éviter les submits accidentels) */
    type?: 'button' | 'submit' | 'reset'
    ariaLabel?: string
  }>(),
  {
    variant: 'primary',
    size: 'md',
    disabled: false,
    full: false,
    type: 'button',
    ariaLabel: undefined,
  },
)

defineEmits<{
  (e: 'click', evt: MouseEvent): void
}>()

const hover = ref(false)

const sizeMap = {
  sm: { padY: 8, padX: 14, fs: 13, minH: 'var(--btn-min-h-sm)', gap: 6 },
  md: { padY: 11, padX: 20, fs: 14, minH: 'var(--btn-min-h-md)', gap: 8 },
  lg: { padY: 14, padX: 26, fs: 15, minH: 'var(--btn-min-h-lg)', gap: 10 },
} as const

const sizing = computed(() => sizeMap[props.size])

/** Palette par variant — toutes les valeurs viennent de tokens.css */
const palette = computed(() => {
  switch (props.variant) {
    case 'secondary':
      return {
        bg: 'var(--oya-green-pale)',
        bgHover: 'var(--oya-green-pale-hover)',
        fg: 'var(--oya-green)',
        shadow: 'none',
      }
    case 'dark':
      return {
        bg: 'var(--oya-night)',
        bgHover: 'var(--oya-night-hover)',
        fg: '#fff',
        shadow:
          '0 1px 2px rgba(0,0,0,.10), 0 6px 16px -8px rgba(0,0,0,.35)',
      }
    case 'ghost':
      return {
        bg: 'transparent',
        bgHover: 'rgba(42,58,71,.06)',
        fg: 'var(--oya-night)',
        shadow: 'none',
      }
    case 'primary':
    default:
      return {
        bg: props.disabled ? 'var(--oya-orange-disabled)' : 'var(--oya-orange)',
        bgHover: 'var(--oya-orange-hover)',
        fg: '#fff',
        shadow: props.disabled
          ? 'none'
          : 'inset 0 1px 0 rgba(255,255,255,.20), 0 1px 2px rgba(199,124,0,.18), 0 6px 16px -6px rgba(246,162,14,.45)',
      }
  }
})

const style = computed(() => ({
  fontFamily: 'var(--font-sans)',
  fontWeight: 500,
  fontSize: `${sizing.value.fs}px`,
  letterSpacing: '-0.005em',
  textTransform: 'none' as const,
  padding: `${sizing.value.padY}px ${sizing.value.padX}px`,
  borderRadius: 'var(--radius-pill)',
  border: '1px solid transparent',
  background: hover.value && !props.disabled ? palette.value.bgHover : palette.value.bg,
  color: palette.value.fg,
  cursor: props.disabled ? 'not-allowed' : 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: `${sizing.value.gap}px`,
  minHeight: sizing.value.minH,
  lineHeight: '1',
  width: props.full ? '100%' : 'auto',
  boxShadow: palette.value.shadow,
  transform:
    hover.value && !props.disabled && props.variant === 'primary'
      ? 'translateY(-1px)'
      : 'translateY(0)',
  transition:
    'background 200ms var(--ease-out), box-shadow 220ms, transform 120ms',
}))
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :data-variant="variant"
    :style="style"
    @mouseenter="hover = true"
    @mouseleave="hover = false"
    @click="(evt) => $emit('click', evt)"
  >
    <slot name="icon-left" />
    <slot />
    <slot name="icon-right" />
  </button>
</template>
