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
                <DateRangePicker v-model:dateFrom="dateFrom" v-model:dateTo="dateTo" />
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

        <!-- 3. LEDGER TABLE BAND (SIMPLE LOGS TABLE, FILLS REMAINING HEIGHT) -->
        <div class="border-top flex-grow-1 d-flex flex-column">
            <div v-if="loading" class="table-responsive flex-grow-1">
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
                        <tr v-for="n in 4" :key="`clsk-${n}`">
                            <td>
                                <SkeletonLoader width="118px" height="13px" custom-radius="4px" class="mb-1" />
                                <SkeletonLoader width="84px" height="11px" custom-radius="4px" />
                            </td>
                            <td>
                                <SkeletonLoader width="110px" height="13px" custom-radius="4px" class="mb-1" />
                                <SkeletonLoader width="42px" height="11px" custom-radius="4px" />
                            </td>
                            <td><SkeletonLoader width="54px" height="12px" custom-radius="4px" /></td>
                            <td class="text-end"><SkeletonLoader width="44px" height="16px" custom-radius="4px" class="ms-auto" /></td>
                            <td class="text-end"><SkeletonLoader width="74px" height="12px" custom-radius="4px" class="ms-auto" /></td>
                            <td class="text-end"><SkeletonLoader width="74px" height="13px" custom-radius="4px" class="ms-auto" /></td>
                        </tr>
                    </tbody>
                </table>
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

            <template v-else>
                <div class="table-responsive flex-grow-1">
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
                            <tr v-for="line in ledgerLines" :key="line.id">
                                <td class="text-nowrap">
                                    <span class="d-block fw-semibold text-dark">{{ line.order_number }}</span>
                                    <small class="text-muted">{{ line.at ? formatDateTime(line.at) : '—' }}</small>
                                </td>
                                <td>
                                    <span class="d-block fw-semibold text-dark">{{ line.product_name }}</span>
                                    <small class="text-muted">Qty {{ line.quantity }}</small>
                                </td>
                                <td class="text-muted">{{ line.branch || '—' }}</td>
                                <td class="text-end">
                                    <span v-if="Number(line.share) < 1" class="badge bg-info-subtle text-info rounded-1 font-size-12">
                                        {{ Math.round(Number(line.share) * 100) }}% split
                                    </span>
                                    <span v-else class="text-muted small">100%</span>
                                </td>
                                <td class="text-end text-nowrap">{{ formatKES(line.sales_value_kes) }}</td>
                                <td class="text-end text-nowrap fw-semibold text-success">{{ formatKES(line.commission_kes) }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <small class="text-muted">
                        Showing {{ ledgerLines.length }} {{ ledgerLines.length === 1 ? 'service job' : 'service jobs' }}
                    </small>
                    <small class="fw-semibold text-dark">
                        Period total: {{ formatKES(ledgerTotalCommission) }}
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
import { format, subDays } from 'date-fns'

// API
import CommissionsAPI from '@/api/commissions'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import StaffLedgerExportModal from './StaffLedgerExportModal.vue'

// Utils
import { formatKES } from '@/utils/currency'
import { formatDateTime } from '@/utils/dates'

const props = defineProps({
    workerId: { type: String, required: true },
    workerName: { type: String, default: '' },
})

const dateFrom = ref(subDays(new Date(), 29))
const dateTo = ref(new Date())
const loading = ref(true)
const loadError = ref('')
const ledgerLines = ref([])
const showExportModal = ref(false)

const ledgerTotalCommission = computed(() =>
    ledgerLines.value.reduce((sum, l) => sum + Number(l.commission_kes || 0), 0),
)

const ledgerTotalSales = computed(() =>
    ledgerLines.value.reduce((sum, l) => sum + Number(l.sales_value_kes || 0), 0),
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
