<script setup lang="ts">
/**
 * `<HeroCarousel>` — crossfade 3-slides + Ken Burns + dots cliquables.
 * Pause auto quand l'onglet est masqué (`visibilitychange`).
 * Respecte `prefers-reduced-motion: reduce`.
 *
 * Référence : `oya-prototype/project/motion.jsx` (`<HeroCarousel>`).
 */
import { onMounted, onBeforeUnmount, ref } from 'vue'

interface Slide {
  src: string
  alt?: string
  width?: number
  height?: number
}

const props = withDefaults(
  defineProps<{
    slides: Slide[]
    interval?: number
    ariaLabel?: string
  }>(),
  { interval: 5000, ariaLabel: 'Carrousel' },
)

const idx = ref(0)
let timer: ReturnType<typeof setInterval> | null = null
let onVis: (() => void) | null = null

const start = () => {
  if (timer) return
  timer = setInterval(() => {
    idx.value = (idx.value + 1) % props.slides.length
  }, props.interval)
}

const stop = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  start()
  onVis = () => {
    if (document.hidden) stop()
    else start()
  }
  document.addEventListener('visibilitychange', onVis)
})

onBeforeUnmount(() => {
  stop()
  if (onVis) document.removeEventListener('visibilitychange', onVis)
})
</script>

<template>
  <div class="oya-hero-carousel" :aria-label="ariaLabel" aria-roledescription="carrousel">
    <div
      v-for="(s, i) in slides"
      :key="i"
      class="oya-hero-slide"
      :class="{ 'is-active': i === idx }"
      :aria-hidden="i !== idx"
    >
      <img
        :src="s.src"
        :srcset="`${s.src.replace('.jpg', '-480.jpg')} 480w, ${s.src} 900w`"
        sizes="(max-width: 960px) 100vw, 660px"
        :alt="s.alt ?? ''"
        :width="s.width"
        :height="s.height"
        :loading="i === 0 ? 'eager' : 'lazy'"
        :fetchpriority="i === 0 ? 'high' : undefined"
      />
    </div>

    <div class="oya-hero-dots" role="tablist" aria-label="Slides">
      <button
        v-for="(_, i) in slides"
        :key="i"
        type="button"
        role="tab"
        :aria-selected="i === idx"
        :aria-label="`Image ${i + 1} sur ${slides.length}`"
        :class="{ 'is-active': i === idx }"
        @click="idx = i"
      />
    </div>
  </div>
</template>
