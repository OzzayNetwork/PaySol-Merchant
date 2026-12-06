<template>
    <div class="card flat-card mb-0 d-flex flex-column">
        <!-- 1. TOP BAND: HEADER, DATE PICKER & DOWNLOAD AT THE TOP -->
        <div class="staff-dash-section d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div>
                <h5 class="fw-semibold text-black mb-1">Completed jobs ledger</h5>
                <p class="text-muted font-size-13 mb-0">
                    Every completed service attributed to {{ workerName || 'this provider' }} for the chosen dates.
                </p>
            </div>
            <div class="d-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar">
                <PayCycleQuickBar
                    v-model:date-from="dateFrom"
                    v-model:date-to="dateTo"
                />
                <button
                    type="button"
                    class="btn btn-white border d-inline-flex align-items-center gap-1"
                    :disabled="loading"
                    title="Export PDF, Excel, or CSV ledger"
                    @click="showExportModal = true"
                >
                    <Icon icon="ri:download-2-line" />
                    <span>Download</span>
                </button>
            </div>
        </div>

        <!-- 2. STAT CARDS BAND (INSIDE SAME CARD) -->
        <div class="staff-dash-section">
            <div class="row g-3">
                <div v-for="card in statCards" :key="card.key" class="col-sm-6 col-xl-3">
                    <div class="card mini-stats-wid flat-card mb-0 h-100">
                        <div class="card-body p-3">
                            <div class="d-flex align-items-start">
                                <div class="flex-grow-1 min-w-0">
                                    <p class="text-muted fw-medium mb-1 text-truncate font-size-13">{{ card.label }}</p>
                                    <template v-if="loading && !ledgerLines.length">
                                        <SkeletonLoader width="65%" height="22px" custom-radius="4px" class="my-1" />
                                        <SkeletonLoader width="55%" height="12px" custom-radius="4px" class="mt-2" />
                                    </template>
                                    <template v-else>
                                        <h4 class="mb-0 fw-bold font-size-20 text-truncate" :class="card.valueClass || 'text-black'">
                                            {{ card.value }}
                                        </h4>
                                        <p class="font-size-12 text-muted mb-0 mt-1 text-truncate">{{ card.note }}</p>
                                    </template>
                                </div>
                                <span class="avatar-sm flex-shrink-0 ms-2">
                                    <span class="avatar-title rounded-circle font-size-20" :class="card.iconClass">
                                        <Icon :icon="card.icon" />
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 3. TABLE SEARCH & FILTERS + LEDGER TABLE (AFTER STATS) -->
        <div class="border-top flex-grow-1 d-flex flex-column">
            <div class="px-3 px-md-4 py-3 border-bottom bg-white d-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar">
                <div class="search-box mb-0 me-0 flex-grow-1" style="min-width: 210px;">
                    <div class="position-relative">
                        <input
                            v-model="searchQuery"
                            type="text"
                            class="form-control bg-light rounded"
                            style="padding-right: 34px;"
                            placeholder="Search order #, service, branch..."
                            spellcheck="false"
                            aria-label="Search completed jobs ledger"
                        />
                        <i class="bx bx-search-alt search-icon fs-4"></i>
                        <i
                            v-if="searchQuery"
                            title="Clear search"
                            style="right: 12px; left: unset;"
                            class="mdi mdi-close search-icon cursor-pointer fs-4"
                            @click="searchQuery = ''"
                        ></i>
                    </div>
                </div>

                <div class="position-relative d-flex flex-shrink-0">
                    <button
                        type="button"
                        class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        <Icon icon="ri:scissors-2-line" class="fs-5" :class="{ 'text-primary': !!serviceFilter }" />
                        <span :class="{ 'text-primary': !!serviceFilter }">{{ serviceFilter || 'Service' }}</span>
                        <i class="mdi mdi-chevron-down fs-5"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 210px; max-height: 280px; overflow-y: auto;">
                        <h6 class="dropdown-header">Service</h6>
                        <a
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: !serviceFilter }"
                            @click="serviceFilter = ''"
                        >
                            All services
                        </a>
                        <a
                            v-for="srv in serviceOptions"
                            :key="`lsrv-${srv}`"
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: serviceFilter === srv }"
                            @click="serviceFilter = srv"
                        >
                            {{ srv }}
                        </a>
                    </div>
                </div>

                <div v-if="branchOptions.length" class="position-relative d-flex flex-shrink-0">
                    <button
                        type="button"
                        class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        <Icon icon="ri:store-2-line" class="fs-5" :class="{ 'text-primary': !!branchFilter }" />
                        <span :class="{ 'text-primary': !!branchFilter }">{{ branchFilter || 'Branch' }}</span>
                        <i class="mdi mdi-chevron-down fs-5"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 190px; max-height: 260px; overflow-y: auto;">
                        <h6 class="dropdown-header">Branch</h6>
                        <a
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: !branchFilter }"
                            @click="branchFilter = ''"
                        >
                            All branches
                        </a>
                        <a
                            v-for="br in branchOptions"
                            :key="`lbr-${br}`"
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: branchFilter === br }"
                            @click="branchFilter = br"
                        >
                            {{ br }}
                        </a>
                    </div>
                </div>

                <div class="position-relative d-flex flex-shrink-0">
                    <button
                        type="button"
                        class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        <Icon icon="ri:pie-chart-2-line" class="fs-5" :class="{ 'text-primary': shareFilter !== 'all' }" />
                        <span :class="{ 'text-primary': shareFilter !== 'all' }">{{ shareFilterLabel }}</span>
                        <i class="mdi mdi-chevron-down fs-5"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 180px;">
                        <h6 class="dropdown-header">Split Share</h6>
                        <a
                            v-for="opt in SHARE_FILTERS"
                            :key="opt.key"
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: shareFilter === opt.key }"
                            @click="shareFilter = opt.key"
                        >
                            {{ opt.label }}
                        </a>
                    </div>
                </div>

                <LedgerViewDropdown v-model="ledgerViewMode" />

                <button
                    v-if="hasActiveTableFilters"
                    type="button"
                    class="btn btn-white border text-muted"
                    @click="clearTableFilters"
                >
                    Clear
                </button>
            </div>
            <div v-if="loading" class="px-3 px-md-4 py-3 flex-grow-1">
                <CompletedJobLedgerDays
                    :lines="[]"
                    :loading="true"
                    :view-mode="ledgerViewMode"
                    :week-starts-on="weekStartsOn"
                    :reference-date="dateTo"
                />
            </div>

            <div v-else-if="loadError" class="card-body p-4 text-center flex-grow-1 d-flex flex-column align-items-center justify-content-center">
                <p class="text-danger mb-2">{{ loadError }}</p>
                <button type="button" class="btn btn-sm btn-white border" @click="loadLedger">Retry</button>
            </div>

            <div v-else-if="!ledgerLines.length" class="card-body p-5 text-center text-muted flex-grow-1 d-flex flex-column align-items-center justify-content-center">
                <Icon icon="ri:bill-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                <div class="fw-semibold text-dark mb-1">No jobs found in these dates</div>
                <p class="small mb-0">Adjust the date range to inspect past service payouts.</p>
            </div>

            <div v-else-if="!filteredLines.length" class="card-body p-5 text-center text-muted flex-grow-1 d-flex flex-column align-items-center justify-content-center">
                <Icon icon="ri:search-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                <div class="fw-semibold text-dark mb-1">No matching jobs</div>
                <p class="font-size-13 mb-3">Adjust your search or filters to inspect other completed jobs.</p>
                <button type="button" class="btn btn-sm btn-white border" @click="clearTableFilters">Clear filters</button>
            </div>

            <template v-else>
                <div class="px-3 px-md-4 py-3 flex-grow-1">
                    <CompletedJobLedgerDays
                        :lines="filteredLines"
                        :view-mode="ledgerViewMode"
                        :week-starts-on="weekStartsOn"
                        :reference-date="dateTo"
                    />
                </div>
                <div class="px-3 px-md-4 py-2 bg-light border-top d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-13">
                    <span class="fw-semibold text-dark">
                        Totals ({{ filteredLines.length }} {{ filteredLines.length === 1 ? 'job' : 'jobs' }}
                        across {{ filteredDaysCount }} {{ filteredDaysCount === 1 ? 'day' : 'days' }}
                        · {{ filteredTotalQty }} qty<template v-if="filteredSplitCount > 0"> · {{ filteredSplitCount }} split</template>)
                    </span>
                    <span class="d-inline-flex flex-wrap align-items-center gap-3 ledger-day-num">
                        <span class="text-dark">Sales: <strong class="fw-semibold">{{ formatKES(filteredTotalSales) }}</strong></span>
                        <span class="text-success">Commission: <strong class="fw-bold">{{ formatKES(filteredTotalCommission) }}</strong></span>
                    </span>
                </div>
                <div class="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <small class="text-muted">
                        Showing {{ filteredLines.length }}<template v-if="hasActiveTableFilters"> of {{ ledgerLines.length }}</template>
                        {{ (hasActiveTableFilters ? ledgerLines.length : filteredLines.length) === 1 ? 'service job' : 'service jobs' }}
                    </small>
                    <small class="fw-semibold text-dark">
                        {{ hasActiveTableFilters ? 'Filtered total' : 'Period total' }}: {{ formatKES(filteredTotalCommission) }}
                    </small>
                </div>
            </template>
        </div>
    </div>

    <StaffLedgerExportModal
        :open="showExportModal"
        :worker-id="workerId"
        :worker-name="workerName"
        :initial-date-from="dateFrom"
        :initial-date-to="dateTo"
        @close="showExportModal = false"
    />
