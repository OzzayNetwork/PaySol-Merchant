<template>
    <div class="card flat-card mb-0 d-flex flex-column">
        <!-- 1. TOP BAND: HEADER & UNIFORM-HEIGHT FILTERS AT THE TOP -->
        <div class="staff-dash-section d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div>
                <h5 class="fw-semibold text-black mb-1">Shifts &amp; cash handling</h5>
                <p class="text-muted font-size-13 mb-0">
                    POS shifts opened, joined, or closed by {{ staffName || 'this staff member' }}, including cash reconciliation variances.
                </p>
            </div>
            <div class="d-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar">
                <div class="btn-group" role="group" aria-label="Filter shifts by status">
                    <button
                        v-for="opt in STATUS_FILTERS"
                        :key="opt.value"
                        type="button"
                        class="btn"
                        :class="statusFilter === opt.value ? 'btn-primary' : 'btn-white border'"
                        @click="setStatus(opt.value)"
                    >
                        {{ opt.label }}
                    </button>
                </div>
                <DateRangePicker v-model:dateFrom="dateFrom" v-model:dateTo="dateTo" />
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
                                    <template v-if="loading && !shifts.length">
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

        <!-- 3. SHIFTS LEDGER TABLE BAND (SIMPLE LOGS TABLE, FILLS REMAINING HEIGHT) -->
        <div class="border-top flex-grow-1 d-flex flex-column">
            <div v-if="loading" class="table-responsive flex-grow-1">
                <table class="table verticle-middle mb-0 simple-log-table">
                    <thead class="table-light text-nowrap">
                        <tr>
                            <th>Shift</th>
                            <th>Branch</th>
                            <th>Role</th>
                            <th class="text-end">Float</th>
                            <th class="text-end">Sales</th>
                            <th class="text-end">Cash variance</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="n in 4" :key="`shrsk-${n}`">
                            <td>
                                <SkeletonLoader width="112px" height="13px" custom-radius="4px" class="mb-1" />
                                <SkeletonLoader width="88px" height="11px" custom-radius="4px" />
                            </td>
                            <td><SkeletonLoader width="64px" height="12px" custom-radius="4px" /></td>
                            <td><SkeletonLoader width="52px" height="18px" custom-radius="4px" /></td>
                            <td class="text-end"><SkeletonLoader width="68px" height="12px" custom-radius="4px" class="ms-auto" /></td>
                            <td class="text-end"><SkeletonLoader width="76px" height="12px" custom-radius="4px" class="ms-auto" /></td>
                            <td class="text-end"><SkeletonLoader width="72px" height="16px" custom-radius="4px" class="ms-auto" /></td>
                            <td><SkeletonLoader width="52px" height="18px" custom-radius="4px" /></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div v-else-if="loadError" class="card-body p-4 text-center flex-grow-1 d-flex flex-column align-items-center justify-content-center">
                <p class="text-danger mb-2">{{ loadError }}</p>
                <button type="button" class="btn btn-sm btn-white border" @click="loadShifts(1)">Retry</button>
            </div>

            <div v-else-if="!shifts.length" class="card-body p-5 text-center text-muted flex-grow-1 d-flex flex-column align-items-center justify-content-center">
                <Icon icon="ri:time-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                <div class="fw-semibold text-dark mb-1">No shifts recorded in these dates</div>
                <p class="small mb-0">Shifts opened, joined, or closed by {{ staffName || 'this person' }} will appear here with cash reconciliation figures.</p>
            </div>

            <template v-else>
                <div class="table-responsive flex-grow-1">
                    <table class="table table-hover verticle-middle mb-0 simple-log-table">
                        <thead class="table-light text-nowrap">
                            <tr>
                                <th>Shift</th>
                                <th>Branch</th>
                                <th>Role</th>
                                <th class="text-end">Opening float</th>
                                <th class="text-end">Shift sales</th>
                                <th class="text-end">Cash variance</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="s in shifts" :key="s.id">
                                <td class="text-nowrap">
                                    <span class="d-block fw-semibold text-dark">{{ s.shift_number }}</span>
                                    <small class="text-muted">
                                        {{ s.opened_at ? formatDateTime(s.opened_at) : '—' }}
                                        <template v-if="s.closed_at"> → {{ formatDateTime(s.closed_at) }}</template>
                                    </small>
                                </td>
                                <td class="text-muted">{{ s.branch?.name || '—' }}</td>
                                <td>
                                    <span
                                        class="badge rounded-1 font-size-12"
                                        :class="s.opened_by?.id === userId ? 'bg-primary-subtle text-primary' : 'bg-light border text-dark'"
                                    >
                                        {{ s.opened_by?.id === userId ? 'Lead' : 'Team cashier' }}
                                    </span>
                                </td>
                                <td class="text-end text-nowrap">{{ formatKES(s.opening_float) }}</td>
                                <td class="text-end text-nowrap">
                                    <span class="d-block fw-semibold text-dark">{{ formatKES(s.total_sales_amount) }}</span>
                                    <small class="text-muted">{{ s.total_sales_count || 0 }} {{ s.total_sales_count === 1 ? 'sale' : 'sales' }}</small>
                                </td>
                                <td class="text-end text-nowrap">
                                    <span v-if="s.status !== 'closed' || s.cash_variance == null" class="text-muted small">Pending close</span>
                                    <span v-else-if="Math.abs(Number(s.cash_variance)) < 0.01" class="badge bg-success-subtle text-success rounded-1 font-size-12">
                                        Balanced
                                    </span>
                                    <span
                                        v-else
                                        class="badge rounded-1 font-size-12"
                                        :class="Number(s.cash_variance) < 0 ? 'bg-danger-subtle text-danger' : 'bg-warning-subtle text-warning'"
                                    >
                                        {{ Number(s.cash_variance) < 0 ? `Short ${formatKES(Math.abs(Number(s.cash_variance)))}` : `Over +${formatKES(s.cash_variance)}` }}
                                    </span>
                                </td>
                                <td>
                                    <span
                                        class="badge rounded-1 font-size-12 text-capitalize"
                                        :class="s.status === 'open' ? 'bg-success-subtle text-success' : 'bg-light border text-muted'"
                                    >
                                        {{ s.status }}
                                    </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <small class="text-muted">Showing {{ shifts.length }} of {{ meta.total || shifts.length }} shifts</small>
                    <div v-if="(meta.last_page || 1) > 1" class="btn-group btn-group-sm">
                        <button type="button" class="btn btn-white border" :disabled="page <= 1" @click="loadShifts(page - 1)">Previous</button>
                        <button type="button" class="btn btn-white border" :disabled="page >= meta.last_page" @click="loadShifts(page + 1)">Next</button>
                    </div>
                </div>
            </template>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffShiftsSection — shifts opened, joined, or closed by a
