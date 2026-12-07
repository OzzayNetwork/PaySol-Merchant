<template>
    <div class="d-inline-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar mw-100">
        <div class="ps-segmented" role="group" aria-label="Quick commission cycle switcher">
            <button
                type="button"
                class="ps-segmented-btn"
                :class="{ 'is-active': isCurrentActive }"
                :aria-pressed="isCurrentActive"
                :title="`${cycles.current.label}: ${cycles.current.shortRange}`"
                @click="selectCycle('current')"
            >
                <span>{{ cycles.current.label }}</span>
            </button>
            <button
                type="button"
                class="ps-segmented-btn"
                :class="{ 'is-active': isPreviousActive }"
                :aria-pressed="isPreviousActive"
                :title="`${cycles.previous.label}: ${cycles.previous.shortRange}`"
                @click="selectCycle('previous')"
            >
                <span>{{ cycles.previous.label }}</span>
            </button>
        </div>

        <DateRangePicker
            :date-from="dateFrom"
            :date-to="dateTo"
            :variant="pickerVariant"
            :week-starts-on="previewWeekStartsOn"
            pay-cycle-mode
            @update:date-from="onManualDateChange('from', $event)"
            @update:date-to="onManualDateChange('to', $event)"
        />

        <router-link
            v-if="showScheduleLink && canEditSchedule"
            to="/business?tab=locale#pay-cycle"
            class="btn btn-white border text-muted d-inline-flex align-items-center"
            :title="`Pay schedule: ${scheduleLabel} — Click to change work week or pay cycle`"
            aria-label="Configure work week and pay cycle"
        >
            <Icon icon="ri:calendar-schedule-line" class="fs-5" />
        </router-link>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// PayCycleQuickBar — 1-click "Current cycle" / "Last completed
// cycle" pills paired with a pay-cycle-aware DateRangePicker.
// ---------------------------------------------------------------
import { computed, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { useAuthStore } from '@/stores/auth'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import { describeSchedule, getPayCycleRanges, isSameDayRange, normalizeSchedule } from '@/utils/payCycles'

const props = defineProps({
    dateFrom: { type: Date, default: null },
    dateTo: { type: Date, default: null },
    pickerVariant: { type: String, default: 'light' },
    showScheduleLink: { type: Boolean, default: true },
    scheduleOverride: { type: Object, default: null },
    syncDefaultOnScheduleChange: { type: Boolean, default: true },
})

const emit = defineEmits(['update:dateFrom', 'update:dateTo'])
const authStore = useAuthStore()

const userTouchedRange = ref(false)

const effectiveSchedule = computed(() =>
    props.scheduleOverride ? normalizeSchedule(props.scheduleOverride) : authStore.workSchedule,
)

const previewWeekStartsOn = computed(() => {
    if (!props.scheduleOverride) return null
    return effectiveSchedule.value.week_starts_on === 'sunday'
        ? 0
        : effectiveSchedule.value.week_starts_on === 'saturday'
            ? 6
            : 1
})

const cycles = computed(() => getPayCycleRanges(effectiveSchedule.value))
const scheduleLabel = computed(() => describeSchedule(effectiveSchedule.value))
const canEditSchedule = computed(() => authStore.hasRole(['owner', 'manager']))

const isCurrentActive = computed(() =>
    isSameDayRange(props.dateFrom, props.dateTo, cycles.value.current.from, cycles.value.current.to),
)

const isPreviousActive = computed(() =>
    isSameDayRange(props.dateFrom, props.dateTo, cycles.value.previous.from, cycles.value.previous.to),
)

function selectCycle(which) {
    userTouchedRange.value = true
    const target = which === 'previous' ? cycles.value.previous : cycles.value.current
    emit('update:dateFrom', target.from)
    emit('update:dateTo', target.to)
}

function onManualDateChange(which, val) {
    userTouchedRange.value = true
    emit(which === 'from' ? 'update:dateFrom' : 'update:dateTo', val)
}

watch(
    () => JSON.stringify(effectiveSchedule.value),
    (next, prev) => {
        if (next === prev || !props.syncDefaultOnScheduleChange || userTouchedRange.value) return
        const cur = getPayCycleRanges(effectiveSchedule.value).current
        emit('update:dateFrom', cur.from)
        emit('update:dateTo', cur.to)
    },
)
</script>