</template>

<script setup>
// ---------------------------------------------------------------
// StaffCommissionLedger — dedicated itemized completed service
// jobs ledger for a provider, rendered as its own left-rail view.
// ---------------------------------------------------------------
import { ref, computed, watch, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import { format } from 'date-fns'

// API
import CommissionsAPI from '@/api/commissions'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import PayCycleQuickBar from '@/components/DatePickers/PayCycleQuickBar.vue'
import CompletedJobLedgerDays from './CompletedJobLedgerDays.vue'
import LedgerViewDropdown from './LedgerViewDropdown.vue'
import StaffLedgerExportModal from './StaffLedgerExportModal.vue'

// Utils
import { useAuthStore } from '@/stores/auth'
import { getPayCycleRanges, resolveWeekStartsOn } from '@/utils/payCycles'
import { formatKES } from '@/utils/currency'
import { dayKey } from '@/pages/ActivityLog/helpers/activityMeta'

const props = defineProps({
    workerId: { type: String, required: true },
    workerName: { type: String, default: '' },
})

const authStore = useAuthStore()
const SHARE_FILTERS = [
    { key: 'all', label: 'All shares' },
    { key: 'full', label: 'Full (100%)' },
    { key: 'split', label: 'Shared split' },
]

const initialCycle = getPayCycleRanges(authStore.workSchedule).current
const weekStartsOn = computed(() => resolveWeekStartsOn(authStore.workSchedule))
const dateFrom = ref(initialCycle.from)
const dateTo = ref(initialCycle.to)
const loading = ref(true)
const loadError = ref('')
const ledgerLines = ref([])
const searchQuery = ref('')
const serviceFilter = ref('')
const branchFilter = ref('')
const shareFilter = ref('all')
const ledgerViewMode = ref('detailed')
const showExportModal = ref(false)

const shareFilterLabel = computed(() =>
    shareFilter.value === 'all'
        ? 'Share'
        : (SHARE_FILTERS.find((o) => o.key === shareFilter.value)?.label || 'Share'),
)

const serviceOptions = computed(() =>
    [...new Set(ledgerLines.value.map((l) => l.product_name).filter(Boolean))].sort(),
)

const branchOptions = computed(() =>
    [...new Set(ledgerLines.value.map((l) => l.branch).filter(Boolean))].sort(),
)

const hasActiveTableFilters = computed(() =>
    !!(searchQuery.value.trim() || serviceFilter.value || branchFilter.value || shareFilter.value !== 'all'),
)

function clearTableFilters() {
    searchQuery.value = ''
    serviceFilter.value = ''
    branchFilter.value = ''
    shareFilter.value = 'all'
}

const filteredLines = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return ledgerLines.value.filter((line) => {
        if (serviceFilter.value && line.product_name !== serviceFilter.value) return false
        if (branchFilter.value && line.branch !== branchFilter.value) return false
        if (shareFilter.value === 'full' && Number(line.share ?? 1) < 1) return false
        if (shareFilter.value === 'split' && Number(line.share ?? 1) >= 1) return false
        if (!q) return true
        return [line.order_number, line.product_name, line.branch]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q))
    })
})

