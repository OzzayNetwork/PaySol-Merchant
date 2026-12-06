<template>
    <!-- Loading skeleton matching Activity.Days / Table / Calendar geometry -->
    <div v-if="loading && !lines.length" class="trail-list py-0">
        <ScheduleMonthCalendar v-if="viewMode === 'calendar'" :day-map="groupedDayMap" :loading="true" />
        <div v-else-if="viewMode === 'table'" class="table-responsive border rounded-2 bg-white">
            <table class="table verticle-middle mb-0 simple-log-table">
                <thead class="table-light text-nowrap">
                    <tr>
                        <th>Date &amp; Order</th>
                        <th>Service</th>
                        <th>Branch</th>
                        <th class="text-end">Share</th>
                        <th class="text-end">Sales value</th>
                        <th class="text-end">Commission</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="n in 4" :key="`cltsk-${n}`">
                        <td><SkeletonLoader width="110px" height="13px" custom-radius="4px" /></td>
                        <td><SkeletonLoader width="115px" height="13px" custom-radius="4px" /></td>
                        <td><SkeletonLoader width="60px" height="12px" custom-radius="4px" /></td>
                        <td class="text-end"><SkeletonLoader width="44px" height="16px" custom-radius="4px" class="ms-auto" /></td>
                        <td class="text-end"><SkeletonLoader width="72px" height="12px" custom-radius="4px" class="ms-auto" /></td>
                        <td class="text-end"><SkeletonLoader width="72px" height="13px" custom-radius="4px" class="ms-auto" /></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div v-else-if="viewMode === 'summary'" class="activity-day-box">
            <div v-for="r in 4" :key="`ldsk-sum-${r}`" class="ledger-day-row">
                <SkeletonLoader type="circle" width="38px" height="38px" />
                <div>
                    <SkeletonLoader width="140px" height="13px" custom-radius="4px" class="mb-2" />
                    <SkeletonLoader width="190px" height="11px" custom-radius="4px" />
                </div>
                <SkeletonLoader class="ledger-col-share" width="46px" height="18px" custom-radius="4px" />
                <div class="ledger-col-sales text-end">
                    <SkeletonLoader width="74px" height="13px" custom-radius="4px" class="ms-auto mb-1" />
                    <SkeletonLoader width="50px" height="10px" custom-radius="4px" class="ms-auto" />
                </div>
                <div class="text-end">
                    <SkeletonLoader width="74px" height="13px" custom-radius="4px" class="ms-auto mb-1" />
                    <SkeletonLoader width="60px" height="10px" custom-radius="4px" class="ms-auto" />
                </div>
                <SkeletonLoader width="36px" height="12px" custom-radius="4px" class="ms-auto" />
            </div>
        </div>
        <template v-else>
            <div v-for="d in skeletonDays" :key="`ldsk-d-${d}`" class="activity-day">
                <div class="d-flex align-items-baseline justify-content-between gap-2 px-1">
                    <SkeletonLoader width="128px" height="14px" custom-radius="4px" />
                    <SkeletonLoader width="175px" height="12px" custom-radius="4px" />
                </div>
                <div class="activity-day-box">
                    <div v-for="r in skeletonRowsPerDay" :key="`ldsk-r-${d}-${r}`" class="ledger-day-row">
                        <SkeletonLoader type="circle" width="38px" height="38px" />
                        <div>
                            <SkeletonLoader width="58%" height="13px" custom-radius="4px" class="mb-2" />
                            <SkeletonLoader width="42%" height="11px" custom-radius="4px" />
                        </div>
                        <SkeletonLoader class="ledger-col-share" width="46px" height="18px" custom-radius="4px" />
                        <div class="ledger-col-sales text-end">
                            <SkeletonLoader width="74px" height="13px" custom-radius="4px" class="ms-auto mb-1" />
                            <SkeletonLoader width="50px" height="10px" custom-radius="4px" class="ms-auto" />
                        </div>
                        <div class="text-end">
                            <SkeletonLoader width="74px" height="13px" custom-radius="4px" class="ms-auto mb-1" />
                            <SkeletonLoader width="60px" height="10px" custom-radius="4px" class="ms-auto" />
                        </div>
                        <SkeletonLoader width="36px" height="12px" custom-radius="4px" class="ms-auto" />
                    </div>
                </div>
            </div>
        </template>
    </div>

    <!-- Classic Table mode -->
    <div v-else-if="viewMode === 'table'" class="table-responsive border rounded-2 bg-white">
        <table class="table table-hover verticle-middle mb-0 simple-log-table">
            <thead class="table-light text-nowrap">
                <tr>
                    <th>Date &amp; Order</th>
                    <th>Service</th>
                    <th>Branch</th>
                    <th class="text-end">Share</th>
                    <th class="text-end">Sales value</th>
                    <th class="text-end">Commission</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="line in sortedLines" :key="`tbl-${line.id}`">
                    <td class="text-nowrap">
                        <span class="d-block fw-semibold text-dark">{{ line.order_number }}</span>
                        <small class="text-muted">{{ line.at ? formatDateTime(line.at) : '—' }}</small>
                    </td>
                    <td>
                        <span class="d-block fw-semibold text-dark">{{ line.product_name }}</span>
                        <small class="text-muted">Qty {{ line.quantity ?? 1 }}</small>
                    </td>
                    <td class="text-muted">{{ line.branch || '—' }}</td>
                    <td class="text-end">
                        <span v-if="isSplit(line)" class="badge bg-info-subtle text-info rounded-1 font-size-12">
                            {{ splitPct(line) }}% split
                        </span>
                        <span v-else class="text-muted small">100%</span>
                    </td>
                    <td class="text-end text-nowrap">{{ formatKES(line.sales_value_kes) }}</td>
                    <td class="text-end text-nowrap fw-semibold text-success">{{ formatKES(line.commission_kes) }}</td>
                </tr>
            </tbody>
        </table>
    </div>

    <!-- Summary mode: one rolled-up row per Nairobi day -->
    <div v-else-if="viewMode === 'summary'" class="trail-list py-0">
        <div class="activity-day">
            <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 px-1">
                <span class="fw-semibold text-black font-size-14">Daily totals</span>
                <span class="text-muted font-size-12">
                    {{ groupedDays.length }} {{ groupedDays.length === 1 ? 'day' : 'days' }} with completed jobs
                </span>
            </div>
            <div class="activity-day-box">
                <div v-for="day in groupedDays" :key="`sum-${day.key}`" class="ledger-day-row">
                    <span
                        class="ledger-day-icon"
                        :class="{ 'is-split': day.splitCount > 0 }"
                        :title="day.splitCount > 0 ? `${day.splitCount} split jobs on this day` : 'Daily total'"
                    >
                        <Icon icon="ri:calendar-check-line" />
                    </span>

                    <span class="min-w-0 d-flex flex-column gap-1">
                        <span class="d-flex align-items-baseline gap-2 min-w-0">
                            <span class="fw-semibold text-black text-truncate font-size-13">
                                {{ day.label }}<template v-if="day.sublabel"> · {{ day.sublabel }}</template>
                            </span>
                            <span class="text-muted font-size-12 text-nowrap flex-shrink-0">
                                {{ day.items.length }} {{ day.items.length === 1 ? 'job' : 'jobs' }}
                            </span>
                        </span>
                        <span class="text-muted font-size-12 text-truncate">
                            {{ day.totalQty }} qty
                            <template v-if="day.servicesLabel"> · {{ day.servicesLabel }}</template>
                            <template v-if="day.branchLabel"> · {{ day.branchLabel }}</template>
                            <span class="ledger-mobile-meta">
                                · Sale {{ formatKES(day.totalSales) }}
                                <template v-if="day.splitCount > 0"> · {{ day.splitCount }} split</template>
                            </span>
                        </span>
                    </span>

                    <span class="ledger-col-share text-end text-nowrap">
                        <span v-if="day.splitCount > 0" class="badge bg-info-subtle text-info rounded-1 font-size-11">
                            {{ day.splitCount }} split
                        </span>
                        <span v-else class="text-muted font-size-12">Full</span>
                    </span>

                    <span class="ledger-col-sales text-end text-nowrap">
                        <span class="d-block text-dark font-size-13 ledger-day-num">{{ formatKES(day.totalSales) }}</span>
                        <span class="d-block text-muted font-size-11">Daily sales</span>
                    </span>

                    <span class="text-end text-nowrap">
                        <span class="d-block fw-semibold text-success font-size-13 ledger-day-num">{{ formatKES(day.totalCommission) }}</span>
                        <span class="d-block text-muted font-size-11">Daily comm.</span>
                    </span>

                    <span
                        class="text-end text-muted font-size-12 activity-time"
                        :title="`${day.distinctServicesCount} distinct ${day.distinctServicesCount === 1 ? 'service' : 'services'}`"
                    >
                        {{ day.distinctServicesCount }} svc
                    </span>
                </div>
            </div>
        </div>
    </div>

    <!-- Calendar mode: Facebook/Meta-style monthly schedule + selected day jobs -->
    <div v-else-if="viewMode === 'calendar'" class="trail-list py-0">
        <ScheduleMonthCalendar
            v-model:selected-day-key="selectedDayKey"
            :day-map="groupedDayMap"
            :week-starts-on="weekStartsOn"
            :reference-date="referenceDate"
            :cell-title="(cell) => `${cell.fullDate} · ${cell.bucket.items.length} jobs · ${formatKES(cell.bucket.totalCommission)} comm.`"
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
                <span v-else>No completed jobs in this month</span>
            </template>

            <template #day-badge="{ bucket }">
                <span class="ledger-cal-jobcount">{{ bucket.items.length }}</span>
            </template>

            <template #event="{ bucket }">
                <span class="ledger-cal-event-comm">{{ formatKES(bucket.totalCommission, { decimals: 0 }) }}</span>
                <span class="ledger-cal-event-sub">
                    {{ bucket.items.length }} {{ bucket.items.length === 1 ? 'job' : 'jobs' }}<template v-if="bucket.servicesLabel"> · {{ bucket.servicesLabel }}</template>
                </span>
            </template>

            <template #compact="{ bucket }">
                {{ formatCompactKes(bucket.totalCommission) }}
            </template>
        </ScheduleMonthCalendar>

        <!-- Selected day itemized breakdown directly under calendar -->
        <div v-if="selectedCalendarBucket" class="activity-day">
            <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 px-1">
                <div class="min-w-0">
                    <span class="fw-semibold text-black font-size-14">{{ selectedCalendarBucket.label }}</span>
                    <span v-if="selectedCalendarBucket.sublabel" class="text-muted fw-normal font-size-12 ms-1">· {{ selectedCalendarBucket.sublabel }}</span>
                </div>
                <div class="text-muted font-size-12 d-inline-flex flex-wrap align-items-center gap-1 ledger-day-num">
                    <span>{{ selectedCalendarBucket.items.length }} {{ selectedCalendarBucket.items.length === 1 ? 'job' : 'jobs' }}</span>
                    <span aria-hidden="true">·</span>
                    <span>{{ formatKES(selectedCalendarBucket.totalSales) }} sales</span>
                    <span aria-hidden="true">·</span>
                    <span class="fw-semibold text-success">{{ formatKES(selectedCalendarBucket.totalCommission) }} comm.</span>
                </div>
            </div>

            <div class="activity-day-box">
                <div v-for="line in selectedCalendarBucket.items" :key="`cal-${line.id}`" class="ledger-day-row">
                    <span
                        class="ledger-day-icon"
                        :class="{ 'is-split': isSplit(line) }"
                        :title="isSplit(line) ? 'Shared split job' : 'Service job'"
                    >
                        <Icon icon="ri:scissors-2-line" />
                    </span>

                    <span class="min-w-0 d-flex flex-column gap-1">
                        <span class="d-flex align-items-baseline gap-2 min-w-0">
                            <span class="fw-semibold text-black text-truncate font-size-13">{{ line.product_name }}</span>
                            <span class="text-muted font-size-12 text-nowrap flex-shrink-0">Qty {{ line.quantity ?? 1 }}</span>
                        </span>
                        <span class="text-muted font-size-12 text-truncate">
                            <span class="fw-medium text-dark">{{ line.order_number }}</span>
                            <template v-if="line.branch"> · {{ line.branch }}</template>
                            <span class="ledger-mobile-meta">
                                · Sale {{ formatKES(line.sales_value_kes) }}
                                <template v-if="isSplit(line)"> · {{ splitPct(line) }}% split</template>
                            </span>
                        </span>
                    </span>

                    <span class="ledger-col-share text-end text-nowrap">
                        <span v-if="isSplit(line)" class="badge bg-info-subtle text-info rounded-1 font-size-11">
                            {{ splitPct(line) }}% split
                        </span>
                        <span v-else class="text-muted font-size-12">100%</span>
                    </span>

                    <span class="ledger-col-sales text-end text-nowrap">
                        <span class="d-block text-dark font-size-13 ledger-day-num">{{ formatKES(line.sales_value_kes) }}</span>
                        <span class="d-block text-muted font-size-11">Sale value</span>
                    </span>

                    <span class="text-end text-nowrap">
                        <span class="d-block fw-semibold text-success font-size-13 ledger-day-num">{{ formatKES(line.commission_kes) }}</span>
                        <span class="d-block text-muted font-size-11">Commission</span>
                    </span>

                    <span
                        class="text-end text-muted font-size-12 activity-time"
                        :title="line.at ? longWhen(line.at) : ''"
                    >
                        {{ line.at ? timeOf(line.at) : '—' }}
                    </span>
                </div>
            </div>
        </div>
        <div v-else-if="selectedDayEmptyLabel" class="border rounded-2 px-3 py-3 text-center text-muted font-size-13 bg-white">
            No completed service jobs on <strong class="text-dark">{{ selectedDayEmptyLabel }}</strong>. Pick any highlighted day above to inspect jobs.
        </div>
    </div>

    <!-- Detailed mode (default): each Nairobi day grouped in its own bordered box -->
    <div v-else class="trail-list py-0">
        <div v-for="day in groupedDays" :key="day.key" class="activity-day">
            <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 px-1">
                <div class="min-w-0">
                    <span class="fw-semibold text-black font-size-14">{{ day.label }}</span>
                    <span v-if="day.sublabel" class="text-muted fw-normal font-size-12 ms-1">· {{ day.sublabel }}</span>
                </div>
                <div class="text-muted font-size-12 d-inline-flex flex-wrap align-items-center gap-1 ledger-day-num">
                    <span>{{ day.items.length }} {{ day.items.length === 1 ? 'job' : 'jobs' }}</span>
                    <span aria-hidden="true">·</span>
                    <span>{{ formatKES(day.totalSales) }} sales</span>
                    <span aria-hidden="true">·</span>
                    <span class="fw-semibold text-success">{{ formatKES(day.totalCommission) }} comm.</span>
                </div>
            </div>

            <div class="activity-day-box">
                <div v-for="line in day.items" :key="line.id" class="ledger-day-row">
                    <span
                        class="ledger-day-icon"
                        :class="{ 'is-split': isSplit(line) }"
                        :title="isSplit(line) ? 'Shared split job' : 'Service job'"
                    >
                        <Icon icon="ri:scissors-2-line" />
                    </span>

                    <span class="min-w-0 d-flex flex-column gap-1">
                        <span class="d-flex align-items-baseline gap-2 min-w-0">
                            <span class="fw-semibold text-black text-truncate font-size-13">{{ line.product_name }}</span>
                            <span class="text-muted font-size-12 text-nowrap flex-shrink-0">Qty {{ line.quantity ?? 1 }}</span>
                        </span>
                        <span class="text-muted font-size-12 text-truncate">
                            <span class="fw-medium text-dark">{{ line.order_number }}</span>
                            <template v-if="line.branch"> · {{ line.branch }}</template>
                            <span class="ledger-mobile-meta">
                                · Sale {{ formatKES(line.sales_value_kes) }}
                                <template v-if="isSplit(line)"> · {{ splitPct(line) }}% split</template>
                            </span>
                        </span>
                    </span>

                    <span class="ledger-col-share text-end text-nowrap">
                        <span v-if="isSplit(line)" class="badge bg-info-subtle text-info rounded-1 font-size-11">
                            {{ splitPct(line) }}% split
                        </span>
                        <span v-else class="text-muted font-size-12">100%</span>
                    </span>

                    <span class="ledger-col-sales text-end text-nowrap">
                        <span class="d-block text-dark font-size-13 ledger-day-num">{{ formatKES(line.sales_value_kes) }}</span>
                        <span class="d-block text-muted font-size-11">Sale value</span>
                    </span>

                    <span class="text-end text-nowrap">
                        <span class="d-block fw-semibold text-success font-size-13 ledger-day-num">{{ formatKES(line.commission_kes) }}</span>
                        <span class="d-block text-muted font-size-11">Commission</span>
                    </span>

                    <span
                        class="text-end text-muted font-size-12 activity-time"
                        :title="line.at ? longWhen(line.at) : ''"
                    >
                        {{ line.at ? timeOf(line.at) : '—' }}
                    </span>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// CompletedJobLedgerDays — groups completed service job rows by