// single staff user, showing floats, sales, and cash variances.
// ---------------------------------------------------------------
import { ref, computed, watch, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import { format, subDays } from 'date-fns'

// API
import ShiftsAPI from '@/api/shifts'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'

// Utils
import { formatKES } from '@/utils/currency'
import { formatDateTime } from '@/utils/dates'

const STATUS_FILTERS = [
    { value: '', label: 'All' },
    { value: 'open', label: 'Open' },
    { value: 'closed', label: 'Closed' },
]

const props = defineProps({
    userId: { type: [Number, String], required: true },
    staffName: { type: String, default: '' },
})

const loading = ref(true)
const loadError = ref('')
const shifts = ref([])
const meta = ref({ total: 0, last_page: 1 })
const page = ref(1)
const statusFilter = ref('')
const dateFrom = ref(subDays(new Date(), 29))
const dateTo = ref(new Date())

const openCount = computed(() => shifts.value.filter((s) => s.status === 'open').length)
const totalShiftSales = computed(() => shifts.value.reduce((acc, s) => acc + Number(s.total_sales_amount || 0), 0))
const closedVariances = computed(() => shifts.value.filter((s) => s.status === 'closed' && s.cash_variance != null))
const netVariance = computed(() => closedVariances.value.reduce((acc, s) => acc + Number(s.cash_variance || 0), 0))

const netVarianceLabel = computed(() => {
    if (!closedVariances.value.length) return 'KES 0'
    if (Math.abs(netVariance.value) < 0.01) return 'Balanced'
    return netVariance.value < 0
        ? `-${formatKES(Math.abs(netVariance.value), { decimals: 0 })}`
        : `+${formatKES(netVariance.value, { decimals: 0 })}`
})

const netVarianceClass = computed(() => {
    if (!closedVariances.value.length || Math.abs(netVariance.value) < 0.01) return 'text-success'
    return netVariance.value < 0 ? 'text-danger' : 'text-warning'
})

const statCards = computed(() => {
    const variance = netVariance.value
    const hasClosed = closedVariances.value.length > 0
    const isBalanced = !hasClosed || Math.abs(variance) < 0.01
    return [
        {
            key: 'shifts',
            label: 'Total shifts',
            value: String(meta.value?.total || shifts.value.length),
            note: 'In selected dates',
            icon: 'ri:time-line',
            iconClass: 'bg-primary bg-soft text-primary',
        },
        {
            key: 'open',
            label: 'Open now',
            value: String(openCount.value),
            note: openCount.value > 0 ? 'Active till shift' : 'All shifts closed',
            icon: 'ri:store-2-line',
            iconClass: openCount.value > 0 ? 'bg-success bg-soft text-success' : 'bg-secondary bg-soft text-dark',
        },
        {
            key: 'sales',
            label: 'Shift sales total',
            value: formatKES(totalShiftSales.value, { decimals: 0 }),
            note: 'Recorded across shifts',
            icon: 'ri:cash-line',
            iconClass: 'bg-info bg-soft text-info',
        },
        {
            key: 'variance',
            label: 'Net cash variance',
            value: netVarianceLabel.value,
            note: hasClosed ? `${closedVariances.value.length} closed counted` : 'No closed shifts',
            valueClass: netVarianceClass.value,
            icon: isBalanced ? 'ri:scales-3-line' : 'ri:error-warning-line',
            iconClass: isBalanced
                ? 'bg-success bg-soft text-success'
                : (variance < 0 ? 'bg-danger bg-soft text-danger' : 'bg-warning bg-soft text-warning'),
        },
    ]
})

async function loadShifts(targetPage = 1) {
    if (!props.userId) return
    page.value = targetPage
    loading.value = true
    loadError.value = ''
    try {
        const params = {
            user_id: props.userId,
            page: targetPage,
            per_page: 20,
        }
        if (statusFilter.value) params.status = statusFilter.value
        if (dateFrom.value) params.date_from = format(dateFrom.value, 'yyyy-MM-dd')
        if (dateTo.value) params.date_to = format(dateTo.value, 'yyyy-MM-dd')

        const { data } = await ShiftsAPI.list(params)
        shifts.value = data.data || []
        meta.value = data.meta || { total: shifts.value.length, last_page: 1 }
    } catch (err) {
        console.error('Error fetching staff shifts:', err)
        loadError.value = err.response?.data?.message || 'Could not load shifts for this staff member.'
    } finally {
        loading.value = false
    }
}

function setStatus(val) {
    statusFilter.value = val
    loadShifts(1)
}

let dateTimer = null
watch([dateFrom, dateTo], () => {
    clearTimeout(dateTimer)
    dateTimer = setTimeout(() => loadShifts(1), 50)
})

watch(() => props.userId, () => loadShifts(1))
onMounted(() => loadShifts(1))
</script>
