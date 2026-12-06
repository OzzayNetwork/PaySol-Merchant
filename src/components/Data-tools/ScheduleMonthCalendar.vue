<template>
    <div v-if="loading" class="ledger-cal-card">
        <div class="ledger-cal-header">
            <SkeletonLoader width="160px" height="18px" custom-radius="4px" />
            <SkeletonLoader width="190px" height="14px" custom-radius="4px" />
        </div>
        <div class="ledger-cal-grid">
            <div v-for="n in 35" :key="`smcsk-${n}`" class="ledger-cal-cell" style="cursor: default;">
                <SkeletonLoader width="20px" height="14px" custom-radius="4px" class="mb-2" />
                <SkeletonLoader v-if="n % 3 === 0" width="85%" height="26px" custom-radius="6px" class="mt-auto" />
            </div>
        </div>
    </div>

    <div v-else class="ledger-cal-card">
        <div class="ledger-cal-header">
            <div class="d-flex align-items-center gap-2">
                <div class="btn-group btn-group-sm" role="group" aria-label="Calendar month navigation">
                    <button
                        type="button"
                        class="btn btn-white border"
                        title="Previous month"
                        @click="shiftMonth(-1)"
                    >
                        <Icon icon="ri:arrow-left-s-line" />
                    </button>
                    <button
                        type="button"
                        class="btn btn-white border"
                        title="Jump to current month"
                        @click="jumpToday"
                    >
                        Today
                    </button>
                    <button
                        type="button"
                        class="btn btn-white border"
                        title="Next month"
                        @click="shiftMonth(1)"
                    >
                        <Icon icon="ri:arrow-right-s-line" />
                    </button>
                </div>
                <span class="fw-bold text-black font-size-15 ms-1">{{ monthLabel }}</span>
            </div>

            <div class="text-muted font-size-12 ledger-day-num">
                <slot name="summary" :month-prefix="monthPrefix" :month-label="monthLabel" />
            </div>
        </div>

        <div class="ledger-cal-weekdays">
            <div v-for="wd in weekdayHeaders" :key="`wd-${wd}`" class="ledger-cal-weekday">{{ wd }}</div>
        </div>

        <div class="ledger-cal-grid">
            <button
                v-for="cell in cells"
                :key="cell.key"
                type="button"
                class="ledger-cal-cell"
                :class="{
                    'is-outside': !cell.inMonth,
                    'is-today': cell.isToday,
                    'is-selected': selectedDayKey === cell.key,
                }"
                :title="hasTooltipSlot && cell.bucket ? undefined : (cell.bucket ? cellTitle(cell) : cell.fullDate)"
                :aria-describedby="hasTooltipSlot && hoveredCell?.key === cell.key && cell.bucket ? tooltipId : undefined"
                @click="selectCell(cell)"
                @mouseenter="onCellEnter(cell, $event)"
                @mouseleave="onCellLeave(cell)"
                @focus="onCellEnter(cell, $event)"
                @blur="onCellLeave(cell)"
            >
                <div class="ledger-cal-daybar">
                    <span class="ledger-cal-daynum">{{ cell.dayNumber }}</span>
                    <slot v-if="cell.bucket" name="day-badge" :bucket="cell.bucket" :cell="cell" />
                </div>

                <div v-if="cell.bucket" class="ledger-cal-event">
                    <span class="ledger-cal-event-full">
                        <slot name="event" :bucket="cell.bucket" :cell="cell" />
                    </span>
                    <span class="ledger-cal-event-short">
                        <slot name="compact" :bucket="cell.bucket" :cell="cell" />
                    </span>
                </div>
            </button>
        </div>
    </div>

    <Teleport to="body">
        <div
            v-if="hasTooltipSlot && hoveredCell?.bucket"
            :id="tooltipId"
            ref="tooltipEl"
            role="tooltip"
            class="ledger-cal-tooltip"
            :style="tooltipStyle"
        >
            <slot name="tooltip" :bucket="hoveredCell.bucket" :cell="hoveredCell" />
        </div>
    </Teleport>
</template>

