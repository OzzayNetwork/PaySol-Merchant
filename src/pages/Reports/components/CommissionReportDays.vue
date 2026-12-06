<template>
    <!-- Loading skeletons matching Daily totals (grouped by day) / Calendar -->
    <div v-if="loading && !daily.length" class="trail-list p-3 p-md-4">
        <ScheduleMonthCalendar v-if="viewMode === 'calendar'" :day-map="dailyBucketMap" :loading="true" />
        <template v-else>
            <div v-for="d in 2" :key="`crsk-d-${d}`" class="activity-day">
                <div class="d-flex align-items-baseline justify-content-between gap-2 px-1">
                    <SkeletonLoader width="135px" height="14px" custom-radius="4px" />
                    <SkeletonLoader width="190px" height="12px" custom-radius="4px" />
                </div>
                <div class="activity-day-box">
                    <div v-for="r in 3" :key="`crsk-r-${d}-${r}`" class="ledger-day-row">
                        <SkeletonLoader type="circle" width="38px" height="38px" />
                        <div>
                            <SkeletonLoader width="145px" height="13px" custom-radius="4px" class="mb-2" />
                            <SkeletonLoader width="190px" height="11px" custom-radius="4px" />
                        </div>
                        <SkeletonLoader class="ledger-col-share" width="58px" height="18px" custom-radius="4px" />
                        <div class="ledger-col-sales text-end">
                            <SkeletonLoader width="74px" height="13px" custom-radius="4px" class="ms-auto mb-1" />
                            <SkeletonLoader width="52px" height="10px" custom-radius="4px" class="ms-auto" />
                        </div>
                        <div class="text-end">
                            <SkeletonLoader width="76px" height="13px" custom-radius="4px" class="ms-auto mb-1" />
                            <SkeletonLoader width="58px" height="10px" custom-radius="4px" class="ms-auto" />
                        </div>
                        <SkeletonLoader width="20px" height="12px" custom-radius="4px" class="ms-auto" />
                    </div>
                </div>
            </div>
        </template>
    </div>

    <!-- Empty Daily totals state -->
    <div v-else-if="viewMode === 'summary' && !summaryDayRows.length" class="trail-list p-3 p-md-4">
        <div class="border rounded-2 p-5 text-center text-muted bg-white">
            <Icon icon="ri:calendar-check-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
            <div class="fw-semibold text-dark mb-1">No daily payouts in these dates</div>
            <p class="small mb-0">
                Adjust the date range or filters to inspect daily totals by each provider.
                <template v-if="includeZero && providers.length">
                    Switch to <strong>By provider</strong> to view all {{ providers.length }} matching staff with KES 0.
                </template>
            </p>
        </div>
    </div>

    <!-- Daily totals (grouped by day, one row per provider) OR Calendar schedule + selected day -->
    <div v-else class="trail-list p-3 p-md-4">
        <ScheduleMonthCalendar
            v-if="viewMode === 'calendar'"
            v-model:selected-day-key="selectedDayKey"
            :day-map="dailyBucketMap"
            :week-starts-on="weekStartsOn"
            :reference-date="referenceDate"
            :cell-title="(cell) => `${cell.fullDate} · ${cell.bucket.jobsCount} jobs · ${formatKES(cell.bucket.commission)} comm.`"
            @month-change="activeMonthPrefix = $event"
        >
            <template #summary>
                <template v-if="calendarMonthTotals.jobs > 0">
                    <span>{{ calendarMonthTotals.activeDays }} {{ calendarMonthTotals.activeDays === 1 ? 'active day' : 'active days' }}</span>
                    <span class="mx-1">·</span>
                    <span>{{ calendarMonthTotals.jobs }} {{ calendarMonthTotals.jobs === 1 ? 'job' : 'jobs' }}</span>
                    <span class="mx-1">·</span>
                    <span class="fw-semibold text-success">{{ formatKES(calendarMonthTotals.commission) }} comm.</span>
                </template>
                <span v-else>No team commissions recorded in this month</span>
            </template>

            <template #day-badge="{ bucket }">
                <span class="ledger-cal-jobcount">{{ bucket.jobsCount }}</span>
            </template>

            <template #event="{ bucket }">
                <span class="ledger-cal-event-comm">{{ formatKES(bucket.commission, { decimals: 0 }) }}</span>
                <span class="ledger-cal-event-sub">
                    {{ bucket.jobsCount }} {{ bucket.jobsCount === 1 ? 'job' : 'jobs' }} · {{ bucket.workersCount }} staff
                </span>
            </template>

            <template #compact="{ bucket }">
                {{ formatCompactKes(bucket.commission) }}
            </template>

            <template #tooltip="{ bucket, cell }">
                <div class="ledger-cal-tooltip-head">
                    <div class="d-flex align-items-center gap-2 min-w-0">
                        <span class="fw-semibold text-black font-size-13 text-truncate">{{ cell.fullDate }}</span>
                        <span
                            v-if="bucket.label === 'Today'"
                            class="badge bg-soft-primary text-primary rounded-1 font-size-10 fw-semibold"
                        >Today</span>
                        <span
                            v-else-if="bucket.label === 'Yesterday'"
                            class="badge bg-light border text-dark rounded-1 font-size-10 fw-semibold"
                        >Yesterday</span>
                    </div>
                    <span class="text-muted font-size-11 text-nowrap">
                        {{ bucket.activeWorkers.length }}
                        <template v-if="includeZero && bucket.idleWorkers.length">
                            of {{ bucket.displayWorkers.length }}
                        </template>
                        active
                    </span>
                </div>

                <div class="ledger-cal-tooltip-stats">
                    <div>
                        <span class="d-block text-muted font-size-10 text-uppercase fw-semibold">Commission</span>
                        <span class="d-block fw-bold text-success font-size-13 ledger-day-num">{{ formatKES(bucket.commission) }}</span>
                    </div>
                    <div>
                        <span class="d-block text-muted font-size-10 text-uppercase fw-semibold">Service sales</span>
                        <span class="d-block fw-semibold text-dark font-size-13 ledger-day-num">{{ formatKES(bucket.salesValue, { decimals: 0 }) }}</span>
                    </div>
                    <div class="text-end">
                        <span class="d-block text-muted font-size-10 text-uppercase fw-semibold">Activity</span>
                        <span class="d-block fw-semibold text-dark font-size-12 ledger-day-num">
                            {{ bucket.jobsCount }} {{ bucket.jobsCount === 1 ? 'job' : 'jobs' }} · {{ bucket.customersCount }} cust.
                        </span>
                    </div>
                </div>

                <div v-if="bucket.activeWorkers.length" class="ledger-cal-tooltip-cols">
                    <span>Provider</span>
                    <span class="text-end">Jobs · Sales</span>
                    <span class="text-end">Earned</span>
                </div>

                <div class="ledger-cal-tooltip-body">
                    <div
                        v-if="!bucket.displayWorkers.length"
                        class="text-muted font-size-12 py-2"
                    >
                        No service providers matched the current filters on this day.
                    </div>
                    <div
                        v-for="w in bucket.activeWorkers.slice(0, 7)"
                        :key="`caltip-${bucket.key}-${w.worker_id}`"
                        class="ledger-cal-tooltip-row"
                    >
                        <div class="d-flex align-items-center gap-2 min-w-0">
                            <span class="ledger-cal-tooltip-avatar">
                                <img
                                    v-if="w.profile_photo_url"
                                    :src="w.profile_photo_url"
                                    :alt="w.worker_name"
                                    class="w-100 h-100 object-fit-cover rounded-circle"
                                />
                                <template v-else>{{ initialsOf(w.worker_name) }}</template>
                            </span>
                            <div class="min-w-0 flex-grow-1">
                                <div class="fw-semibold text-dark text-truncate">{{ w.worker_name }}</div>
                                <div class="text-muted font-size-11 text-truncate">{{ w.job_title || 'Service provider' }}</div>
                            </div>
                        </div>

                        <div class="text-end text-nowrap ledger-day-num">
                            <div class="fw-medium text-dark">{{ formatKES(w.sales_value_kes, { decimals: 0 }) }}</div>
                            <div class="text-muted font-size-11">{{ w.jobs_count }} {{ w.jobs_count === 1 ? 'job' : 'jobs' }}</div>
                        </div>

                        <div class="text-end text-nowrap ledger-day-num">
                            <div class="fw-semibold text-success">{{ formatKES(w.commission_kes) }}</div>
                            <div class="ledger-cal-tooltip-bar" aria-hidden="true">
                                <div class="ledger-cal-tooltip-bar-fill" :style="{ width: `${w.share_pct}%` }"></div>
                            </div>
                        </div>
                    </div>

                    <div
                        v-if="bucket.activeWorkers.length > 7"
                        class="text-muted font-size-11 pt-1"
                    >
                        +{{ bucket.activeWorkers.length - 7 }} more active providers
                    </div>

                    <div
                        v-if="includeZero && bucket.idleSummaryText"
                        class="ledger-cal-tooltip-idle"
                    >
                        <strong class="text-dark fw-medium">0 jobs ({{ bucket.idleWorkers.length }}):</strong>
                        {{ bucket.idleSummaryText }}
                    </div>
                </div>

                <div class="ledger-cal-tooltip-foot">
                    <span class="text-muted text-truncate">
                        <template v-if="bucket.topWorker">
                            Top earner: <strong class="text-dark">{{ bucket.topWorker.worker_name }}</strong> ({{ bucket.topWorker.share_pct }}%)
                        </template>
                        <template v-else>No earnings recorded</template>
                    </span>
                    <span class="text-primary fw-medium text-nowrap d-inline-flex align-items-center gap-1">
                        Click for details
                        <Icon icon="ri:arrow-right-line" />
                    </span>
                </div>
            </template>
        </ScheduleMonthCalendar>

        <div
            v-for="day in visibleDayGroups"
            :key="`crd-${day.key}`"
            class="activity-day"
        >
            <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 px-1">
                <div class="min-w-0">
                    <span class="fw-semibold text-black font-size-14">{{ day.label }}</span>
                    <span v-if="day.sublabel" class="text-muted fw-normal font-size-12 ms-1">· {{ day.sublabel }}</span>
                </div>
                <div class="text-muted font-size-12 d-inline-flex flex-wrap align-items-center gap-1 ledger-day-num">
                    <span>
                        {{ day.workersCount }} active
                        <template v-if="includeZero && day.displayWorkers.length > day.workersCount">
                            of {{ day.displayWorkers.length }}
                        </template>
                        {{ (includeZero ? day.displayWorkers.length : day.workersCount) === 1 ? 'provider' : 'providers' }}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{{ day.jobsCount }} {{ day.jobsCount === 1 ? 'job' : 'jobs' }}</span>
                    <span aria-hidden="true">·</span>
                    <span>{{ day.customersCount }} {{ day.customersCount === 1 ? 'customer' : 'customers' }}</span>
                    <span aria-hidden="true">·</span>
                    <span>{{ formatKES(day.salesValue) }} sales</span>
                    <span aria-hidden="true">·</span>
                    <span class="fw-semibold text-success">{{ formatKES(day.commission) }} comm.</span>
                </div>
            </div>

            <div class="activity-day-box">
                <div v-if="!day.displayWorkers.length" class="px-3 py-3 text-center text-muted font-size-13">
                    No providers with earnings on this day. Tick <strong>Include providers with 0 jobs</strong> to list everyone.
                </div>

                <div
                    v-for="w in day.displayWorkers"
                    :key="`crw-${day.key}-${w.worker_id}`"
                    role="button"
                    tabindex="0"
                    class="ledger-day-row is-clickable"
                    :class="{ 'opacity-75': w.jobs_count === 0 && w.commission_kes === 0 }"
                    :title="`Inspect ${w.worker_name}'s jobs on ${day.label}`"
                    @click="emit('open-worker', { worker: w, dayKey: day.key })"
                    @keydown.enter.prevent="emit('open-worker', { worker: w, dayKey: day.key })"
                >
                    <span class="ledger-day-icon overflow-hidden">
                        <img
                            v-if="w.profile_photo_url"
                            :src="w.profile_photo_url"
                            :alt="w.worker_name"
                            class="w-100 h-100 object-fit-cover rounded-circle"
                        />
                        <span v-else class="fw-semibold font-size-12 text-dark">{{ initialsOf(w.worker_name) }}</span>
                    </span>

                    <span class="min-w-0 d-flex flex-column gap-1">
                        <span class="fw-semibold text-black text-truncate font-size-13">{{ w.worker_name }}</span>
                        <span class="text-muted font-size-12 text-truncate">
                            {{ w.job_title || 'Service provider' }}
                            <template v-if="w.jobs_count === 0"> · No jobs this day</template>
                            <span v-else class="ledger-mobile-meta"> · Sales {{ formatKES(w.sales_value_kes) }}</span>
                        </span>
                    </span>

                    <span class="ledger-col-share text-end text-nowrap">
                        <span
                            class="badge rounded-1 font-size-11"
                            :class="w.jobs_count > 0 ? 'bg-light border text-dark' : 'bg-light text-muted border'"
                        >
                            {{ w.jobs_count }} {{ w.jobs_count === 1 ? 'job' : 'jobs' }}
                        </span>
                    </span>

                    <span class="ledger-col-sales text-end text-nowrap">
                        <span class="d-block font-size-13 ledger-day-num" :class="w.sales_value_kes > 0 ? 'text-dark' : 'text-muted'">
                            {{ formatKES(w.sales_value_kes) }}
                        </span>
                        <span class="d-block text-muted font-size-11">Sales value</span>
                    </span>

                    <span class="text-end text-nowrap">
                        <span
                            class="d-block fw-semibold font-size-13 ledger-day-num"
                            :class="w.commission_kes > 0 ? 'text-success' : 'text-muted'"
                        >
                            {{ formatKES(w.commission_kes) }}
                        </span>
                        <span class="d-block text-muted font-size-11">Earned</span>
                    </span>

                    <span class="text-end text-muted font-size-12">
                        <Icon icon="ri:arrow-right-s-line" class="fs-5" />
                    </span>
                </div>
            </div>
        </div>

        <div v-if="viewMode === 'calendar' && selectedDayEmptyLabel" class="border rounded-2 px-3 py-3 text-center text-muted font-size-13 bg-white">
            No completed service jobs on <strong class="text-dark">{{ selectedDayEmptyLabel }}</strong>. Pick any highlighted day above to inspect provider payouts.
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// CommissionReportDays — renders Team Daily Totals (each day grouped
// with per-provider totals + optional 0-job rows) and Calendar schedule.
// ---------------------------------------------------------------
import { ref, computed } from 'vue'
import { Icon } from '@iconify/vue'
import { format, parseISO, isValid } from 'date-fns'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ScheduleMonthCalendar from '@/components/Data-tools/ScheduleMonthCalendar.vue'

