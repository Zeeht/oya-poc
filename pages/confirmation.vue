<script setup lang="ts">
/**
 * Page de confirmation opt-in — cible du lien reçu par email.
 *
 * Le lien de l'email pointe ICI (et non plus sur le webhook n8n) :
 *   1. on lit le `token` dans l'URL,
 *   2. on appelle `/api/confirm` (qui relaie vers W4 et renvoie un statut),
 *   3. on redirige côté front selon le statut.
 *
 * Avantage : aucune dépendance au mécanisme de redirection de n8n.
 */
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { confirmResponseSchema } from '~/services/schemas'

const route = useRoute()
const router = useRouter()

const failed = ref(false)

const run = async () => {
  failed.value = false
  const token = (route.query.token as string | undefined) ?? ''
  if (!token) {
    router.replace('/lien-invalide')
    return
  }

  try {
    const res = await fetch(`/api/confirm?token=${encodeURIComponent(token)}`, {
      headers: { Accept: 'application/json' },
    })
    const json: unknown = await res.json()
    const parsed = confirmResponseSchema.safeParse(json)
    if (!res.ok || !parsed.success) {
      failed.value = true
      return
    }
    if (parsed.data.status === 'confirmed') {
      router.replace(`/resultats?token=${encodeURIComponent(token)}`)
    } else if (parsed.data.status === 'expired') {
      router.replace('/lien-expire')
    } else {
      router.replace('/lien-invalide')
    }
  } catch {
    failed.value = true
  }
}

onMounted(run)
</script>

<template>
  <div
    class="min-h-screen flex flex-col items-center justify-center text-center"
    style="background: var(--oya-bg-cream); padding: 64px 24px"
    data-oya-page="confirmation"
  >
    <img src="/assets/logo.png" alt="OYA" class="block" style="height: 44px" />

    <template v-if="!failed">
      <div class="inline-flex" style="margin: 28px 0 18px">
        <SproutLoader :size="40" />
      </div>
      <p class="font-display font-medium uppercase text-night" style="font-size: 18px; letter-spacing: 0.01em">
        Confirmation en cours…
      </p>
      <p class="text-muted" style="margin-top: 8px; font-size: 14px">
        Un instant, on prépare vos résultats.
      </p>
    </template>

    <template v-else>
      <Eyebrow color="var(--oya-coral)" class="mt-7">Oups</Eyebrow>
      <p class="text-ink" style="margin-top: 14px; font-size: 16px; max-width: 460px; line-height: 1.6">
        La confirmation n'a pas abouti. Vérifiez votre connexion et réessayez.
      </p>
      <div style="margin-top: 24px">
        <HandButton variant="primary" @click="run">Réessayer</HandButton>
      </div>
    </template>
  </div>
</template>
