<script setup lang="ts">
/**
 * Footer E5 — logo + lien Cols Verts + nav légale + horodatage de génération.
 * Référence : `oya-prototype/project/results.jsx` `<Footer>`.
 */
import { computed } from 'vue'

const props = defineProps<{
  /** Date ISO ou Date — fallback `new Date()` si valeur absente */
  generatedAt: string | Date
}>()

const fmt = computed(() => {
  const d = props.generatedAt instanceof Date ? props.generatedAt : new Date(props.generatedAt)
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
})
</script>

<template>
  <footer class="bg-white border-t border-line" style="padding: 44px 24px 36px">
    <div
      class="max-w-[1100px] mx-auto flex flex-wrap items-center justify-between"
      style="gap: 24px"
    >
      <div class="flex items-center" style="gap: 14px">
        <img src="/assets/logo.png" alt="OYA" style="height: 28px" />
        <span class="font-sans text-muted" style="font-size: 12.5px">
          par
          <a
            href="#"
            style="
              color: var(--oya-green);
              text-decoration: underline;
              text-underline-offset: 3px;
            "
          >Les Cols Verts</a>
        </span>
      </div>
      <nav
        class="flex flex-wrap font-sans text-muted"
        style="gap: 18px; font-size: 13px"
      >
        <a href="#" style="color: var(--oya-text-muted); text-decoration: none">Mentions légales</a>
        <a href="#" style="color: var(--oya-text-muted); text-decoration: none">Confidentialité</a>
        <a
          href="mailto:contact@oya.fr"
          style="color: var(--oya-text-muted); text-decoration: none"
        >Contact</a>
      </nav>
    </div>
    <div
      class="max-w-[1100px] mx-auto font-sans text-muted"
      style="
        margin: 20px auto 0;
        font-size: 11.5px;
        font-style: italic;
      "
    >
      Résultats générés le {{ fmt }} — valables 48 h sur cette URL.
    </div>
  </footer>
</template>
