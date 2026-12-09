<!--
  DraftRestoreBanner (8 Dec 2026)

  Shown when a form finds unsaved work from earlier (useFormDraft.available):
  "You have an unsaved draft from today at 16:58 (5 min ago)" — Restore · Discard.
-->
<template>
    <div class="draft-banner d-flex align-items-center justify-content-between flex-wrap gap-2" role="status">
        <div class="d-flex align-items-center gap-2 min-w-0">
            <span class="draft-banner-icon flex-shrink-0"><Icon icon="ri:draft-line" /></span>
            <div class="min-w-0">
                <div class="fw-semibold text-dark font-size-13">You have an unsaved {{ label }}</div>
                <div class="text-muted font-size-12">Saved {{ when }} ({{ ago }}). Pick up where you left off?</div>
            </div>
        </div>
        <div class="d-flex align-items-center gap-2 flex-shrink-0">
            <button type="button" class="btn btn-sm btn-link text-muted text-decoration-none" @click="$emit('discard')">Discard</button>
            <button type="button" class="btn btn-sm btn-primary d-inline-flex align-items-center gap-1 fw-semibold" @click="$emit('restore')">
                <Icon icon="ri:refresh-line" /> <span>Restore draft</span>
            </button>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

const props = defineProps({
    savedAt: { type: Number, required: true }, // epoch ms
    label: { type: String, default: 'draft' },
})
defineEmits(['restore', 'discard'])

const when = computed(() => {
    const d = new Date(props.savedAt)
    const today = new Date()
    const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    const sameDay = d.toDateString() === today.toDateString()
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1).toDateString() === d.toDateString()
    if (sameDay) return `today at ${time}`
    if (yesterday) return `yesterday at ${time}`
    return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} at ${time}`
})

const ago = computed(() => {
    const mins = Math.max(0, Math.round((Date.now() - props.savedAt) / 60000))
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins} min ago`
    const hrs = Math.round(mins / 60)
    if (hrs < 24) return `${hrs} hr${hrs === 1 ? '' : 's'} ago`
    const days = Math.round(hrs / 24)
    return `${days} day${days === 1 ? '' : 's'} ago`
})
</script>

<style scoped>
.draft-banner {
    border: 1px solid color-mix(in srgb, #2164f3 30%, #fff);
    background: color-mix(in srgb, #2164f3 5%, #fff);
    border-radius: 10px;
    padding: 10px 14px;
}
.draft-banner-icon {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    color: #2164f3;
    background: color-mix(in srgb, #2164f3 12%, #fff);
}
</style>
