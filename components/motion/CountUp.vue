<script setup lang="ts">
/**
 * `<CountUp>` — anime 0 → end quand l'élément devient visible.
 * - Format français (virgule décimale, espace insécable).
 * - Démarre seulement après un premier scroll OU 1.5s d'idle (évite que les
 *   stats above-the-fold partent pendant le chargement).
 * - Fallback 4s pour les iframes cachés.
 *
 * Référence : `oya-prototype/project/motion.jsx` (`<CountUp>`).
 */
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { formatFr, NBSP } from '~/utils/frenchFormat'

const props = withDefaults(
  defineProps<{
    end: number
    duration?: number
    prefix?: string
    suffix?: string
    decimals?: number
    separator?: string
  }>(),
  // Défaut NBSP pour correspondre au bundle source (separator=" ").
  { duration: 800, prefix: '', suffix: '', decimals: 0, separator: NBSP },
)

const target = ref<HTMLSpanElement | null>(null)
const value = ref(0)
const started = ref(false)

let observer: IntersectionObserver | null = null
let armTimer: ReturnType<typeof setTimeout> | null = null
let fallback: ReturnType<typeof setTimeout> | null = null
let onScrollListener: (() => void) | null = null

onMounted(() => {
  const el = target.value
  if (!el || typeof window === 'undefined') return

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    value.value = props.end
    started.value = true
    return
  }

  const startCountUp = () => {
    if (started.value) return
    started.value = true
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / props.duration)
      const eased = 1 - Math.pow(1 - p, 3)
      value.value = props.end * eased
      if (p < 1) requestAnimationFrame(tick)
      else value.value = props.end
    }
    requestAnimationFrame(tick)
  }

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) startCountUp()
      })
    },
    { threshold: 0.5 },
  )

  let armed = false
  const arm = () => {
    if (armed) return
    armed = true
    if (target.value) observer?.observe(target.value)
  }
  onScrollListener = () => arm()
  window.addEventListener('scroll', onScrollListener, { passive: true, once: true })
  armTimer = setTimeout(arm, 1500)

  fallback = setTimeout(() => {
    if (!started.value) {
      started.value = true
      value.value = props.end
    }
    observer?.disconnect()
  }, 4000)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  if (armTimer) clearTimeout(armTimer)
  if (fallback) clearTimeout(fallback)
  if (onScrollListener) window.removeEventListener('scroll', onScrollListener)
})
</script>

<template>
  <span ref="target">
    {{ prefix }}{{ formatFr(value, decimals, separator) }}{{ started ? suffix : '' }}
  </span>
</template>
