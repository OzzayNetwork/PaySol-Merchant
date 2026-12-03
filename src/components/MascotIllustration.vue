<template>
  <img
    v-if="src"
    :src="src"
    :alt="alt"
    class="ps-mascot-img"
    :style="imgStyle"
    loading="lazy"
    decoding="async"
  />
</template>

<script setup>
/**
 * MascotIllustration.vue — The single component for rendering PaySol's
 * brand mascot (AGENTS.md §0 rule 9, MASCOT.md).
 *
 * Never render on money, security, or counter-in-progress screens.
 */
import { computed } from "vue";
import mascot2dTip from "@/assets/images/mascot/paysol-mascot-2d-tip-editorial.png";
import mascot2dTipGreen from "@/assets/images/mascot/paysol-mascot-2d-tip.png";
import mascot3dPhone from "@/assets/images/mascot/paysol-mascot-3d-phone.png";
import mascot3dTip from "@/assets/images/mascot/paysol-mascot-3d-tip.jpg";

const VARIANTS = {
  tip: mascot2dTip,
  tipGreen: mascot2dTipGreen,
  tip3d: mascot3dTip,
  phone: mascot3dPhone,
};

const props = defineProps({
  variant: { type: String, default: "phone" },
  alt: { type: String, default: "PaySol mascot" },
  height: { type: [Number, String], default: null },
  maxHeight: { type: [Number, String], default: null },
});

const src = computed(() => VARIANTS[props.variant] || mascot3dPhone);

const imgStyle = computed(() => {
  const s = {};
  if (props.height) s.height = typeof props.height === "number" ? `${props.height}px` : props.height;
  if (props.maxHeight) s.maxHeight = typeof props.maxHeight === "number" ? `${props.maxHeight}px` : props.maxHeight;
  return s;
});
</script>

<style scoped>
.ps-mascot-img {
  display: block;
  width: auto;
  max-width: 100%;
  object-fit: contain;
  user-select: none;
  pointer-events: none;
}
</style>
