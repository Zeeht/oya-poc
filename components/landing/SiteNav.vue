<script setup lang="ts">
/**
 * Navbar landing — sticky top, logo + 3 liens d'ancrage + CTA.
 * Mobile : burger qui révèle un drawer vertical avec un CTA full-width.
 * Référence : `oya-prototype/project/landing.jsx` `<SiteNav>`.
 */
import { ref } from 'vue'

defineEmits<{ (e: 'cta'): void }>()

const open = ref(false)

const links = [
  { href: '#how', label: 'Comment ça marche' },
  { href: '#for-who', label: 'Pour qui' },
  { href: '/formations', label: 'Les formations' },
  { href: '#cols-verts', label: 'Les Cols Verts' },
] as const
</script>

<template>
  <header class="sticky top-0 z-50 bg-white border-b border-line">
    <div
      class="max-w-[1200px] mx-auto flex items-center justify-between gap-6"
      style="padding: 14px 24px"
    >
      <a href="#" aria-label="OYA — accueil" class="flex items-center">
        <img src="/assets/logo.png" alt="OYA" class="block" style="height: 32px" />
      </a>

      <nav class="oya-nav-links hidden md:flex items-center gap-7">
        <a
          v-for="l in links"
          :key="l.href"
          :href="l.href"
          class="font-sans text-[14px] font-medium text-night no-underline hover:text-secondary transition-colors"
        >
          {{ l.label }}
        </a>
      </nav>

      <div class="oya-nav-cta hidden md:flex items-center gap-3">
        <HandButton variant="primary" size="sm" @click="$emit('cta')">
          Commencer le diagnostic
          <template #icon-right>
            <ArrowRight :size="14" color="#fff" />
          </template>
        </HandButton>
      </div>

      <button
        class="oya-nav-burger md:hidden bg-transparent border-none cursor-pointer p-2"
        aria-label="Menu"
        @click="open = !open"
      >
        <svg width="22" height="16" viewBox="0 0 22 16" fill="none">
          <path
            d="M1 1 L21 1 M1 8 L21 8 M1 15 L21 15"
            stroke="var(--oya-night)"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>

    <div
      v-if="open"
      class="md:hidden border-t border-line flex flex-col gap-3"
      style="padding: 12px 24px 18px"
    >
      <a
        v-for="l in links"
        :key="l.href"
        :href="l.href"
        class="font-sans text-[15px] text-night no-underline py-2"
        @click="open = false"
      >
        {{ l.label }}
      </a>
      <HandButton
        full
        variant="primary"
        @click="
          () => {
            open = false
            $emit('cta')
          }
        "
      >
        Commencer le diagnostic
        <template #icon-right>
          <ArrowRight :size="14" color="#fff" />
        </template>
      </HandButton>
    </div>
  </header>
</template>