<script setup>
// ---------------------------------------------------------------
// ScheduleMonthCalendar — reusable 7-column Meta Business Suite–style
// monthly calendar grid with configurable week start and day-click,
// plus an optional Asana-style teleported hover/focus tooltip slot.
// ---------------------------------------------------------------
import { ref, computed, watch, useSlots, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { Icon } from '@iconify/vue'
import {
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    addDays,
    addMonths,
    format,
    parseISO,
    isValid,
} from 'date-fns'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import { dayKey } from '@/pages/ActivityLog/helpers/activityMeta'

const props = defineProps({
    dayMap: { type: Object, required: true }, // Map<YYYY-MM-DD, bucket>
    selectedDayKey: { type: String, default: '' },
    weekStartsOn: { type: Number, default: 1 },
    referenceDate: { type: [Date, String], default: null },
    loading: { type: Boolean, default: false },
    cellTitle: { type: Function, default: (cell) => cell.fullDate },
})

const emit = defineEmits(['update:selectedDayKey', 'month-change'])

const slots = useSlots()
const hasTooltipSlot = computed(() => Boolean(slots.tooltip))
const tooltipId = `cal-tip-${Math.random().toString(36).slice(2, 9)}`
const tooltipEl = ref(null)
const hoveredCell = ref(null)
const tooltipStyle = ref({ left: '0px', top: '0px', opacity: 0 })

function hideTooltip() {
    hoveredCell.value = null
}

async function onCellEnter(cell, event) {
    if (!hasTooltipSlot.value || !cell?.bucket) {
        hoveredCell.value = null
        return
    }
    const anchor = event?.currentTarget
    if (!anchor) return

    hoveredCell.value = cell
    tooltipStyle.value = { left: '-9999px', top: '-9999px', opacity: 0 }

    await nextTick()
    if (hoveredCell.value?.key !== cell.key || !tooltipEl.value) return

    const rect = anchor.getBoundingClientRect()
    const tipRect = tooltipEl.value.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const margin = 12
    const gap = 8

    const left = Math.min(
        Math.max(margin, rect.left + rect.width / 2 - tipRect.width / 2),
        Math.max(margin, vw - tipRect.width - margin),
    )

    let top
    if (rect.top - tipRect.height - gap >= margin) {
        top = rect.top - tipRect.height - gap
    } else if (rect.bottom + tipRect.height + gap <= vh - margin) {
        top = rect.bottom + gap
    } else {
        const spaceAbove = rect.top - margin
        const spaceBelow = vh - rect.bottom - margin
        top = spaceBelow >= spaceAbove
            ? Math.min(vh - tipRect.height - margin, rect.bottom + gap)
            : Math.max(margin, rect.top - tipRect.height - gap)
    }

    tooltipStyle.value = {
        left: `${Math.round(left)}px`,
        top: `${Math.round(Math.max(margin, top))}px`,
        opacity: 1,
    }
}

function onCellLeave(cell) {
    if (hoveredCell.value?.key === cell?.key) {
        hoveredCell.value = null
    }
}

onMounted(() => {
    window.addEventListener('scroll', hideTooltip, { capture: true, passive: true })
    window.addEventListener('resize', hideTooltip, { passive: true })
})

onBeforeUnmount(() => {
    window.removeEventListener('scroll', hideTooltip, true)
    window.removeEventListener('resize', hideTooltip)
})

const WEEKDAY_NAMES_SUN0 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const weekdayHeaders = computed(() => {
    const startIdx = [0, 1, 6].includes(Number(props.weekStartsOn)) ? Number(props.weekStartsOn) : 1
    return Array.from({ length: 7 }, (_, i) => WEEKDAY_NAMES_SUN0[(startIdx + i) % 7])
})

function resolveMonthAnchor() {
    const keys = Array.from(props.dayMap.keys()).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().reverse()
    if (keys.length) {
        const dt = parseISO(keys[0])
        if (isValid(dt)) return startOfMonth(dt)
    }
    if (props.referenceDate) {
        const refDt = props.referenceDate instanceof Date ? props.referenceDate : parseISO(String(props.referenceDate))
        if (isValid(refDt)) return startOfMonth(refDt)
    }
    return startOfMonth(new Date())
}

const currentMonth = ref(resolveMonthAnchor())
const monthPrefix = computed(() => format(currentMonth.value, 'yyyy-MM'))
const monthLabel = computed(() => format(currentMonth.value, 'MMMM yyyy'))

function pickBestDayForMonth(monthDt) {
    const prefix = format(monthDt, 'yyyy-MM')
    const keys = Array.from(props.dayMap.keys())
        .filter((k) => k.startsWith(prefix))
        .sort()
        .reverse()
    emit('update:selectedDayKey', keys[0] || '')
}

watch(
    () => [props.dayMap, props.referenceDate],
    () => {
        const anchor = resolveMonthAnchor()
        currentMonth.value = anchor
        const prefix = format(anchor, 'yyyy-MM')
        if (!props.selectedDayKey || !props.selectedDayKey.startsWith(prefix) || !props.dayMap.has(props.selectedDayKey)) {
            pickBestDayForMonth(anchor)
        }
        emit('month-change', prefix)
    },
    { immediate: true },
)

function shiftMonth(delta) {
    const next = startOfMonth(addMonths(currentMonth.value, delta))
    currentMonth.value = next
    pickBestDayForMonth(next)
    emit('month-change', format(next, 'yyyy-MM'))
}

function jumpToday() {
    const nowMonth = startOfMonth(new Date())
    currentMonth.value = nowMonth
    const todayIso = dayKey(new Date())
    if (props.dayMap.has(todayIso)) {
        emit('update:selectedDayKey', todayIso)
    } else {
        pickBestDayForMonth(nowMonth)
    }
    emit('month-change', format(nowMonth, 'yyyy-MM'))
}

function selectCell(cell) {
    if (!cell.inMonth) {
        currentMonth.value = startOfMonth(cell.date)
        emit('month-change', format(currentMonth.value, 'yyyy-MM'))
    }
    emit('update:selectedDayKey', cell.key)
}

const cells = computed(() => {
    const startIdx = [0, 1, 6].includes(Number(props.weekStartsOn)) ? Number(props.weekStartsOn) : 1
    const monthStart = startOfMonth(currentMonth.value)
    const monthEnd = endOfMonth(currentMonth.value)
    const gridStart = startOfWeek(monthStart, { weekStartsOn: startIdx })
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: startIdx })
    const activeMonthIndex = monthStart.getMonth()
    const todayIso = dayKey(new Date())

    const out = []
    for (let cursor = gridStart; cursor <= gridEnd; cursor = addDays(cursor, 1)) {
        const key = format(cursor, 'yyyy-MM-dd')
        out.push({
            key,
            date: cursor,
            dayNumber: format(cursor, 'd'),
            fullDate: format(cursor, 'EEE, d MMM yyyy'),
            inMonth: cursor.getMonth() === activeMonthIndex,
            isToday: key === todayIso,
            bucket: props.dayMap.get(key) || null,
        })
    }
    return out
})
</script>
