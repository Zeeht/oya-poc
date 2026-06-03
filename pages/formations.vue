<script setup lang="ts">
/**
 * Page Formations — catalogue OYA, alimenté par `/api/formations`
 * (table Airtable côté serveur, repli statique en local).
 */
import { useRouter } from 'vue-router'
import type { Formation } from '~/services/formations'

const router = useRouter()
const { data } = await useAsyncData('oya-formations', () =>
  $fetch<{ formations: Formation[] }>('/api/formations'),
)
const formations = computed<Formation[]>(() => data.value?.formations ?? [])

// V0.5 — lead actif « formations » : la personne demande à recevoir les infos.
const selected = ref<Formation | null>(null)
</script>

<template>
  <div class="bg-white min-h-screen" data-oya-page="formations">
    <!-- Header -->
    <header style="background: var(--oya-night); color: #fff; padding: 28px 24px">
      <div class="max-w-[960px] mx-auto flex items-center justify-between" style="gap: 16px">
        <button
          type="button"
          class="font-sans font-medium"
          style="background: none; border: none; color: #fff; cursor: pointer; font-size: 14px; opacity: 0.85"
          @click="router.back()"
        >
          ← Retour
        </button>
        <img src="/assets/logo.png" alt="OYA" style="height: 30px" />
      </div>
    </header>

    <!-- Intro -->
    <section style="background: var(--oya-bg-cream); padding: 48px 24px 36px">
      <div class="max-w-[760px] mx-auto text-center">
        <Eyebrow color="var(--oya-green)">Formations OYA</Eyebrow>
        <h1
          class="font-display font-medium uppercase text-night"
          style="font-size: clamp(26px, 4vw, 40px); line-height: 1.15; margin: 12px 0 0; text-wrap: balance"
        >
          Des parcours pour passer à l'action
        </h1>
        <p class="text-ink" style="margin-top: 14px; font-size: 16px; line-height: 1.6; max-width: 560px; margin-left: auto; margin-right: auto">
          Des formations courtes et certifiantes pour rejoindre les métiers de la transition
          alimentaire, à votre rythme et selon votre niveau.
        </p>
      </div>
    </section>

    <!-- Grille -->
    <section style="padding: 8px 24px 64px">
      <div
        class="max-w-[960px] mx-auto"
        style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px"
      >
        <article
          v-for="f in formations"
          :key="f.id"
          style="background: #fff; border: 1.5px solid var(--oya-line); border-radius: 14px; padding: 22px; display: flex; flex-direction: column"
        >
          <div class="flex flex-wrap" style="gap: 6px; margin-bottom: 12px">
            <span
              v-for="tag in [f.organisme, f.format, f.duree].filter(Boolean)"
              :key="tag"
              class="font-sans font-medium"
              style="font-size: 11px; padding: 4px 9px; border-radius: 999px; background: var(--oya-green-pale); color: var(--oya-green)"
            >
              {{ tag }}
            </span>
          </div>

          <h2
            class="font-display font-medium uppercase text-night"
            style="font-size: 16px; line-height: 1.25; margin: 0 0 10px; text-wrap: balance"
          >
            {{ f.nom }}
          </h2>

          <p class="text-ink" style="font-size: 13.5px; line-height: 1.6; margin: 0; flex: 1; text-wrap: pretty">
            {{ f.description }}
          </p>

          <div class="flex flex-wrap items-center" style="margin-top: 16px; gap: 10px">
            <a :href="f.lien" target="_blank" rel="noopener" style="text-decoration: none">
              <HandButton variant="secondary" size="sm">
                En savoir plus
                <template #icon-right>
                  <ArrowRight :size="13" color="var(--oya-green)" />
                </template>
              </HandButton>
            </a>
            <HandButton variant="primary" size="sm" @click="selected = f">
              Je suis intéressé·e
            </HandButton>
          </div>
        </article>
      </div>

      <FormationInterestModal
        v-if="selected"
        :formation-nom="selected.nom"
        @close="selected = null"
      />

      <p class="text-muted" style="max-width: 960px; margin: 28px auto 0; font-size: 12px; font-style: italic; text-align: center">
        Catalogue illustratif (POC) — les formations définitives seront publiées prochainement.
      </p>
    </section>
  </div>
</template>
