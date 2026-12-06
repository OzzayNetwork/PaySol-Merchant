<template>
    <div class="provider-services-panel">
        <!-- Empty / not yet a service provider state (for login-only staff accounts) -->
        <div v-if="!resolvedWorkerId && !loadingWorker" class="p-4 text-center">
            <div class="avatar-md mx-auto mb-3">
                <span class="avatar-title rounded-circle bg-primary bg-soft text-primary fs-3">
                    <Icon icon="ri:tools-line" />
                </span>
            </div>
            <h5 class="fw-bold text-dark mb-2">Not enabled as a service provider yet</h5>
            <p class="text-muted font-size-13 mx-auto mb-3" style="max-width: 420px;">
                Turn on service-provider tracking for <strong>{{ personName || 'this team member' }}</strong> to assign services, set custom commission cuts, and track earnings from Counter POS checkout.
            </p>
            <button
                type="button"
                class="btn btn-primary"
                :disabled="enabling || !userId"
                @click="enableProvider"
            >
                <i v-if="enabling" class="bx bx-loader bx-spin me-1"></i>
                <Icon v-else icon="ri:tools-line" class="me-1" />
                <span>Enable as service provider</span>
            </button>
        </div>

        <template v-else>
            <!-- Tabs: Services & Rates | Earned Commissions -->
            <div class="border-bottom px-3 pt-2 bg-white">
                <nav v-tab-ink class="page-tabs" role="tablist" aria-label="Services and commissions">
                    <button
                        type="button"
                        class="page-tab"
                        :class="{ active: activeTab === 'rules' }"
                        role="tab"
                        :aria-selected="activeTab === 'rules'"
                        @click="switchTab('rules')"
                    >
                        <Icon :icon="activeTab === 'rules' ? 'ri:scissors-2-fill' : 'ri:scissors-2-line'" class="fs-5" />
                        <span>Services &amp; rates</span>
                        <span v-if="!loadingWorker" class="badge rounded-pill bg-light text-dark font-size-11 ms-1">
                            {{ assignedServices.length }}
                        </span>
                    </button>
                    <button
                        type="button"
                        class="page-tab"
                        :class="{ active: activeTab === 'earnings' }"
                        role="tab"
                        :aria-selected="activeTab === 'earnings'"
                        @click="switchTab('earnings')"
                    >
                        <Icon :icon="activeTab === 'earnings' ? 'ri:money-dollar-circle-fill' : 'ri:money-dollar-circle-line'" class="fs-5" />
                        <span>Earned commissions</span>
                    </button>
                    <button
                        v-if="canManageRates"
                        type="button"
                        class="page-tab"
                        :class="{ active: activeTab === 'history' }"
                        role="tab"
                        :aria-selected="activeTab === 'history'"
                        @click="switchTab('history')"
                    >
                        <Icon :icon="activeTab === 'history' ? 'ri:history-fill' : 'ri:history-line'" class="fs-5" />
                        <span>Rate history</span>
                    </button>
                </nav>
            </div>

            <!-- ============ TAB 1: SERVICES & RATES ============ -->
            <div v-if="activeTab === 'rules'" class="p-3 p-md-4">
                <div v-if="loadingWorker" class="rounded-2 overflow-hidden bg-white ps-services-table-wrap">
                    <table class="table mb-0 simple-log-table">
                        <thead>
                            <tr>
                                <th>Service</th>
                                <th class="text-end">Price</th>
                                <th>Commission cut</th>
                                <th>Source</th>
                                <th v-if="canManageRates" class="text-end">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="n in 3" :key="`pssk-${n}`">
                                <td>
                                    <div class="d-flex align-items-center gap-2">
                                        <SkeletonLoader type="circle" width="32px" height="32px" />
                                        <SkeletonLoader width="120px" height="13px" custom-radius="4px" />
                                    </div>
                                </td>
                                <td class="text-end"><SkeletonLoader width="64px" height="12px" custom-radius="4px" class="ms-auto" /></td>
                                <td>
                                    <SkeletonLoader width="120px" height="13px" custom-radius="4px" class="mb-1" />
                                    <SkeletonLoader width="80px" height="10px" custom-radius="4px" />
                                </td>
                                <td><SkeletonLoader width="74px" height="20px" custom-radius="4px" /></td>
                                <td v-if="canManageRates" class="text-end"><SkeletonLoader width="84px" height="28px" custom-radius="4px" class="ms-auto" /></td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div v-else-if="workerError" class="text-center py-4">
                    <p class="text-danger mb-2">{{ workerError }}</p>
                    <button type="button" class="btn btn-sm btn-white" @click="loadWorker">Retry</button>
                </div>

                <template v-else>
                    <div class="d-flex flex-column flex-sm-row align-items-sm-start justify-content-between gap-2 mb-3">
                        <div class="min-w-0 flex-grow-1">
                            <h6 class="fw-bold text-dark mb-1">Assigned services &amp; commission cuts</h6>
                            <p class="text-muted font-size-13 mb-0">
                                Specific rates set here override each service's default commission when {{ firstName }} completes a job.
                            </p>
                        </div>
                        <button
                            v-if="!editing && canManageRates"
                            type="button"
                            class="btn btn-sm btn-white flex-shrink-0 text-nowrap d-inline-flex align-items-center gap-1"
                            @click="startEdit"
                        >
                            <Icon icon="ri:edit-line" />
                            <span>Edit services &amp; rates</span>
                        </button>
                    </div>

                    <!-- Edit mode -->
                    <div v-if="editing" class="border rounded-2 p-3 bg-light bg-opacity-50">
                        <div v-if="loadingCatalog" class="py-2">
                            <SkeletonLoader type="text" :lines="3" height="14px" />
                        </div>
                        <div v-else-if="!catalogServices.length" class="text-muted small py-2">
                            <Icon icon="ri:information-line" class="me-1" />
                            No services exist in Products &amp; Prices yet. Add a Service product first.
                        </div>
                        <template v-else>
                            <div class="table-responsive">
                                <table class="table table-sm align-middle mb-2 bg-white rounded">
                                    <thead class="table-light">
                                        <tr>
                                            <th>Service offered</th>
                                            <th style="width: 100px;">Price</th>
                                            <th style="width: 110px;">Cut type</th>
                                            <th style="width: 120px;">Rate</th>
                                            <th style="width: 130px;">Basis</th>
                                            <th style="width: 36px;"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="(r, i) in editRows" :key="r._key">
                                            <td style="min-width: 190px;">
                                                <SelectSearchBox
                                                    v-model="r.product_id"
                                                    :options="serviceOptions(r.product_id)"
                                                    placeholder="Search a service…"
                                                    input-class="form-control form-select form-select-sm"
                                                    @update:modelValue="(v) => onServicePicked(i, v)"
                                                />
                                            </td>
                                            <td class="text-nowrap small">
                                                {{ r.price != null ? formatKES(r.price, { decimals: 0 }) : '—' }}
                                            </td>
                                            <td>
                                                <div class="btn-group btn-group-sm w-100" role="group">
                                                    <button
                                                        type="button"
                                                        class="btn"
                                                        :class="r.type === 'fixed_kes' ? 'btn-primary' : 'btn-white border text-muted'"
                                                        @click="r.type = 'fixed_kes'"
                                                    >KSh</button>
                                                    <button
                                                        type="button"
                                                        class="btn"
                                                        :class="r.type === 'percent' ? 'btn-primary' : 'btn-white border text-muted'"
                                                        @click="r.type = 'percent'"
                                                    >%</button>
                                                </div>
                                            </td>
                                            <td>
                                                <input
                                                    v-model="r.value"
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    class="form-control form-control-sm"
                                                    :class="{ 'is-invalid': r.valueError }"
                                                    :placeholder="r.type === 'percent' ? 'e.g. 40' : 'e.g. 200'"
                                                />
                                            </td>
                                            <td>
                                                <select v-if="r.type === 'percent'" v-model="r.basis" class="form-select form-select-sm">
                                                    <option value="excl_vat">Excl. VAT</option>
                                                    <option value="incl_vat">Incl. VAT</option>
                                                </select>
                                                <span v-else class="text-muted small">—</span>
                                            </td>
                                            <td class="text-end">
                                                <button
                                                    type="button"
                                                    class="btn btn-sm btn-ghost-danger p-1"
                                                    title="Remove service"
                                                    @click="editRows.splice(i, 1)"
                                                ><i class="mdi mdi-close"></i></button>
                                            </td>
                                        </tr>
                                        <tr v-if="!editRows.length">
                                            <td colspan="6" class="text-center text-muted small py-3">
                                                No specific services assigned — click “Add a service” or save empty to leave unassigned.
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <div class="mt-2 mb-2">
                                <input
                                    v-model.trim="commissionNote"
                                    type="text"
                                    maxlength="255"
                                    class="form-control form-control-sm"
                                    placeholder="Optional reason for changes (e.g. Revised barber commission)"
                                />
                            </div>

                            <small v-if="editError" class="text-danger d-block mb-2">{{ editError }}</small>

                            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-2">
                                <button
                                    type="button"
                                    class="btn btn-sm btn-soft-primary border border-primary-subtle"
                                    :disabled="editRows.length >= catalogServices.length"
                                    @click="addEditRow"
                                >
                                    <Icon icon="ri:add-line" class="me-1" />Add a service
                                </button>
                                <div class="d-flex gap-2">
                                    <button type="button" class="btn btn-sm btn-white border" :disabled="saving" @click="editing = false">
                                        Cancel
                                    </button>
                                    <button type="button" class="btn btn-sm btn-primary" :disabled="saving" @click="saveAssignments">
                                        <i v-if="saving" class="bx bx-loader bx-spin me-1"></i>
                                        <span>Save changes</span>
                                    </button>
                                </div>
                            </div>
                        </template>
                    </div>

                    <!-- Read-only list of assigned services -->
                    <template v-else>
                        <div v-if="!assignedServices.length" class="border rounded-2 p-4 text-center text-muted">
                            <Icon icon="ri:scissors-2-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                            <div class="fw-semibold text-dark mb-1">No services assigned specifically</div>
                            <p class="small mb-3">
                                When picked on any service at the Counter POS, {{ firstName }} earns that service's standard default commission. Assign specific services here to set custom rates.
                            </p>
                            <button type="button" class="btn btn-sm btn-primary" @click="startEdit">
                                <Icon icon="ri:add-line" class="me-1" />Assign services &amp; rates
                            </button>
                        </div>

                        <div v-else class="table-responsive rounded-2 bg-white ps-services-table-wrap">
                            <table class="table table-hover align-middle mb-0 simple-log-table">
                                <thead class="text-nowrap">
                                    <tr>
                                        <th>Service</th>
                                        <th class="text-end">Price</th>
                                        <th>Commission cut</th>
                                        <th>Source</th>
                                        <th v-if="canManageRates" class="text-end">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr
                                        v-for="s in assignedServices"
                                        :key="s.product_id"
                                        :class="{ 'cursor-pointer': canManageRates }"
                                        @click="canManageRates ? openSingleRateModal(s) : null"
                                    >
                                        <td style="min-width: 175px;">
                                            <div class="d-flex align-items-center gap-2">
                                                <span class="ps-service-thumb flex-shrink-0">
                                                    <img
                                                        v-if="s.image_url"
                                                        :src="s.image_url"
                                                        :alt="s.name || 'Service'"
                                                        class="w-100 h-100 object-fit-cover rounded-2"
                                                    />
                                                    <Icon v-else icon="ri:scissors-2-line" class="font-size-15 text-muted" />
                                                </span>
                                                <span class="fw-semibold text-dark text-nowrap">{{ s.name || 'Service' }}</span>
                                            </div>
                                        </td>
                                        <td class="text-end text-nowrap ledger-day-num text-dark">
                                            {{ s.selling_price != null ? formatKES(s.selling_price, { decimals: 0 }) : '—' }}
                                        </td>
                                        <td class="text-nowrap">
                                            <div class="fw-semibold text-dark ledger-day-num">{{ formatCommissionRule(s.commission) }}</div>
                                            <div
                                                v-if="formatCommissionEstimate(s)"
                                                class="font-size-11 text-muted ledger-day-num"
                                            >
                                                {{ formatCommissionEstimate(s) }}
                                            </div>
                                        </td>
                                        <td class="text-nowrap">
                                            <span
                                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1"
                                                :style="productTagStyle(s.commission?.source === 'override' ? PRODUCT_TAG_TONES.blue : PRODUCT_TAG_TONES.slate)"
                                            >
                                                {{ s.commission?.source === 'override' ? 'Custom rate' : 'Service default' }}
                                            </span>
                                        </td>
                                        <td v-if="canManageRates" class="text-end text-nowrap">
                                            <button
                                                type="button"
                                                class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                                                @click.stop="openSingleRateModal(s)"
                                            >
                                                <Icon icon="ri:equalizer-line" class="font-size-13 text-primary" />
                                                <span>Change rate</span>
                                            </button>
                                        </td>
                                    </tr>
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td :colspan="canManageRates ? 5 : 4" class="font-size-12 text-muted py-2">
                                            <span class="fw-semibold text-dark">{{ assignedServices.length }}</span>
                                            assigned {{ assignedServices.length === 1 ? 'service' : 'services' }}
                                            <span class="mx-1">·</span>
                                            <span class="fw-semibold text-primary">{{ customRateCount }}</span>
                                            custom {{ customRateCount === 1 ? 'override' : 'overrides' }}
                                            <span v-if="assignedServices.length - customRateCount > 0">
                                                <span class="mx-1">·</span>
                                                {{ assignedServices.length - customRateCount }} using default rule
                                            </span>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </template>
                </template>
            </div>

            <!-- ============ TAB 2: EARNED COMMISSIONS ============ -->
            <div v-else-if="activeTab === 'earnings'" class="p-3 p-md-4">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                    <div>
                        <h6 class="fw-bold text-dark mb-1">Commission ledger</h6>
                        <p class="text-muted font-size-13 mb-0">
                            Completed services and individual payouts across selected dates.
                        </p>
                    </div>
                    <div class="d-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar">
                        <LedgerViewDropdown v-model="ledgerViewMode" />
                        <PayCycleQuickBar
                            v-model:date-from="dateFrom"
                            v-model:date-to="dateTo"
                            :show-schedule-link="false"
                            :sync-default-on-schedule-change="!(initialDateFrom && initialDateTo)"
                        />
                    </div>
                </div>

                <!-- 3-box KPI strip -->
                <div class="row g-2 mb-3">
                    <div class="col-4">
                        <div class="border rounded-2 p-2 p-md-3 bg-light bg-opacity-50 h-100">
                            <small class="text-muted d-block">Jobs done</small>
                            <SkeletonLoader v-if="loadingReport" type="text" :lines="1" height="16px" width="50px" />
                            <div v-else class="fs-5 fw-bold text-dark">{{ reportSummary.services_count ?? 0 }}</div>
                        </div>
                    </div>
                    <div class="col-4">
                        <div class="border rounded-2 p-2 p-md-3 bg-light bg-opacity-50 h-100">
                            <small class="text-muted d-block">Service sales</small>
                            <SkeletonLoader v-if="loadingReport" type="text" :lines="1" height="16px" width="80px" />
                            <div v-else class="fs-6 fs-md-5 fw-bold text-dark">{{ formatKES(reportSummary.sales_value_kes || 0, { decimals: 0 }) }}</div>
                        </div>
                    </div>
                    <div class="col-4">
                        <div class="border rounded-2 p-2 p-md-3 bg-success-subtle border-success-subtle h-100">
                            <small class="text-success fw-medium d-block">Commission earned</small>
                            <SkeletonLoader v-if="loadingReport" type="text" :lines="1" height="16px" width="80px" />
                            <div v-else class="fs-6 fs-md-5 fw-bold text-success">{{ formatKES(reportSummary.commission_kes || 0) }}</div>
                        </div>
                    </div>
                </div>

                <CompletedJobLedgerDays
                    v-if="loadingReport"
                    :lines="[]"
                    :loading="true"
                    :view-mode="ledgerViewMode"
                    :week-starts-on="weekStartsOn"
                    :reference-date="dateTo"
                />

                <div v-else-if="reportError" class="text-center py-4">
                    <p class="text-danger mb-2">{{ reportError }}</p>
                    <button type="button" class="btn btn-sm btn-white border" @click="loadBreakdown">Retry</button>
                </div>

                <div v-else-if="!breakdownLines.length" class="border rounded-2 p-4 text-center text-muted">
                    <Icon icon="ri:bill-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                    <div class="fw-semibold text-dark mb-1">No completed service jobs in this range</div>
                    <p class="small mb-0">Try a wider date range above, or assign {{ firstName }} when checking out services at the Counter POS.</p>
                </div>

                <CompletedJobLedgerDays
                    v-else
                    :lines="breakdownLines"
                    :view-mode="ledgerViewMode"
                    :week-starts-on="weekStartsOn"
                    :reference-date="dateTo"
                />
            </div>

            <!-- ============ TAB 3: RATE HISTORY ============ -->
            <div v-else-if="activeTab === 'history' && canManageRates" class="p-3 p-md-4">
                <CommissionHistoryFeed ref="historyFeed" :worker-id="resolvedWorkerId" />
            </div>
        </template>

        <Teleport to="body">
            <CommissionRateEditorModal
                ref="rateModal"
                :services-catalog="catalogServices"
                @saved="onSingleRateSaved"
            />
        </Teleport>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// ProviderServicesPanel — shared individual Services & Commissions view.
