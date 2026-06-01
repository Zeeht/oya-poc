<script setup lang="ts">
/**
 * `<Reveal>` — wrapper convenience qui applique la classe `oya-reveal` et le
 * data-attribute `from` sur un élément, et bascule `is-visible` quand il
 * entre dans le viewport. Le visuel (transition opacité + translate) est
 * défini dans `tokens.css`.
 */
import { computed } from 'vue'
import { useReveal } from '~/composables/useReveal'

type FromDir = 'up' | 'left' | 'right' | 'up-sm' | 'up-lg'

const props = withDefaults(
  defineProps<{
    as?: keyof HTMLElementTagNameMap
    from?: FromDir
    delay?: number
    threshold?: number
  }>(),
  { as: 'div', from: 'up', delay: 0, threshold: 0.35 },
)

const { target } = useReveal({ threshold: props.threshold })

// `up` est le défaut implicite — pas de data-from à émettre
const dataFrom = computed(() => (props.from === 'up' ? undefined : props.from))
const inlineStyle = computed(() => (props.delay > 0 ? `transition-delay: ${props.delay}ms` : undefined))
</script>

<template>
  <component
    :is="as"
    ref="target"
    class="oya-reveal"
    :data-from="dataFrom"
    :style="inlineStyle"
  >
    <slot />
  </component>
</template>