// Nairobi day (newest first) using the same day-box grammar as
// Activity.Days, with per-day sales & commission totals.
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
import { formatDateTime } from '@/utils/dates'
import { dayKey, dayLabel, timeOf, longWhen } from '@/pages/ActivityLog/helpers/activityMeta'

const props = defineProps({
    lines: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    viewMode: { type: String, default: 'detailed' },
    weekStartsOn: { type: Number, default: 1 },
    referenceDate: { type: [Date, String], default: null },
    skeletonDays: { type: Number, default: 2 },
    skeletonRowsPerDay: { type: Number, default: 2 },
})

const NAIROBI_TZ = 'Africa/Nairobi'
const weekdayFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: NAIROBI_TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
})

function isSplit(line) {
    return Number(line?.share ?? 1) < 1
}

function splitPct(line) {
    return Math.round(Number(line?.share ?? 1) * 100)
}

function toTimestamp(iso) {
    if (!iso) return 0
    const ms = Date.parse(iso)
    return Number.isFinite(ms) ? ms : 0
}

const sortedLines = computed(() =>
    [...(props.lines || [])].sort((a, b) => toTimestamp(b?.at) - toTimestamp(a?.at)),
)

const groupedDays = computed(() => {
    const byKey = new Map()

    for (const line of sortedLines.value) {
        const hasValidDate = !!(line?.at && Number.isFinite(Date.parse(line.at)))
        const key = hasValidDate ? dayKey(line.at) : 'undated'

        if (!byKey.has(key)) {
            const label = hasValidDate ? dayLabel(line.at) : 'Other dates'
            const sublabel = hasValidDate && (label === 'Today' || label === 'Yesterday')
                ? weekdayFormatter.format(new Date(line.at))
                : ''
            byKey.set(key, {
                key,
                label,
                sublabel,
                items: [],
                totalSales: 0,
                totalCommission: 0,
                totalQty: 0,
                splitCount: 0,
                serviceNames: new Set(),
                branchNames: new Set(),
            })
        }

        const bucket = byKey.get(key)
        bucket.items.push(line)
        bucket.totalSales += Number(line?.sales_value_kes || 0)
        bucket.totalCommission += Number(line?.commission_kes || 0)
        bucket.totalQty += Number(line?.quantity || 1)
        if (isSplit(line)) bucket.splitCount++
        if (line?.product_name) bucket.serviceNames.add(line.product_name)
        if (line?.branch) bucket.branchNames.add(line.branch)
    }

    return Array.from(byKey.values()).map((bucket) => {
        const services = Array.from(bucket.serviceNames)
        const branches = Array.from(bucket.branchNames)
        const servicesLabel = services.length <= 2
            ? services.join(', ')
            : `${services.slice(0, 2).join(', ')} +${services.length - 2} more`
        const branchLabel = branches.length === 1
            ? branches[0]
            : (branches.length > 1 ? `${branches.length} branches` : '')

        return {
            ...bucket,
            totalQty: Math.round(bucket.totalQty * 100) / 100,
            distinctServicesCount: services.length,
            servicesLabel,
            branchLabel,
        }
    })
})

const groupedDayMap = computed(() => {
    const m = new Map()
    for (const d of groupedDays.value) m.set(d.key, d)
    return m
})

const selectedDayKey = ref('')
const activeMonthPrefix = ref('')

const calendarMonthTotals = computed(() => {
    const prefix = activeMonthPrefix.value || ''
    let activeDays = 0
    let jobs = 0
    let commission = 0
    for (const d of groupedDays.value) {
        if (prefix && d.key.startsWith(prefix)) {
            activeDays++
            jobs += d.items.length
            commission += d.totalCommission
        }
    }
    return { activeDays, jobs, commission }
})

const selectedCalendarBucket = computed(() =>
    selectedDayKey.value ? (groupedDayMap.value.get(selectedDayKey.value) || null) : null,
)

const selectedDayEmptyLabel = computed(() => {
    if (!selectedDayKey.value || selectedCalendarBucket.value) return ''
    const dt = parseISO(selectedDayKey.value)
    return isValid(dt) ? format(dt, 'EEE, d MMM yyyy') : ''
})
</script>
