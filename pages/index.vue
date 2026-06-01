<script setup lang="ts">
/**
 * Page E1 — Landing OYA. Composition pure des 8 sections.
 * Le CTA redirige vers la page consentement.
 */
import { useRouter } from 'vue-router'
import SiteNav from '~/components/landing/SiteNav.vue'
import Hero from '~/components/landing/Hero.vue'
import StatsBar from '~/components/landing/StatsBar.vue'
import HowItWorks from '~/components/landing/HowItWorks.vue'
import ForWho from '~/components/landing/ForWho.vue'
import SocialProof from '~/components/landing/SocialProof.vue'
import FinalCTA from '~/components/landing/FinalCTA.vue'
import SiteFooter from '~/components/landing/SiteFooter.vue'

const router = useRouter()
const onCTA = () => router.push('/consentement')
</script>

<template>
  <div class="bg-white" data-oya-page="landing">
    <SiteNav @cta="onCTA" />
    <main>
      <Hero @cta="onCTA" />
      <StatsBar />
      <HowItWorks />
      <ForWho />
      <SocialProof />
      <FinalCTA @cta="onCTA" />
    </main>
    <SiteFooter />
  </div>
</template>