// Utils
import { formatKES } from '@/utils/currency'
import { formatCompactKes } from '@/utils/trendSeries'
import { initialsOf } from '@/pages/Staff/helpers/staffMeta'
import { dayLabel } from '@/pages/ActivityLog/helpers/activityMeta'

const props = defineProps({
    daily: { type: Array, default: () => [] },
    providers: { type: Array, default: () => [] },
    includeZero: { type: Boolean, default: true },
    loading: { type: Boolean, default: false },
    viewMode: { type: String, default: 'summary' },
    weekStartsOn: { type: Number, default: 1 },
    referenceDate: { type: [Date, String], default: null },
})

const emit = defineEmits(['open-worker'])

const NAIROBI_TZ = 'Africa/Nairobi'
const weekdayFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: NAIROBI_TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
})

function buildDayMeta(iso) {
    const dt = parseISO(String(iso))
    if (!isValid(dt)) return { label: 'Other dates', sublabel: '' }
    const label = dayLabel(dt.toISOString())
    const sublabel = (label === 'Today' || label === 'Yesterday')
        ? weekdayFormatter.format(dt)
        : ''
    return { label, sublabel }
}

const providerLookup = computed(() => {
    const map = new Map()
    for (const p of props.providers || []) {
        if (p?.worker_id != null) map.set(String(p.worker_id), p)
    }
    return map
})

