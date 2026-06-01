<script setup lang="ts">
/**
 * Navbar E2 — logo + ancres landing (sans CTA, on est déjà engagé sur le
 * parcours). Référence : `oya-prototype/project/consent.jsx` `<ConsentNav>`.
 */
const links = [
  { href: '/#how', label: 'Comment ça marche' },
  { href: '/#for-who', label: 'Pour qui' },
  { href: '/#cols-verts', label: 'Les Cols Verts' },
] as const
</script>

<template>
  <header class="sticky top-0 z-50 bg-white border-b border-line">
    <div
      class="max-w-[1200px] mx-auto flex items-center justify-between gap-6"
      style="padding: 14px 24px"
    >
      <NuxtLink to="/" aria-label="OYA — accueil" class="flex">
        <img src="/assets/logo.png" alt="OYA" class="block" style="height: 32px" />
      </NuxtLink>
      <nav class="oya-nav-links hidden md:flex" style="gap: 28px">
        <a
          v-for="l in links"
          :key="l.href"
          :href="l.href"
          class="font-sans text-[14px] font-medium text-night no-underline"
        >
          {{ l.label }}
        </a>
      </nav>
      <div style="width: 32px" />
    </div>
  </header>
</template>
