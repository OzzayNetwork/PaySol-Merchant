<template>
    <div class="card flat-card mb-0 d-flex flex-column">
        <!-- 1. TOP BAND: HEADER & UNIFORM-HEIGHT FILTERS AT THE TOP -->
        <div class="staff-dash-section d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div>
                <h5 class="fw-semibold text-black mb-1">Sales &amp; receipts</h5>
                <p class="text-muted font-size-13 mb-0">
                    Sales receipts rung up by {{ staffName || 'this staff member' }}, including discounts, voids, and payment checks.
                </p>
            </div>
            <div class="d-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar">
                <div class="btn-group" role="group" aria-label="Filter orders by status">
                    <button
                        v-for="opt in ORDER_FILTERS"
                        :key="opt.key"
                        type="button"
                        class="btn"
                        :class="activeFilter === opt.key ? 'btn-primary' : 'btn-white border'"
                        @click="setFilter(opt.key)"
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
                                    <template v-if="loading && !orders.length && !summary">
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

        <!-- 3. RECEIPTS TABLE BAND (SIMPLE LOGS TABLE, FILLS REMAINING HEIGHT) -->
        <div class="border-top flex-grow-1 d-flex flex-column">
            <div v-if="loading" class="table-responsive flex-grow-1">
                <table class="table verticle-middle mb-0 simple-log-table">
                    <thead class="table-light text-nowrap">
                        <tr>
                            <th>Receipt &amp; Date</th>
                            <th>Customer / Channel</th>
                            <th>Items</th>
                            <th>Payment</th>
                            <th>Status</th>
                            <th class="text-end">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="n in 4" :key="`srsk-${n}`">
                            <td>
                                <SkeletonLoader width="122px" height="13px" custom-radius="4px" class="mb-1" />
                                <SkeletonLoader width="92px" height="11px" custom-radius="4px" />
                            </td>
                            <td>
                                <SkeletonLoader width="104px" height="13px" custom-radius="4px" class="mb-1" />
                                <SkeletonLoader width="60px" height="11px" custom-radius="4px" />
                            </td>
                            <td><SkeletonLoader width="48px" height="12px" custom-radius="4px" /></td>
                            <td><SkeletonLoader width="72px" height="16px" custom-radius="4px" /></td>
                            <td><SkeletonLoader width="68px" height="18px" custom-radius="4px" /></td>
                            <td class="text-end"><SkeletonLoader width="76px" height="13px" custom-radius="4px" class="ms-auto" /></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div v-else-if="loadError" class="card-body p-4 text-center flex-grow-1 d-flex flex-column align-items-center justify-content-center">
                <p class="text-danger mb-2">{{ loadError }}</p>
                <button type="button" class="btn btn-sm btn-white border" @click="loadOrders(1)">Retry</button>
            </div>

            <div v-else-if="!orders.length" class="card-body p-5 text-center text-muted flex-grow-1 d-flex flex-column align-items-center justify-content-center">
                <Icon icon="ri:bill-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                <div class="fw-semibold text-dark mb-1">No receipts in these dates</div>
                <p class="small mb-0">Sales completed or voided by {{ staffName || 'this staff member' }} will appear here.</p>
            </div>

            <template v-else>
                <div class="table-responsive flex-grow-1">
                    <table class="table table-hover verticle-middle mb-0 simple-log-table">
                        <thead class="table-light text-nowrap">
                            <tr>
                                <th>Receipt &amp; Date</th>
                                <th>Customer / Channel</th>
                                <th>Items</th>
                                <th>Payment</th>
                                <th>Status</th>
                                <th class="text-end">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="o in orders" :key="o.id">
                                <td class="text-nowrap">
                                    <router-link :to="`/receipts?q=${encodeURIComponent(o.order_number)}`" class="fw-semibold text-primary text-decoration-none d-block">
                                        {{ o.order_number }}
                                    </router-link>
                                    <small class="text-muted">{{ o.created_at ? formatDateTime(o.created_at) : '—' }}</small>
                                </td>
                                <td>
                                    <span class="d-block fw-semibold text-dark">{{ o.customer?.name || 'Walk-in customer' }}</span>
                                    <small class="text-muted text-capitalize">
                                        {{ o.channel || 'counter' }}
                                        <template v-if="o.branch?.name"> · {{ o.branch.name }}</template>
                                    </small>
                                </td>
                                <td>
                                    <span class="d-block text-dark">{{ o.items_sum_quantity ?? o.items_count ?? (o.items?.length || 0) }}</span>
                                    <small v-if="Number(o.discount_amount) > 0" class="text-warning">Disc -{{ formatKES(o.discount_amount) }}</small>
                                </td>
                                <td>
                                    <span class="badge bg-light border text-dark font-size-12 text-capitalize">
                                        {{ paymentSummary(o) }}
                                    </span>
                                </td>
                                <td>
                                    <span
                                        class="badge rounded-1 font-size-12 text-capitalize"
                                        :class="orderStatusBadge(o.order_status)"
                                    >
                                        {{ String(o.order_status || 'completed').replace('_', ' ') }}
                                    </span>
                                    <span
                                        v-if="o.verification_status === 'flagged'"
                                        class="badge bg-danger-subtle text-danger rounded-1 font-size-12 ms-1"
                                    >
                                        Flagged
                                    </span>
                                </td>
                                <td class="text-end text-nowrap fw-semibold text-dark">
                                    {{ formatKES(o.total_amount) }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <small class="text-muted">Showing {{ orders.length }} of {{ meta.total || orders.length }} receipts</small>
                    <div v-if="(meta.last_page || 1) > 1" class="btn-group btn-group-sm">
                        <button type="button" class="btn btn-white border" :disabled="page <= 1" @click="loadOrders(page - 1)">Previous</button>
                        <button type="button" class="btn btn-white border" :disabled="page >= meta.last_page" @click="loadOrders(page + 1)">Next</button>
                    </div>
                </div>
            </template>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffSalesSection — receipts, discounts, voids, and payment
// confirmation flags for sales handled by a single staff user.
// ---------------------------------------------------------------
import { ref, computed, watch, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import { format, subDays } from 'date-fns'

// API
import SalesAPI from '@/api/sales'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'

// Utils
import { formatKES } from '@/utils/currency'
import { formatDateTime } from '@/utils/dates'

const ORDER_FILTERS = [
    { key: 'all', label: 'All' },
    { key: 'voided', label: 'Voided' },
    { key: 'flagged', label: 'Flagged' },
]

const props = defineProps({
    userId: { type: [Number, String], required: true },
    staffName: { type: String, default: '' },
})

const loading = ref(true)
const loadError = ref('')
const orders = ref([])
const meta = ref({ total: 0, last_page: 1, summary: null })
const page = ref(1)
const activeFilter = ref('all')
const dateFrom = ref(subDays(new Date(), 29))
const dateTo = ref(new Date())

const summary = computed(() => meta.value?.summary || null)
const flaggedOrPending = computed(() =>
    Number(summary.value?.flagged_count || 0) + Number(summary.value?.pending_verification_count || 0),
)

const statCards = computed(() => {
    const receiptsCount = summary.value?.total_receipts ?? meta.value?.total ?? 0
    const salesTotal = summary.value?.total_sales_value || 0
    const itemsSold = summary.value?.items_sold ?? 0
    const attentionCount = flaggedOrPending.value
    return [
        {
            key: 'receipts',
            label: 'Receipts handled',
            value: String(receiptsCount),
            note: activeFilter.value === 'all' ? 'In selected dates' : `Filter: ${activeFilter.value}`,
            icon: 'ri:bill-line',
            iconClass: 'bg-primary bg-soft text-primary',
        },
        {
            key: 'sales',
            label: 'Total sales value',
            value: formatKES(salesTotal, { decimals: 0 }),
            note: 'Gross order value',
            icon: 'ri:cash-line',
            iconClass: 'bg-success bg-soft text-success',
        },
        {
            key: 'items',
            label: 'Items sold',
            value: String(itemsSold),
            note: 'Units & services',
            icon: 'ri:shopping-bag-3-line',
            iconClass: 'bg-info bg-soft text-info',
        },
        {
            key: 'flagged',
            label: 'Flagged / unverified',
            value: String(attentionCount),
            note: attentionCount > 0 ? 'Needs manager check' : 'All confirmed',
            valueClass: attentionCount > 0 ? 'text-warning' : 'text-success',
            icon: attentionCount > 0 ? 'ri:alert-line' : 'ri:shield-check-line',
            iconClass: attentionCount > 0 ? 'bg-warning bg-soft text-warning' : 'bg-success bg-soft text-success',
        },
    ]
})

function paymentSummary(order) {
    const methods = (order.payments || []).map((p) => p.method || p.payment_method?.name).filter(Boolean)
    if (!methods.length) return order.payment_status || 'Unpaid'
    const unique = [...new Set(methods)]
    return unique.length > 1 ? `Split (${unique.join(' + ')})` : unique[0]
}

function orderStatusBadge(status) {
    if (status === 'voided') return 'bg-danger-subtle text-danger'
    if (status === 'refunded' || status === 'partially_refunded') return 'bg-warning-subtle text-warning'
    if (status === 'pending_payment') return 'bg-info-subtle text-info'
    return 'bg-success-subtle text-success'
}

async function loadOrders(targetPage = 1) {
    if (!props.userId) return
    page.value = targetPage
    loading.value = true
    loadError.value = ''
    try {
        const params = {
            cashier_id: props.userId,
            page: targetPage,
            per_page: 20,
        }
        if (activeFilter.value === 'voided') params.status = 'voided'
        if (activeFilter.value === 'flagged') params.verification_status = 'flagged'
        if (dateFrom.value) params.from = format(dateFrom.value, 'yyyy-MM-dd')
        if (dateTo.value) params.to = format(dateTo.value, 'yyyy-MM-dd')

        const { data } = await SalesAPI.list(params)
        orders.value = data.data || []
        meta.value = data.meta || { total: orders.value.length, last_page: 1, summary: null }
    } catch (err) {
        console.error('Error fetching staff receipts:', err)
        loadError.value = err.response?.data?.message || 'Could not load receipts for this staff member.'
    } finally {
        loading.value = false
    }
}

function setFilter(key) {
    activeFilter.value = key
    loadOrders(1)
}

let dateTimer = null
watch([dateFrom, dateTo], () => {
    clearTimeout(dateTimer)
    dateTimer = setTimeout(() => loadOrders(1), 50)
})

watch(() => props.userId, () => loadOrders(1))
onMounted(() => loadOrders(1))
</script>