function buildDayWorkers(rawWorkers) {
    const list = []
    const seen = new Set()

    for (const raw of rawWorkers || []) {
        const id = String(raw.worker_id ?? '')
        if (!id) continue
        const meta = providerLookup.value.get(id)
        const jobs = Number(raw.jobs_count || 0)
        const comm = Number(raw.commission_kes || 0)
        const sales = Number(raw.sales_value_kes || 0)

        seen.add(id)
        if (!props.includeZero && jobs === 0 && comm === 0) continue

        list.push({
            worker_id: id,
            worker_encrypted_id: raw.worker_encrypted_id || meta?.worker_encrypted_id || id,
            worker_name: raw.worker_name || meta?.worker_name || 'Service provider',
            worker_phone: meta?.worker_phone || '',
            job_title: raw.job_title || meta?.job_title || '',
            branch_name: meta?.branch_name || '',
            user_id: meta?.user_id || null,
            profile_photo_url: raw.profile_photo_url || meta?.profile_photo_url || null,
            jobs_count: jobs,
            sales_value_kes: sales,
            commission_kes: comm,
        })
    }

    if (props.includeZero && props.providers?.length) {
        const idle = []
        for (const p of props.providers) {
            const id = String(p?.worker_id ?? '')
            if (!id || seen.has(id)) continue
            idle.push({
                worker_id: id,
                worker_encrypted_id: p.worker_encrypted_id || id,
                worker_name: p.worker_name || 'Service provider',
                worker_phone: p.worker_phone || '',
                job_title: p.job_title || '',
                branch_name: p.branch_name || '',
                user_id: p.user_id || null,
                profile_photo_url: p.profile_photo_url || null,
                jobs_count: 0,
                sales_value_kes: 0,
                commission_kes: 0,
            })
        }
        idle.sort((a, b) => a.worker_name.localeCompare(b.worker_name))
        list.push(...idle)
    }

    return list
}

