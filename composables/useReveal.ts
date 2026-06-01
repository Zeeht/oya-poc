/**
 * useReveal — IntersectionObserver one-shot pour révéler un élément
 * quand il entre dans le viewport. Inclut un fallback 4s pour les iframes
 * cachés (où IO peut ne jamais déclencher).
 *
 * Référence : `oya-prototype/project/motion.jsx` (`useReveal`).
 */
import { onMounted, onBeforeUnmount, ref } from 'vue'

interface UseRevealOptions {
  threshold?: number
  /** Si false, l'élément se masque à nouveau quand il quitte le viewport */
  once?: boolean
}

export const useReveal = (options: UseRevealOptions = {}) => {
  const { threshold = 0.35, once = true } = options
  const target = ref<HTMLElement | null>(null)
  const visible = ref(false)
  let observer: IntersectionObserver | null = null
  let fallbackTimer: ReturnType<typeof setTimeout> | null = null

  onMounted(() => {
    const el = target.value
    if (!el || typeof window === 'undefined') return

    // prefers-reduced-motion → on affiche immédiatement
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      visible.value = true
      el.classList.add('is-visible')
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.value = true
            el.classList.add('is-visible')
            if (once && observer) observer.unobserve(el)
          } else if (!once) {
            visible.value = false
            el.classList.remove('is-visible')
          }
        })
      },
      { threshold },
    )
    observer.observe(el)

    // Fallback iframe : si IO n'a rien déclenché en 4s, on force la visibilité
    fallbackTimer = setTimeout(() => {
      if (!el.classList.contains('is-visible')) {
        visible.value = true
        el.classList.add('is-visible')
        observer?.unobserve(el)
      }
    }, 4000)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
    if (fallbackTimer) clearTimeout(fallbackTimer)
  })

  return { target, visible }
}
