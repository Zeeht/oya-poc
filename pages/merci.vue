<script setup lang="ts">
/**
 * Atterrissage post opt-in (n8n WF4 redirige ici après validation du token).
 * L'email contenant les résultats est envoyé en parallèle par WF4.
 */
import StatusPage from '~/components/common/StatusPage.vue'
</script>

<template>
  <StatusPage
    eyebrow-color="var(--oya-lime)"
    eyebrow-label="Confirmation reçue"
    title="Merci ! Vos résultats sont en route"
    body="Vous allez recevoir un email avec vos 3 métiers personnalisés et le lien vers vos résultats complets. Si rien n'arrive d'ici quelques minutes, vérifiez vos spams."
  >
    <template #title>
      Merci ! Vos résultats sont
      <CircledWord color="var(--oya-orange)">en route</CircledWord>
    </template>
    <template #actions>
      <NuxtLink to="/">
        <HandButton variant="primary">
          Revenir à l'accueil
          <template #icon-right>
            <ArrowRight :size="14" color="#fff" />
          </template>
        </HandButton>
      </NuxtLink>
    </template>
  </StatusPage>
</template>
