<script setup lang="ts">
/**
 * Footer E1 — logo + nav légale + 2 badges (Entreprise à mission / ESUS).
 * Référence : `oya-prototype/project/landing.jsx` `<SiteFooter>`.
 */
const legalLinks = [
  'Politique de confidentialité',
  'Mentions légales',
  'Contact',
  'Les Cols Verts',
] as const
</script>

<template>
  <footer class="bg-white border-t border-line" style="padding: 40px 24px 36px">
    <div
      class="oya-footer max-w-[1200px] mx-auto flex flex-wrap items-center justify-between"
      style="gap: 32px"
    >
      <img src="/assets/logo.png" alt="OYA" class="block" style="height: 28px" />

      <nav
        class="flex flex-wrap font-sans"
        style="gap: 12px 24px; font-size: 13px"
      >
        <a
          v-for="(t, i) in legalLinks"
          :key="i"
          href="#"
          class="text-muted no-underline"
        >
          {{ t }}
        </a>
      </nav>

      <div class="flex flex-wrap" style="gap: 8px">
        <span
          class="font-sans font-semibold uppercase"
          style="
            font-size: 11px;
            letter-spacing: 0.06em;
            padding: 6px 12px;
            border-radius: var(--radius-pill);
            background: var(--oya-bg-soft);
            color: var(--oya-green);
            border: 1px solid var(--oya-line);
          "
        >
          Entreprise à mission
        </span>
        <span
          class="font-sans font-semibold uppercase"
          style="
            font-size: 11px;
            letter-spacing: 0.06em;
            padding: 6px 12px;
            border-radius: var(--radius-pill);
            background: var(--oya-bg-soft);
            color: var(--oya-coral);
            border: 1px solid var(--oya-line);
          "
        >
          ESUS
        </span>
      </div>
    </div>

    <div
      class="max-w-[1200px] mx-auto font-sans text-muted"
      style="
        margin: 20px auto 0;
        padding: 16px 0 0;
        border-top: 1px solid var(--oya-line);
        font-size: 12px;
      "
    >
      © 2026 OYA · Conçu avec Les Cols Verts
    </div>
  </footer>
</template>

<style scoped>
@media (max-width: 720px) {
  .oya-footer {
    flex-direction: column;
    align-items: flex-start !important;
    gap: 20px !important;
  }
}
</style>
