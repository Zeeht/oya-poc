<script setup lang="ts">
/**
 * Affiché quand n8n WF4 reçoit un token > 24h (TTL opt-in dépassé).
 */
import StatusPage from '~/components/common/StatusPage.vue'
</script>

<template>
  <StatusPage
    eyebrow-color="var(--oya-orange)"
    eyebrow-label="Lien expiré"
    title="Ce lien a expiré"
    body="Pour des raisons de sécurité, les liens de confirmation sont valables 24 h. Vous pouvez relancer un diagnostic, ce ne sera pas long."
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
    </template>
  </StatusPage>
</template>
