<script setup lang="ts">
/**
 * Page post-submit — « Vérifiez votre boîte mail ».
 *
 * Affichée après une soumission réussie (W1). Le diagnostic a été calculé et
 * stocké côté n8n ; un email de confirmation (double opt-in) vient d'être
 * envoyé. L'utilisateur doit cliquer le lien pour confirmer (→ W4), ce qui
 * déclenche l'envoi de l'email contenant ses résultats.
 *
 * ⚠️ C'est ICI qu'aboutit le vrai parcours — pas sur /resultats : les
 * résultats in-app ne sont accessibles que via le lien tokenisé reçu par email.
 */
import StatusPage from '~/components/common/StatusPage.vue'
</script>

<template>
  <StatusPage
    eyebrow-color="var(--oya-orange)"
    eyebrow-label="Presque terminé"
    title="Vérifiez votre boîte mail"
    body="Nous venons de vous envoyer un email de confirmation. Cliquez sur le lien à l'intérieur pour valider votre adresse et recevoir vos 3 métiers personnalisés. Si rien n'arrive d'ici quelques minutes, pensez à vérifier vos spams."
  >
    <template #title>
      Vérifiez votre
      <CircledWord color="var(--oya-orange)">boîte mail</CircledWord>
    </template>
    <template #actions>
      <NuxtLink to="/">
        <HandButton variant="ghost">
          Revenir à l'accueil
        </HandButton>
      </NuxtLink>
    </template>
  </StatusPage>
</template>
