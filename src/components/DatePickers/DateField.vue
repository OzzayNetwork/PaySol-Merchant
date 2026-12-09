<!--
  DateField (8 Dec 2026)

  A single-date picker in PaySol's date-picker style: an outlined field with a
  floating label (like BirthdayInput / Google forms) that opens a panel with
  preset shortcuts on top and an inline calendar below (same @vuepic calendar
  as datePicker.facebookstyle). Shows the date in the business's date format.

  v-model is a local 'YYYY-MM-DD' string (or null).

  Usage:
    <DateField v-model="form.valid_until" label="Valid until"
               :min-date="form.issue_date" :presets="[{ label: 'In 14 days', value: '2026-12-22' }]" />
-->
<template>
    <div ref="wrap" class="df position-relative">
        <button
            type="button"
            class="df-trigger"
            :class="{ 'is-open': open, 'is-empty': !modelValue }"
            :aria-expanded="open"
            aria-haspopup="dialog"
            @click="toggle"
            @keydown.esc="open = false"
        >
            <span class="df-text">
                <span class="df-label">{{ label }}</span>
                <span class="df-value">
                    <template v-if="modelValue">
                        {{ display }} <span class="df-weekday">{{ weekday }}</span>
                    </template>
                    <template v-else>{{ placeholder }}</template>
                </span>
            </span>
            <Icon :icon="open ? 'ri:calendar-fill' : 'ri:calendar-line'" class="df-icon" />
        </button>

        <div v-if="open" class="df-panel shadow-sm" role="dialog" :aria-label="`Choose ${label}`">
            <div v-if="presets.length" class="df-presets">
                <button
                    v-for="p in presets"
                    :key="p.label"
                    type="button"
                    class="df-preset"
                    :class="{ 'is-active': (p.value || null) === (modelValue || null) }"
                    @click="pick(p.value || null)"
                >
                    {{ p.label }}
                </button>
            </div>
            <VueDatePicker
                :model-value="dateObj"
                inline
                auto-apply
                :enable-time-picker="false"
                :min-date="minDateObj"
                :week-start="1"
                @update:model-value="onCalendar"
            />
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { Icon } from '@iconify/vue'
import { VueDatePicker } from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'
import { formatDate } from '@/utils/dates'

const props = defineProps({
    modelValue: { type: String, default: null }, // 'YYYY-MM-DD'
    label: { type: String, default: 'Date' },
    placeholder: { type: String, default: 'Pick a date' },
    minDate: { type: String, default: null }, // 'YYYY-MM-DD'
    presets: { type: Array, default: () => [] }, // [{ label, value: 'YYYY-MM-DD' | null }]
})
const emit = defineEmits(['update:modelValue'])

const wrap = ref(null)
const open = ref(false)

// Local-date helpers (never toISOString: that is UTC and shifts the day before 3am in Nairobi)
function parseLocal(s) {
    if (!s) return null
    const [y, m, d] = String(s).slice(0, 10).split('-').map(Number)
    return y && m && d ? new Date(y, m - 1, d) : null
}
function toLocalStr(d) {
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const dateObj = computed(() => parseLocal(props.modelValue))
const minDateObj = computed(() => parseLocal(props.minDate))
const display = computed(() => (props.modelValue ? formatDate(props.modelValue) : ''))
const weekday = computed(() => (dateObj.value ? dateObj.value.toLocaleDateString('en-GB', { weekday: 'short' }) : ''))

function toggle() {
    open.value = !open.value
}
function pick(value) {
    emit('update:modelValue', value)
    open.value = false
}
function onCalendar(val) {
    if (val instanceof Date) pick(toLocalStr(val))
}

function onDocClick(e) {
    if (open.value && wrap.value && !wrap.value.contains(e.target)) open.value = false
}
function onKey(e) {
    if (e.key === 'Escape') open.value = false
}
onMounted(() => {
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
    document.removeEventListener('mousedown', onDocClick)
    document.removeEventListener('keydown', onKey)
})
</script>

<style scoped>
/* Outlined field with the label floating on top (matches .form-floating height) */
.df-trigger {
    width: 100%;
    min-height: 58px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    background: #fff;
    border: 1px solid #ced4da;
    border-radius: 0.375rem;
    text-align: left;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.df-trigger:hover {
    border-color: #a9b4c3;
}
.df-trigger.is-open,
.df-trigger:focus-visible {
    outline: 0;
    border-color: #2164f3;
    box-shadow: 0 0 0 0.12rem rgba(33, 100, 243, 0.14);
}
.df-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
}
.df-label {
    font-size: 11px;
    color: #74788d;
    line-height: 1.2;
}
.df-value {
    font-size: 14px;
    font-weight: 600;
    color: #1f2937;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.df-trigger.is-empty .df-value {
    font-weight: 400;
    color: #9aa3b2;
}
.df-weekday {
    font-weight: 400;
    color: #8a94a6;
    font-size: 12px;
    margin-left: 2px;
}
.df-icon {
    font-size: 18px;
    color: #8a94a6;
    flex-shrink: 0;
}
.df-trigger.is-open .df-icon {
    color: #2164f3;
}

/* Panel: presets on top, calendar below */
.df-panel {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    z-index: 1070;
    min-width: 290px;
    width: 100%;
    background: #fff;
    border: 1px solid #e6eaf0;
    border-radius: 10px;
    padding: 10px;
}
.df-presets {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding-bottom: 10px;
    margin-bottom: 8px;
    border-bottom: 1px solid #eef1f6;
}
.df-preset {
    border: 1px solid #e6eaf0;
    background: #fff;
    color: #475569;
    font-size: 12px;
    font-weight: 600;
    border-radius: 999px;
    padding: 4px 10px;
    transition: all 0.12s ease;
}
.df-preset:hover {
    border-color: #2164f3;
    color: #2164f3;
}
.df-preset.is-active {
    background: color-mix(in srgb, #2164f3 10%, #fff);
    border-color: #2164f3;
    color: #2164f3;
}
.df-panel :deep(.dp__main),
.df-panel :deep(.dp__menu) {
    width: 100%;
    border: 0;
}
.df-panel :deep(.dp__menu_inner) {
    padding: 0;
}
</style>
