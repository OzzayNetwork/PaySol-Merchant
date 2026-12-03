<template>
  <div class="ps-empty-guide position-relative" :class="{ 'shadow': elevated }">
    <!-- Optional modal close button -->
    <button
      v-if="dismissible"
      type="button"
      class="ps-empty-guide__close"
      data-bs-dismiss="modal"
      aria-label="Close"
      @click="$emit('dismiss')"
    >
      <i class="bx bx-x" style="font-size: 20px; line-height: 1;"></i>
    </button>

    <div class="px-4 py-4 px-md-5 py-md-5">
      <!-- Centered Editorial Header -->
      <div class="text-center mx-auto mb-4" style="max-width: 560px;">
        <div v-if="showMascot" class="ps-empty-guide__mascot mb-2">
          <MascotIllustration :variant="mascotVariant" :max-height="120" alt="PaySol mascot" />
        </div>

        <div class="ps-empty-guide__eyebrow d-inline-flex align-items-center justify-content-center gap-1 mb-2">
          <Icon :icon="badgeIcon" class="text-warning fs-6" />
          <span>{{ badge }}</span>
        </div>

        <h3 class="ps-empty-guide__title mb-2">
          <span class="d-block text-dark">{{ title }}</span>
          <span v-if="titleMuted" class="d-block ps-empty-guide__title-muted">{{ titleMuted }}</span>
        </h3>

        <p v-if="description" class="ps-empty-guide__desc mb-0 mx-auto">
          {{ description }}
        </p>
      </div>

      <!-- 3 Tall White Editorial Cards -->
      <div v-if="benefits.length" class="row g-3 mb-4">
        <div
          v-for="(item, idx) in benefits"
          :key="`tip-benefit-${idx}`"
          class="col-12 col-md-4"
        >
          <div class="ps-empty-guide__card h-100 d-flex flex-column justify-content-between">
            <div class="fw-bold text-dark font-size-14">{{ item.title }}</div>

            <div class="ps-empty-guide__glyph my-4 text-center" aria-hidden="true">
              <Icon :icon="item.icon" />
            </div>

            <div class="text-muted font-size-12" style="line-height: 1.55;">
              {{ item.text }}
            </div>
          </div>
        </div>
      </div>

      <!-- Centered Action & Reassurance -->
      <div v-if="ctaLabel || dismissible" class="text-center">
        <div class="d-flex flex-wrap align-items-center justify-content-center gap-2">
          <button
            v-if="ctaLabel"
            type="button"
            class="btn btn-primary d-inline-flex align-items-center gap-2 px-4 py-2 fw-semibold"
            @click="$emit('action')"
          >
            <Icon :icon="ctaIcon" class="fs-5" />
            <span>{{ ctaLabel }}</span>
          </button>
          <button
            v-if="dismissible"
            type="button"
            class="btn btn-white py-2 px-3"
            data-bs-dismiss="modal"
            @click="$emit('dismiss')"
          >
            Got it
          </button>
        </div>

        <div v-if="ctaNote" class="text-muted font-size-12 mt-2 d-inline-flex align-items-center gap-1">
          <Icon icon="ri:time-line" class="font-size-14 flex-shrink-0" />
          <span>{{ ctaNote }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Icon } from "@iconify/vue";
import MascotIllustration from "@/components/MascotIllustration.vue";

defineProps({
  badge: { type: String, default: "PaySol Tip" },
  badgeIcon: { type: String, default: "ri:sparkling-2-fill" },
  title: { type: String, required: true },
  titleMuted: { type: String, default: "" },
  description: { type: String, default: "" },
  benefits: { type: Array, default: () => [] },
  ctaLabel: { type: String, default: "" },
  ctaIcon: { type: String, default: "ri:add-line" },
  ctaNote: { type: String, default: "" },
  showMascot: { type: Boolean, default: true },
  mascotVariant: { type: String, default: "tip" },
  dismissible: { type: Boolean, default: false },
  elevated: { type: Boolean, default: false },
});

defineEmits(["action", "dismiss"]);
</script>
