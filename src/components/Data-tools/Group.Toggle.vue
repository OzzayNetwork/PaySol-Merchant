<script setup>
// ---------------------------------------------------------------
// GroupToggle — a small control that looks like a dropdown: a count and a
// chevron. Opens or closes a group of rows (a product family's sizes on
// Products & Prices, 28 Nov 2026). Open = blue border and the chevron up.
//
// Props: open (Boolean), count (how many rows inside), label (what is being
// opened, for screen readers and the tooltip, e.g. "sizes").
// Emits: toggle. Styles: custom.css "Group toggle (28 Nov 2026)". No API calls.
// Shown on /test-page.
// ---------------------------------------------------------------
defineProps({
    open: { type: Boolean, default: false },
    count: { type: [Number, String], default: 0 },
    label: { type: String, default: 'items' },
})
const emit = defineEmits(['toggle'])
</script>

<template>
    <!-- .stop: the row behind it opens the product on click -->
    <button type="button" class="group-toggle" :class="{ 'is-open': open }" :aria-expanded="open"
        :aria-label="`${open ? 'Hide' : 'Show'} ${count} ${label}`" :title="`${count} ${label}`" @click.stop="emit('toggle')">
        <span>{{ count }}</span>
        <i class="mdi mdi-chevron-down" aria-hidden="true"></i>
    </button>
</template>
