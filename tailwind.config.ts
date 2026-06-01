import type { Config } from 'tailwindcss'

/**
 * Tailwind config — consomme strictement les CSS custom properties définies
 * dans `assets/css/tokens.css`. Ne JAMAIS hardcoder une valeur ici, sinon on
 * crée deux sources de vérité.
 */
export default {
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './app.vue',
    './composables/**/*.{js,ts}',
    './utils/**/*.{js,ts}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand
        coral: 'var(--oya-coral)',
        orange: {
          DEFAULT: 'var(--oya-orange)',
          hover: 'var(--oya-orange-hover)',
        },
        lime: 'var(--oya-lime)',
        green: 'var(--oya-green)',
        night: {
          DEFAULT: 'var(--oya-night)',
          hover: 'var(--oya-night-hover)',
        },
        // Neutres
        ink: 'var(--oya-text)',
        muted: 'var(--oya-text-muted)',
        cream: {
          DEFAULT: 'var(--oya-bg-cream)',
          deep: 'var(--oya-bg-cream-deep)',
        },
        soft: 'var(--oya-bg-soft)',
        line: {
          DEFAULT: 'var(--oya-line)',
          dark: 'var(--oya-line-dark)',
        },
        stroke: {
          soft: 'var(--oya-stroke-soft)',
          empty: 'var(--oya-stroke-empty)',
          pencil: 'var(--oya-stroke-pencil)',
        },
        // Semantic
        primary: {
          DEFAULT: 'var(--color-primary)',
          hover: 'var(--color-primary-hover)',
        },
        secondary: 'var(--color-secondary)',
        accent: 'var(--color-accent)',
        positive: 'var(--color-positive)',
        surface: { dark: 'var(--color-surface-dark)' },
      },
      fontFamily: {
        display: 'var(--font-display)',
        sans: 'var(--font-sans)',
      },
      fontSize: {
        h1: 'var(--fs-h1)',
        h2: 'var(--fs-h2)',
        h3: 'var(--fs-h3)',
        body: 'var(--fs-body)',
        small: 'var(--fs-small)',
        micro: 'var(--fs-micro)',
      },
      lineHeight: {
        tight: 'var(--lh-tight)',
        snug: 'var(--lh-snug)',
        body: 'var(--lh-body)',
      },
      letterSpacing: {
        eyebrow: 'var(--ls-eyebrow)',
        badge: 'var(--ls-badge)',
        display: 'var(--ls-display)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        pill: 'var(--radius-pill)',
      },
      spacing: {
        1: 'var(--sp-1)',
        2: 'var(--sp-2)',
        3: 'var(--sp-3)',
        4: 'var(--sp-4)',
        5: 'var(--sp-5)',
        6: 'var(--sp-6)',
        7: 'var(--sp-7)',
        8: 'var(--sp-8)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        elevated: 'var(--shadow-elevated)',
        overlay: 'var(--shadow-overlay)',
        focus: 'var(--shadow-focus)',
      },
      transitionTimingFunction: {
        out: 'var(--ease-out)',
        soft: 'var(--ease-soft)',
      },
      transitionDuration: {
        fast: 'var(--dur-fast)',
        base: 'var(--dur-base)',
        slow: 'var(--dur-slow)',
      },
    },
  },
  plugins: [],
} satisfies Config
