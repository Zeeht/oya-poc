<script setup lang="ts">
/**
 * V2.3 — Page publique de partage des résultats (read-only).
 *
 * Variante allégée de `/resultats`, alimentée par `/api/share` (payload
 * EXPURGÉ : pas de narration ni de plan d'action — données perso).
 * Différences voulues avec `/resultats` :
 *   - aucune capture email, aucun NPS, aucun export PDF ;
 *   - ne touche JAMAIS au localStorage du visiteur (pas de purge) ;
 *   - CTA viral « Et vous ? » → boucle d'acquisition vers le diagnostic.
 *
 * Sécurité (POC) : token UUID v4 non guessable. `noindex` (lien privé).
 */
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import MetiersGrid from '~/components/results/MetiersGrid.vue'
import ResultsFooter from '~/components/results/ResultsFooter.vue'
import type { ResultsPayload } from '~/types'

const route = useRoute()
const token = String(route.params.token ?? '')

// OpenGraph : valeurs de marque statiques (les crawlers ne voient pas le
// payload chargé côté client) + noindex (lien privé non guessable).
useSeoMeta({
  title: 'Diagnostic OYA — 3 métiers de la transition alimentaire',
  ogTitle: 'Mes 3 métiers de la transition alimentaire',
  ogDescription:
    "Découvrez les 3 métiers recommandés par OYA, le diagnostic d'orientation vers les métiers de la transition alimentaire.",
  ogImage: '/assets/logo.png',
  ogType: 'website',
})
useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const status = ref<'loading' | 'ok' | 'error'>('loading')
const payload = ref<ResultsPayload | null>(null)

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

onMounted(async () => {
  if (!UUID_RE.test(token)) {
    status.value = 'error'
    return
  }
  try {
    payload.value = await $fetch<ResultsPayload>('/api/share', { query: { token } })
    status.value = 'ok'
  } catch {
    status.value = 'error'
  }
})
</script>

<template>
  <div class="bg-white min-h-screen" data-oya-page="share">
    <!-- Nav minimale : logo + CTA diagnostic -->
    <header class="sticky top-0 z-50 bg-white border-b border-line">
      <div
        class="max-w-[1200px] mx-auto flex items-center justify-between"
        style="padding: 14px 24px"
      >
        <NuxtLink to="/" aria-label="OYA — accueil" class="flex">
          <img src="/assets/logo.png" alt="OYA" class="block" style="height: 32px" />
        </NuxtLink>
        <NuxtLink to="/" style="text-decoration: none">
          <HandButton variant="primary" size="sm">
            Faire mon diagnostic
            <template #icon-right>
              <ArrowRight :size="14" color="#fff" />
            </template>
          </HandButton>
        </NuxtLink>
      </div>
    </header>

    <!-- Chargement -->
    <div v-if="status === 'loading'" class="grid place-items-center" style="min-height: 60vh">
      <div class="text-center">
        <SproutLoader :size="72" />
        <p class="text-muted" style="margin-top: 14px; font-size: 14px">
          Chargement du diagnostic…
        </p>
      </div>
    </div>

    <!-- Lien invalide / expiré -->
    <div v-else-if="status === 'error'" class="grid place-items-center" style="min-height: 60vh; padding: 24px">
      <div class="text-center max-w-[480px]">
        <h1
          class="font-display font-medium uppercase text-night"
          style="font-size: 26px; line-height: 1.2; margin: 0 0 12px; text-wrap: balance"
        >
          Ce lien de partage n'est plus disponible
        </h1>
        <p class="text-muted" style="font-size: 15px; line-height: 1.6; margin: 0 0 22px">
          Le lien est peut-être incomplet, ou le diagnostic n'existe plus.
          Vous pouvez faire le vôtre en quelques minutes.
        </p>
        <NuxtLink to="/" style="text-decoration: none">
          <HandButton variant="primary">
            Faire mon diagnostic
            <template #icon-right>
              <ArrowRight :size="14" color="#fff" />
            </template>
          </HandButton>
        </NuxtLink>
      </div>
    </div>

    <!-- Résultats partagés -->
    <template v-else-if="payload">
      <section class="bg-night text-white relative overflow-hidden" style="padding: 56px 24px 64px">
        <div
          aria-hidden="true"
          class="absolute"
          style="top: 24px; right: 32px; opacity: 0.35; transform: rotate(18deg)"
        >
          <LeafAccent :size="44" />
        </div>
        <div class="max-w-[880px] mx-auto relative">
          <span
            class="font-sans font-semibold uppercase inline-flex items-center"
            style="font-size: 12px; letter-spacing: 0.12em; color: var(--oya-lime); gap: 8px"
          >
            <span style="width: 6px; height: 6px; border-radius: 50%; background: var(--oya-lime)" />
            Un diagnostic OYA partagé
          </span>
          <h1
            class="font-display font-medium uppercase"
            style="
              font-size: clamp(30px, 4.6vw, 46px);
              line-height: 1.12;
              letter-spacing: 0.005em;
              color: #fff;
              margin: 14px 0 0;
              max-width: 720px;
              text-wrap: balance;
            "
          >
            Les 3 métiers qui correspondent à
            <CircledWord color="var(--oya-orange)">ce profil</CircledWord>
          </h1>
          <div v-if="payload.filters.length" class="flex flex-wrap" style="margin-top: 24px; gap: 8px">
            <span
              v-for="(f, i) in payload.filters"
              :key="i"
              class="font-sans font-medium inline-flex items-center"
              style="
                background: rgba(255, 255, 255, 0.13);
                border: 1px solid rgba(255, 255, 255, 0.18);
                color: #fff;
                padding: 7px 12px;
                border-radius: var(--radius-pill);
                font-size: 12.5px;
                gap: 8px;
              "
            >
              {{ f }}
            </span>
          </div>
        </div>
      </section>

      <MetiersGrid :metiers="payload.metiers" />

      <!-- CTA viral -->
      <section style="background: var(--oya-lime); color: var(--oya-night); padding: 44px 24px">
        <div class="max-w-[680px] mx-auto text-center">
          <p
            class="font-display font-medium uppercase"
            style="
              font-size: clamp(20px, 2.4vw, 26px);
              line-height: 1.3;
              letter-spacing: 0.01em;
              margin: 0;
              color: var(--oya-night);
              text-wrap: balance;
            "
          >
            Et vous ? Découvrez les métiers qui
            <CircledWord color="var(--oya-coral)">vous</CircledWord> correspondent.
          </p>
          <p style="margin-top: 12px; font-size: 15px; color: rgba(42, 58, 71, 0.78); line-height: 1.6">
            13 questions, 5 minutes, gratuit — et un plan d'action pour vos 90 prochains jours.
          </p>
          <div class="inline-flex" style="margin-top: 20px">
            <NuxtLink to="/" style="text-decoration: none">
              <HandButton variant="dark">
                Faire mon diagnostic
                <template #icon-right>
                  <ArrowRight :size="14" color="#fff" />
                </template>
              </HandButton>
            </NuxtLink>
          </div>
        </div>
      </section>

      <ResultsFooter :generated-at="payload.generatedAt" />
    </template>
  </div>
</template>
