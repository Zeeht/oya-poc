<script setup lang="ts">
/**
 * Page de désinscription / droit à l'oubli — cible du lien « Se désinscrire »
 * des emails. Appelle `/api/purge` (relais vers n8n W5) puis affiche le résultat.
 * Aucun JSON brut exposé : c'est le front qui rend la page.
 */
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import StatusPage from '~/components/common/StatusPage.vue'

const route = useRoute()
const state = ref<'loading' | 'done' | 'error'>('loading')

const run = async () => {
  state.value = 'loading'
  const token = (route.query.token as string | undefined) ?? ''
  if (!token) {
    state.value = 'error'
    return
  }
  try {
    const res = await fetch(`/api/purge?token=${encodeURIComponent(token)}`, {
      headers: { Accept: 'application/json' },
    })
    const json = (await res.json()) as { status?: string }
    state.value = res.ok && json.status === 'purged' ? 'done' : 'error'
  } catch {
    state.value = 'error'
  }
}

onMounted(run)
</script>

<template>
  <div
    v-if="state === 'loading'"
    class="min-h-screen flex flex-col items-center justify-center text-center"
    style="background: var(--oya-bg-cream); padding: 64px 24px"
  >
    <img src="/assets/logo.png" alt="OYA" style="height: 44px" />
    <p class="font-display font-medium uppercase text-night" style="margin-top: 24px; font-size: 18px">
      Traitement de votre demande…
    </p>
  </div>

  <StatusPage
    v-else-if="state === 'done'"
    eyebrow-color="var(--oya-green)"
    eyebrow-label="C'est fait"
    title="Vous êtes désinscrit·e"
    body="Vos données personnelles ont été supprimées : votre email et vos réponses ont été anonymisés. Vous ne recevrez plus aucun message de notre part. Merci d'avoir essayé OYA."
  >
    <template #actions>
      <NuxtLink to="/"><HandButton variant="ghost">Revenir à l'accueil</HandButton></NuxtLink>
    </template>
  </StatusPage>

  <StatusPage
    v-else
    eyebrow-color="var(--oya-coral)"
    eyebrow-label="Oups"
    title="Lien invalide ou expiré"
    body="Nous n'avons pas pu traiter cette demande de désinscription. Le lien est peut-être incorrect ou vos données ont déjà été supprimées."
  >
    <template #actions>
      <NuxtLink to="/"><HandButton variant="ghost">Revenir à l'accueil</HandButton></NuxtLink>
    </template>
  </StatusPage>
</template>
