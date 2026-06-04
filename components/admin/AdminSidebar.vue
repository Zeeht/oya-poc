<script setup lang="ts">
/**
 * `<AdminSidebar>` — navigation latérale du dashboard admin (V4 polish).
 * Fond night (charte navbar), logo blanc, ancres vers les sections,
 * indicateur live + horodatage, actions (imprimer, support).
 * Sur mobile (<900px) : devient une barre horizontale compacte en haut.
 */
defineProps<{
  /** Heure du dernier rafraîchissement (déjà formatée). */
  updatedAt: string
  /** true si les données viennent du mock (badge d'avertissement). */
  isMock: boolean
}>()

const emit = defineEmits<{ print: [] }>()

const LINKS = [
  { href: '#apercu', label: 'Vue d’ensemble' },
  { href: '#funnel', label: 'Funnel' },
  { href: '#metiers', label: 'Top métiers' },
  { href: '#leads', label: 'Leads' },
] as const
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-top">
      <NuxtLink to="/" class="sidebar-logo" aria-label="Retour au site OYA">
        <img src="/assets/logo-white.png" alt="OYA" />
      </NuxtLink>
      <p class="sidebar-title">Dashboard</p>

      <p class="sidebar-live">
        <span class="sidebar-live-dot" aria-hidden="true" />
        <span>Actualisé à {{ updatedAt }}</span>
      </p>
      <p v-if="isMock" class="sidebar-mock">données mock</p>

      <nav class="sidebar-nav" aria-label="Sections du dashboard">
        <a v-for="link in LINKS" :key="link.href" :href="link.href" class="sidebar-link">
          {{ link.label }}
        </a>
      </nav>
    </div>

    <div class="sidebar-bottom">
      <button type="button" class="sidebar-action" @click="emit('print')">
        Imprimer l’état
      </button>
      <a
        class="sidebar-support"
        href="mailto:ch.hathat@gmail.com?subject=OYA%20—%20support%20admin"
      >
        Un problème ? Écrire à Chahra
      </a>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  background: var(--oya-night);
  color: var(--oya-white);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: var(--sp-5) var(--sp-4);
  gap: var(--sp-5);
}
.sidebar-logo img {
  height: 30px;
  display: block;
}
.sidebar-title {
  font-family: var(--font-display);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: var(--ls-display);
  font-size: var(--fs-small);
  color: var(--oya-orange);
  margin: var(--sp-3) 0 var(--sp-2);
}
.sidebar-live {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--fs-micro);
  color: rgba(255, 255, 255, 0.72);
  margin: 0 0 var(--sp-2);
}
.sidebar-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--oya-lime);
  flex: none;
  animation: oyaPulse 2.4s ease-in-out infinite;
}
.sidebar-mock {
  display: inline-block;
  padding: 1px 8px;
  border-radius: var(--radius-pill);
  background: var(--oya-orange);
  color: var(--oya-night);
  font-size: var(--fs-micro);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: var(--ls-badge);
  margin: 0 0 var(--sp-2);
}
.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: var(--sp-3);
}
.sidebar-link {
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  font-size: var(--fs-small);
  font-weight: 500;
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--radius-md);
  border-left: 2px solid transparent;
}
.sidebar-link:hover {
  color: var(--oya-white);
  background: rgba(255, 255, 255, 0.07);
  border-left-color: var(--oya-orange);
}
.sidebar-bottom {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
}
.sidebar-action {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: var(--fs-small);
  color: var(--oya-night);
  background: var(--oya-orange);
  border: none;
  border-radius: var(--radius-md);
  min-height: var(--btn-min-h-sm);
  padding: 0 var(--sp-4);
  cursor: pointer;
}
.sidebar-action:hover {
  background: var(--oya-orange-hover);
}
.sidebar-support {
  font-size: var(--fs-micro);
  color: rgba(255, 255, 255, 0.66);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.sidebar-support:hover {
  color: var(--oya-white);
}

/* Mobile : barre horizontale compacte */
@media (max-width: 900px) {
  .sidebar {
    flex-direction: row;
    align-items: center;
    padding: var(--sp-3) var(--sp-4);
  }
  .sidebar-top {
    display: flex;
    align-items: center;
    gap: var(--sp-4);
    flex-wrap: wrap;
  }
  .sidebar-title,
  .sidebar-live,
  .sidebar-mock {
    margin: 0;
  }
  .sidebar-nav {
    flex-direction: row;
    margin: 0;
  }
  .sidebar-link {
    border-left: none;
    padding: var(--sp-1) var(--sp-2);
  }
  .sidebar-bottom {
    flex-direction: row;
    align-items: center;
  }
  .sidebar-support {
    display: none;
  }
}
</style>
