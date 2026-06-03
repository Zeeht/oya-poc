<script setup lang="ts">
/**
 * Bandeau lime « Ces résultats sont une base de réflexion » + CTA conseiller.
 * Référence : `oya-prototype/project/results.jsx` `<AdvisorBand>`.
 */
import { ref } from 'vue'
import LeadCaptureModal from './LeadCaptureModal.vue'

// V0.5 — le CTA ouvre une capture email (lead conseiller).
const showModal = ref(false)
</script>

<template>
  <section style="background: var(--oya-lime); color: var(--oya-night); padding: 48px 24px">
    <div class="max-w-[760px] mx-auto text-center">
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
        Ces résultats sont une base de réflexion, pas une injonction. Le vrai diagnostic, c'est la
        <CircledWord color="var(--oya-coral)">conversation</CircledWord> qui suit.
      </p>
      <p
        style="
          margin-top: 16px;
          font-size: 15px;
          color: rgba(42, 58, 71, 0.78);
          line-height: 1.6;
        "
      >
        Nos conseillers Les Cols Verts peuvent affiner ces pistes avec vous.
      </p>
      <div class="inline-flex" style="margin-top: 22px">
        <HandButton variant="dark" size="md" @click="showModal = true">
          Parler à un conseiller
          <template #icon-right>
            <ArrowRight :size="14" color="#fff" />
          </template>
        </HandButton>
      </div>
    </div>

    <LeadCaptureModal
      v-if="showModal"
      kind="advisor"
      title="Parler à un conseiller"
      description="Laissez votre email : un conseiller vous recontacte pour affiner vos pistes d'orientation."
      @close="showModal = false"
    />
  </section>
</template>