const ledgerTotalCommission = computed(() =>
    ledgerLines.value.reduce((sum, l) => sum + Number(l.commission_kes || 0), 0),
)

const ledgerTotalSales = computed(() =>
    ledgerLines.value.reduce((sum, l) => sum + Number(l.sales_value_kes || 0), 0),
)

const filteredTotalCommission = computed(() =>
    filteredLines.value.reduce((sum, l) => sum + Number(l.commission_kes || 0), 0),
)

const filteredTotalSales = computed(() =>
    filteredLines.value.reduce((sum, l) => sum + Number(l.sales_value_kes || 0), 0),
)

const filteredTotalQty = computed(() =>
    Math.round(filteredLines.value.reduce((sum, l) => sum + Number(l.quantity || 1), 0) * 100) / 100,
)

const filteredSplitCount = computed(() =>
    filteredLines.value.filter((l) => Number(l.share ?? 1) < 1).length,
)

const filteredDaysCount = computed(() =>
    new Set(
        filteredLines.value.map((l) =>
            l?.at && Number.isFinite(Date.parse(l.at)) ? dayKey(l.at) : 'undated',
        ),
    ).size,
)

const statCards = computed(() => {
    const count = ledgerLines.value.length
    const qtyTotal = ledgerLines.value.reduce((sum, l) => sum + Number(l.quantity || 1), 0)
    const splitCount = ledgerLines.value.filter((l) => Number(l.share ?? 1) < 1).length
    const avgCommission = count > 0 ? ledgerTotalCommission.value / count : 0
    return [
        {
            key: 'jobs',
            label: 'Completed jobs',
            value: String(count),
            note: count > 0 ? `${qtyTotal} total qty served` : 'In selected dates',
            icon: 'ri:scissors-2-line',
            iconClass: 'bg-primary bg-soft text-primary',
        },
        {
            key: 'sales',
            label: 'Service sales value',
            value: formatKES(ledgerTotalSales.value, { decimals: 0 }),
            note: 'Gross billed value',
            icon: 'ri:cash-line',
            iconClass: 'bg-info bg-soft text-info',
        },
        {
            key: 'commission',
            label: 'Commission earned',
            value: formatKES(ledgerTotalCommission.value, { decimals: 0 }),
            note: 'Period payout total',
            valueClass: 'text-success',
            icon: 'ri:hand-coin-line',
            iconClass: 'bg-success bg-soft text-success',
        },
        {
            key: 'average',
            label: 'Avg per job',
            value: formatKES(avgCommission, { decimals: 0 }),
            note: splitCount > 0 ? `${splitCount} shared split` : 'Average payout',
            icon: 'ri:bar-chart-2-line',
            iconClass: 'bg-warning bg-soft text-warning',
        },
    ]
})

async function loadLedger() {
    if (!props.workerId) return
    loading.value = true
    loadError.value = ''
    try {
        const params = {}
        if (dateFrom.value) params.from = format(dateFrom.value, 'yyyy-MM-dd')
        if (dateTo.value) params.to = format(dateTo.value, 'yyyy-MM-dd')
        const { data } = await CommissionsAPI.workerBreakdown(props.workerId, params)
        ledgerLines.value = data.data || []
    } catch (err) {
        console.error('Error loading worker job ledger:', err)
        loadError.value = err.response?.data?.message || 'Could not load completed service jobs.'
    } finally {
        loading.value = false
    }
}

let dateTimer = null
watch([dateFrom, dateTo], () => {
    clearTimeout(dateTimer)
    dateTimer = setTimeout(loadLedger, 50)
})

watch(() => props.workerId, loadLedger)
onMounted(loadLedger)

defineExpose({ reload: loadLedger })
</script>