// Reused by both ProviderServicesDrawer (on /staff & /reports/commissions)
// and Staff.Details.vue (?tab=services).
// ---------------------------------------------------------------
import { ref, computed, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { format } from 'date-fns'

// API
import ServiceWorkersAPI from '@/api/serviceWorkers'
import CommissionsAPI from '@/api/commissions'
import ProductsAPI from '@/api/products'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import SelectSearchBox from '@/components/SelectSearchBox.vue'
import PayCycleQuickBar from '@/components/DatePickers/PayCycleQuickBar.vue'
import CompletedJobLedgerDays from './CompletedJobLedgerDays.vue'
import LedgerViewDropdown from './LedgerViewDropdown.vue'
import CommissionHistoryFeed from './CommissionHistoryFeed.vue'
import CommissionRateEditorModal from './CommissionRateEditorModal.vue'

// Utils
import { useAuthStore } from '@/stores/auth'
import { getPayCycleRanges, resolveWeekStartsOn } from '@/utils/payCycles'
import { formatKES } from '@/utils/currency'
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta'

const props = defineProps({
    workerId: { type: String, default: '' },
    userId: { type: [Number, String], default: null },
    personName: { type: String, default: '' },
    phone: { type: String, default: '' },
    jobTitle: { type: String, default: '' },
    branchId: { type: [Number, String], default: null },
    initialTab: { type: String, default: 'rules' },
    initialDateFrom: { type: Date, default: null },
    initialDateTo: { type: Date, default: null },
})

const emit = defineEmits(['updated', 'enabled', 'toast', 'error'])

const authStore = useAuthStore()
const canManageRates = computed(() => authStore.hasRole(['owner', 'manager']))
const weekStartsOn = computed(() => resolveWeekStartsOn(authStore.workSchedule))

const validPanelTabs = ['rules', 'earnings', 'history']
const activeTab = ref(validPanelTabs.includes(props.initialTab) ? props.initialTab : 'rules')
const resolvedWorkerId = ref(props.workerId || '')
const firstName = computed(() => String(props.personName || 'they').split(/\s+/)[0] || 'they')
const historyFeed = ref(null)
const rateModal = ref(null)

// Assigned services state
const workerDetail = ref(null)
const loadingWorker = ref(false)
const workerError = ref('')
const enabling = ref(false)

// Inline editor state
const editing = ref(false)
const saving = ref(false)
const editError = ref('')
const commissionNote = ref('')
const catalogServices = ref([])
const loadingCatalog = ref(false)
const editRows = ref([])
let rowKeyCounter = 0

// Earnings breakdown state
const initialCycle = getPayCycleRanges(authStore.workSchedule).current
const ledgerViewMode = ref('detailed')
const dateFrom = ref(props.initialDateFrom || initialCycle.from)
const dateTo = ref(props.initialDateTo || initialCycle.to)
const loadingReport = ref(false)
const reportError = ref('')
const breakdownLines = ref([])
const reportSummary = ref({ services_count: 0, sales_value_kes: 0, commission_kes: 0 })

const assignedServices = computed(() => workerDetail.value?.services || [])
const customRateCount = computed(() =>
    assignedServices.value.filter((s) => s.commission?.source === 'override').length,
)

function formatCommissionRule(c) {
    if (!c || c.value == null || !c.type) return 'Not configured'
    if (c.type === 'fixed_kes') return `${formatKES(c.value, { decimals: 0 })} / service`
    const basis = c.basis === 'excl_vat' ? 'Excl. VAT' : 'Incl. VAT'
    return `${c.value}% (${basis})`
}

function formatCommissionEstimate(serviceItem) {
    const c = serviceItem?.commission
    const price = Number(serviceItem?.selling_price || 0)
    if (!c || c.value == null || price <= 0) return ''
    const val = Number(c.value || 0)
    if (c.type === 'fixed_kes') {
        const pct = Math.round((val / price) * 1000) / 10
        return `≈ ${pct}% of service price`
    }
    if (c.type === 'percent') {
        const est = (price * val) / 100
        return `≈ ${formatKES(est, { decimals: 0 })} / job`
    }
    return ''
}

function switchTab(next) {
    activeTab.value = next
    if (next === 'earnings' && resolvedWorkerId.value && !breakdownLines.value.length && !loadingReport.value) {
        loadBreakdown()
    }
}

async function loadWorker() {
    if (!resolvedWorkerId.value) {
        workerDetail.value = null
        return
    }
    loadingWorker.value = true
    workerError.value = ''
    try {
        const { data } = await ServiceWorkersAPI.get(resolvedWorkerId.value)
        workerDetail.value = data.data || null
    } catch (err) {
        console.error('Error loading provider details:', err)
        workerError.value = err.response?.data?.message || 'Could not load assigned services.'
    } finally {
        loadingWorker.value = false
    }
}

async function loadBreakdown() {
    if (!resolvedWorkerId.value) return
    loadingReport.value = true
    reportError.value = ''
    try {
        const params = {}
        if (dateFrom.value) params.from = format(dateFrom.value, 'yyyy-MM-dd')
        if (dateTo.value) params.to = format(dateTo.value, 'yyyy-MM-dd')
        const { data } = await CommissionsAPI.workerBreakdown(resolvedWorkerId.value, params)
        breakdownLines.value = data.data || []
        reportSummary.value = data.summary || { services_count: 0, sales_value_kes: 0, commission_kes: 0 }
    } catch (err) {
        console.error('Error loading worker commission breakdown:', err)
        reportError.value = err.response?.data?.message || 'Could not load commission breakdown.'
    } finally {
        loadingReport.value = false
    }
}

async function ensureCatalog() {
    if (catalogServices.value.length || loadingCatalog.value) return
    loadingCatalog.value = true
    try {
        const { data } = await ProductsAPI.list({ type: 'service', per_page: 100 })
        catalogServices.value = data.data || []
    } catch (err) {
        console.error('Error loading services catalogue:', err)
    } finally {
        loadingCatalog.value = false
    }
}

function serviceOptions(currentProductId) {
    const taken = new Set(editRows.value.map((r) => r.product_id).filter((id) => id && id !== currentProductId))
    return catalogServices.value
        .filter((s) => !taken.has(s.id))
        .map((s) => ({
            value: s.id,
            label: `${s.name} (${formatKES(s.selling_price || 0, { decimals: 0 })})`,
        }))
}

function onServicePicked(idx, productId) {
    const prod = catalogServices.value.find((s) => s.id === productId)
    if (!prod || !editRows.value[idx]) return
    editRows.value[idx].price = prod.selling_price ?? null
    if (prod.commission && editRows.value[idx].value === '') {
        editRows.value[idx].type = prod.commission.type || 'percent'
        editRows.value[idx].basis = prod.commission.basis === 'excl_vat' ? 'excl_vat' : 'incl_vat'
    }
}

function addEditRow() {
    editRows.value.push({
        _key: ++rowKeyCounter,
        product_id: '',
        price: null,
        type: 'percent',
        value: '',
        basis: 'incl_vat',
        valueError: false,
    })
}

async function openSingleRateModal(serviceItem) {
    if (!canManageRates.value || !resolvedWorkerId.value) return
    await ensureCatalog()
    const match = catalogServices.value.find((c) => c.id === serviceItem.product_id)
    rateModal.value?.open({
        workerId: resolvedWorkerId.value,
        workerName: props.personName || workerDetail.value?.name || '',
        jobTitle: props.jobTitle || workerDetail.value?.job_title || '',
        productId: serviceItem.product_id,
        productName: serviceItem.name || match?.name || 'Service',
        sellingPrice: serviceItem.selling_price ?? match?.selling_price ?? null,
        vatType: serviceItem.vat_type || match?.vat_type || 'standard_16',
        assigned: true,
        source: serviceItem.commission?.source || 'default',
        type: serviceItem.commission?.type || null,
        value: serviceItem.commission?.value ?? null,
        basis: serviceItem.commission?.basis || 'incl_vat',
        defaultRule: match?.commission || null,
        currentRule: formatCommissionRule(serviceItem.commission),
    })
}

async function onSingleRateSaved() {
    await loadWorker()
    historyFeed.value?.reload()
    emit('updated', workerDetail.value)
    emit('toast', { title: 'Rate updated', message: `${props.personName || 'Provider'}'s agreed commission rate was updated.` })
}

async function startEdit() {
    editing.value = true
    editError.value = ''
    commissionNote.value = ''
    await ensureCatalog()
    editRows.value = assignedServices.value.map((s) => {
        const catalogMatch = catalogServices.value.find((c) => c.id === s.product_id)
        const isOverride = s.commission?.source === 'override'
        return {
            _key: ++rowKeyCounter,
            product_id: s.product_id,
            price: s.selling_price ?? catalogMatch?.selling_price ?? null,
            type: s.commission?.type || 'percent',
            value: isOverride && s.commission?.value != null ? String(s.commission.value) : '',
            basis: s.commission?.basis === 'excl_vat' ? 'excl_vat' : 'incl_vat',
            valueError: false,
        }
    })
    if (!editRows.value.length && catalogServices.value.length) {
        addEditRow()
    }
}

async function saveAssignments() {
    editError.value = ''
    const seen = new Set()
    const payload = []
    for (const r of editRows.value) {
        r.valueError = false
        if (!r.product_id) continue
        if (seen.has(r.product_id)) {
            editError.value = 'Each service can only appear once.'
            return
        }
        seen.add(r.product_id)
        const item = { product_id: r.product_id }
        if (String(r.value).trim() !== '') {
            const num = Number(r.value)
            if (Number.isNaN(num) || num < 0 || (r.type === 'percent' && num > 100)) {
                r.valueError = true
                editError.value = r.type === 'percent' ? 'Percent commission must be between 0 and 100.' : 'Enter a valid commission amount.'
                return
            }
            item.commission = {
                type: r.type,
                value: num,
                basis: r.type === 'percent' ? r.basis : 'incl_vat',
            }
        }
        payload.push(item)
    }

    saving.value = true
    try {
        const body = { services: payload }
        if (commissionNote.value) body.commission_note = commissionNote.value
        const { data } = await ServiceWorkersAPI.update(resolvedWorkerId.value, body)
        workerDetail.value = data.data || workerDetail.value
        editing.value = false
        commissionNote.value = ''
        historyFeed.value?.reload()
        emit('updated', workerDetail.value)
        emit('toast', { title: 'Services updated', message: `${props.personName || 'Provider'}'s services and cuts were saved.` })
    } catch (err) {
        console.error('Error saving service assignments:', err)
        editError.value = err.response?.data?.message || 'Could not save services.'
    } finally {
        saving.value = false
    }
}

async function enableProvider() {
    if (!props.userId || enabling.value) return
    enabling.value = true
    try {
        const { data } = await ServiceWorkersAPI.create({
            user_id: Number(props.userId),
            name: props.personName || 'Team member',
            phone: props.phone || null,
            job_title: props.jobTitle || null,
            branch_id: props.branchId ? Number(props.branchId) : null,
        })
        const created = data.data
        resolvedWorkerId.value = created?.id || ''
        workerDetail.value = created || null
        emit('enabled', created)
        emit('updated', created)
        emit('toast', { title: 'Provider enabled', message: `${props.personName} can now be assigned services and picked at Counter POS.` })
    } catch (err) {
        console.error('Error enabling service provider:', err)
        emit('error', { title: 'Could not enable provider', message: err.response?.data?.message || 'Please try again.' })
    } finally {
        enabling.value = false
    }
}

let dateTimer = null
watch([dateFrom, dateTo], () => {
    clearTimeout(dateTimer)
    dateTimer = setTimeout(() => {
        if (activeTab.value === 'earnings' && resolvedWorkerId.value) loadBreakdown()
    }, 50)
})

watch(
    () => [props.workerId, props.initialTab],
    ([nextWorker, nextTab]) => {
        resolvedWorkerId.value = nextWorker || ''
        editing.value = false
        breakdownLines.value = []
        reportSummary.value = { services_count: 0, sales_value_kes: 0, commission_kes: 0 }
        activeTab.value = validPanelTabs.includes(nextTab) ? nextTab : 'rules'
        if (props.initialDateFrom) dateFrom.value = props.initialDateFrom
        if (props.initialDateTo) dateTo.value = props.initialDateTo
        loadWorker()
        if (activeTab.value === 'earnings' && resolvedWorkerId.value) loadBreakdown()
    },
    { immediate: true },
)

defineExpose({ reload: () => { loadWorker(); if (activeTab.value === 'earnings') loadBreakdown() } })
</script>

<style scoped>
.ps-services-table-wrap {
    border: 1px solid #dfe5ee;
}

.ps-service-thumb {
    width: 32px;
    height: 32px;
    border-radius: 7px;
    background-color: #f1f5f9;
    border: 1px solid #e2e8f0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
</style>
