<script setup lang="ts">
/**
 * Affiché quand n8n WF4 trouve que le token n'existe pas (User non trouvé).
 */
import StatusPage from '~/components/common/StatusPage.vue'
</script>

<template>
  <StatusPage
    eyebrow-color="var(--oya-coral)"
    eyebrow-label="Lien invalide"
    title="Ce lien n'est pas reconnu"
    body="Le lien que vous avez utilisé n'est plus valide ou a déjà été utilisé. Si vous avez plusieurs onglets ou anciens emails, le plus récent fait foi."
  >
    <template #actions>
      <NuxtLink to="/">
        <HandButton variant="primary">
          Refaire le diagnostic
          <template #icon-right>
            <ArrowRight :size="14" color="#fff" />
          </template>
        </HandButton>
      </NuxtLink>
      <a
        href="mailto:ch.hathat@gmail.com"
        class="font-sans font-medium self-center no-underline"
        style="
          font-size: 14px;
          color: var(--oya-green);
          text-decoration: underline;
          text-underline-offset: 4px;
        "
      >
        Contacter le support
      </a>
    </template>
  </StatusPage>
</template>
