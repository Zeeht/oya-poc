<script setup lang="ts">
/**
 * Widget NPS — satisfaction globale de l'expérience OYA (0..10) + commentaire
 * optionnel. #4 V1.
 *
 * - Apparaît en fondu en FIN DE LECTURE : au scroll passé 60 % de la page OU
 *   après 8 s (le premier des deux), pour ne pas solliciter avant lecture.
 * - Rattaché au `token` de session → enregistré via /api/nps (n8n W10), donc
 *   purgeable RGPD. Sans token (démo/mock), le widget ne s'affiche pas.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { submitNps } from '~/services/n8n'

const props = defineProps<{ token: string }>()

const SCORES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const visible = ref(false)
const score = ref<number | null>(null)
const comment = ref('')
const sending = ref(false)
const submitted = ref(false)
const error = ref('')

let revealTimer: ReturnType<typeof setTimeout> | null = null

const cleanup = () => {
  if (revealTimer) clearTimeout(revealTimer)
  revealTimer = null
  if (typeof window !== 'undefined') window.removeEventListener('scroll', onScroll)
}

const reveal = () => {
  if (visible.value) return
  visible.value = true
  cleanup()
}

const onScroll = () => {
  const scrolled = window.scrollY + window.innerHeight
  if (scrolled > document.body.scrollHeight * 0.6) reveal()
}

onMounted(() => {
  if (!props.token) return
  window.addEventListener('scroll', onScroll, { passive: true })
  revealTimer = setTimeout(reveal, 8000)
})
onBeforeUnmount(cleanup)

const pick = (n: number) => {
  score.value = n
  error.value = ''
}

const onSubmit = async () => {
  if (score.value === null) {
    error.value = 'Choisissez une note de 0 à 10.'
    return
  }
  error.value = ''
  sending.value = true
  const res = await submitNps({
    token: props.token,
    score: score.value,
    comment: comment.value.trim() || undefined,
  })
  sending.value = false
  if (res.ok) {
    submitted.value = true
  } else {
    error.value =
      res.status === 0
        ? 'Connexion impossible. Réessayez dans un instant.'
        : "L'envoi a échoué. Réessayez."
  }
}
</script>

<template>
  <section
    v-if="token"
    class="oya-nps"
    style="
      max-width: 720px;
      margin: 0 auto;
      padding: 48px 24px 8px;
    "
    data-oya-section="nps"
  >
    <div
      v-if="visible"
      class="oya-nps-card"
      style="
        background: var(--oya-bg-cream, #fffcf6);
        border: 1px solid var(--oya-line, #e7e2d8);
        border-radius: 18px;
        padding: 32px 28px;
        text-align: center;
        animation: oyaFadeUp 540ms var(--ease-out) both;
      "
    >
      <template v-if="!submitted">
        <Eyebrow color="var(--oya-green)">Votre avis</Eyebrow>
        <h2
          class="font-display font-medium uppercase text-night"
          style="
            font-size: clamp(20px, 2.6vw, 26px);
            line-height: 1.2;
            letter-spacing: 0.01em;
            margin: 10px 0 6px;
            text-wrap: pretty;
          "
        >
          Êtes-vous satisfait·e de votre expérience OYA ?
        </h2>
        <p class="text-muted" style="font-size: 14px; margin: 0 0 22px">
          De 0 (pas du tout) à 10 (totalement).
        </p>

        <div class="oya-nps-scale" role="radiogroup" aria-label="Note de 0 à 10">
          <button
            v-for="n in SCORES"
            :key="n"
            type="button"
            class="oya-nps-dot"
            :class="{ 'is-active': score === n }"
            role="radio"
            :aria-checked="score === n"
            :aria-label="`Note ${n}`"
            @click="pick(n)"
          >
            {{ n }}
          </button>
        </div>

        <div
          v-if="score !== null"
          style="margin-top: 22px; animation: oyaFadeUp 420ms var(--ease-out) both"
        >
          <label
            for="oya-nps-comment"
            class="text-muted"
            style="display: block; font-size: 13px; margin-bottom: 6px; text-align: left"
          >
            Un mot pour préciser ? (facultatif)
          </label>
          <textarea
            id="oya-nps-comment"
            v-model="comment"
            rows="3"
            maxlength="2000"
            placeholder="Ce qui vous a plu, ce qu'on pourrait améliorer…"
            style="
              width: 100%;
              padding: 11px 13px;
              border: 1px solid var(--oya-line, #e7e2d8);
              border-radius: 10px;
              font-size: 15px;
              background: #fff;
              resize: vertical;
              font-family: inherit;
            "
          />

          <p
            v-if="error"
            class="text-coral"
            style="font-size: 13px; margin: 12px 0 0; color: var(--oya-coral, #e2613e)"
          >
            {{ error }}
          </p>

          <div style="margin-top: 18px">
            <HandButton variant="primary" :disabled="sending" @click="onSubmit">
              {{ sending ? 'Envoi…' : 'Envoyer mon avis' }}
            </HandButton>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="inline-flex" style="margin-bottom: 12px">
          <SeedAccent :size="16" color="var(--oya-green)" />
        </div>
        <h2
          class="font-display font-medium uppercase text-night"
          style="font-size: clamp(20px, 2.6vw, 26px); line-height: 1.2; margin: 0"
        >
          Merci pour votre retour
        </h2>
        <p class="text-muted" style="font-size: 14px; margin: 8px 0 0">
          Il nous aide à améliorer OYA.
        </p>
      </template>
    </div>
  </section>
</template>

<style scoped>
.oya-nps-scale {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.oya-nps-dot {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: 1px solid var(--oya-line, #e7e2d8);
  background: #fff;
  color: var(--oya-night, #2a3a47);
  font-family: var(--font-display, inherit);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition:
    transform 140ms var(--ease-out),
    background 140ms var(--ease-out),
    border-color 140ms var(--ease-out),
    color 140ms var(--ease-out);
}
.oya-nps-dot:hover {
  border-color: var(--oya-orange, #f6a20e);
  transform: translateY(-2px);
}
.oya-nps-dot.is-active {
  background: var(--oya-orange, #f6a20e);
  border-color: var(--oya-orange, #f6a20e);
  color: #fff;
  box-shadow: 0 4px 12px rgba(246, 162, 14, 0.35);
}
@media (max-width: 520px) {
  .oya-nps-dot {
    width: 38px;
    height: 38px;
    font-size: 14px;
  }
}
</style>