const summaryDayRows = computed(() =>
    [...(props.daily || [])]
        .filter((d) => d?.date)
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .map((d) => {
            const { label, sublabel } = buildDayMeta(d.date)
            const workers = Array.isArray(d.workers) ? d.workers : []
            const dayCommission = Number(d.commission_kes || 0)
            const displayWorkers = buildDayWorkers(workers).map((w) => ({
                ...w,
                share_pct: dayCommission > 0 && w.commission_kes > 0
                    ? Math.min(100, Math.round((w.commission_kes / dayCommission) * 100))
                    : 0,
            }))
            const activeWorkers = displayWorkers.filter((w) => w.jobs_count > 0 || Math.abs(w.commission_kes) > 0)
            const idleWorkers = displayWorkers.filter((w) => w.jobs_count === 0 && w.commission_kes === 0)
            const idleNames = idleWorkers.slice(0, 3).map((w) => w.worker_name)
            const idleSummaryText = idleWorkers.length
                ? (idleWorkers.length > 3 ? `${idleNames.join(', ')} +${idleWorkers.length - 3} more` : idleNames.join(', '))
                : ''
            return {
                key: d.date,
                label,
                sublabel,
                jobsCount: Number(d.jobs_count || 0),
                customersCount: Number(d.customers_count || 0),
                workersCount: Number(d.workers_count || workers.length || 0),
                salesValue: Number(d.sales_value_kes || 0),
                commission: dayCommission,
                workers,
                displayWorkers,
                activeWorkers,
                idleWorkers,
                idleSummaryText,
                topWorker: activeWorkers[0] || null,
            }
        }),
)

const dailyBucketMap = computed(() => {
    const m = new Map()
    for (const d of summaryDayRows.value) m.set(d.key, d)
    return m
})

const selectedDayKey = ref('')
const activeMonthPrefix = ref('')

const calendarMonthTotals = computed(() => {
    const prefix = activeMonthPrefix.value || ''
    let activeDays = 0
    let jobs = 0
    let commission = 0
    for (const d of summaryDayRows.value) {
        if (prefix && d.key.startsWith(prefix)) {
            activeDays++
            jobs += d.jobsCount
            commission += d.commission
        }
    }
    return { activeDays, jobs, commission }
})

const selectedCalendarDay = computed(() =>
    selectedDayKey.value ? (dailyBucketMap.value.get(selectedDayKey.value) || null) : null,
)

const visibleDayGroups = computed(() => {
    if (props.viewMode === 'summary') return summaryDayRows.value
    return selectedCalendarDay.value ? [selectedCalendarDay.value] : []
})

const selectedDayEmptyLabel = computed(() => {
    if (!selectedDayKey.value || selectedCalendarDay.value) return ''
    const dt = parseISO(selectedDayKey.value)
    return isValid(dt) ? format(dt, 'EEE, d MMM yyyy') : ''
})
</script>
