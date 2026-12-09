<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                    <h4 class="mb-sm-0 font-size-18 pb-1">Quotations</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item text-muted">Selling</li>
                            <li class="breadcrumb-item active">Quotations</li>
                        </ol>
                    </div>
                </div>

                <div class="d-flex flex-wrap align-items-center gap-2">
                    <router-link
                        to="/sell/quotations/new"
                        class="btn btn-primary d-inline-flex align-items-center gap-1 fw-semibold"
                    >
                        <Icon icon="ri:file-add-line" class="fs-5" />
                        <span>New Quotation</span>
                    </router-link>
                </div>
            </div>
        </div>
    </div>

    <!-- KPI strip -->
    <div class="row g-3 mb-3">
        <div v-for="card in statCards" :key="card.key" class="col-6 col-xl-3">
            <div class="card mini-stats-wid flat-card mb-0 h-100">
                <div class="card-body">
                    <div class="d-flex align-items-center">
                        <div class="flex-grow-1 min-w-0">
                            <p class="text-muted fw-medium mb-1 text-truncate font-size-13">{{ card.label }}</p>
                            <template v-if="loading && !quotations.length">
                                <SkeletonLoader type="text" width="55%" height="22px" class="my-1" />
                                <SkeletonLoader type="text" width="70%" height="11px" />
                            </template>
                            <template v-else>
                                <h4 class="mb-0 text-truncate font-size-20 fw-bold ledger-day-num" :class="card.valueClass || 'text-dark'">
                                    {{ card.value }}
                                </h4>
                                <p class="font-size-12 mb-0 mt-1 text-muted text-truncate">{{ card.note }}</p>
                            </template>
                        </div>
                        <span class="avatar-sm flex-shrink-0 ms-2">
                            <span class="avatar-title rounded-circle tone-chip font-size-22" :style="{ '--tone': card.tone }">
                                <Icon :icon="card.icon" />
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Main card -->
    <div class="row">
        <div class="col-12">
            <div class="card flat-card">
                <div class="card-body border-bottom">
                    <div class="d-flex gap-2 gap-md-3 align-items-center">
                        <button
                            type="button"
                            title="Refresh quotations"
                            class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0"
                            @click="loadQuotations(page)"
                        >
                            <span class="avatar-title bg-transparent text-reset">
                                <Icon icon="boxicons:refresh-ccw" class="fs-4" :class="{ 'mdi-spin': loading }" />
                            </span>
                        </button>

                        <div class="flex-grow-1" style="min-width: 0;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form class="input-group bg-light rounded pb-0 flex-nowrap" @submit.prevent="loadQuotations(1)">
                                        <div class="flex-grow-1">
                                            <input
                                                v-model="searchQuery"
                                                style="border-radius: 0px; padding-right: 35px;"
                                                type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search quotation #, customer or phone..."
                                                spellcheck="false"
                                                aria-label="Search quotations"
                                                @input="onSearchInput"
                                            >
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i
                                                v-if="searchQuery !== ''"
                                                title="Clear search"
                                                style="right: 15px; left: unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="searchQuery = ''; loadQuotations(1)"
                                            ></i>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <!-- Status filter -->
                        <div class="dropdown position-relative d-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2 text-nowrap"
                                :class="statusFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:flag-2-line" class="fs-5" />
                                <span class="d-none d-sm-inline">{{ activeStatusLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-5"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 190px;">
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: !statusFilter }" @click="pickStatus('', $event)">All statuses</a>
                                <a
                                    v-for="s in statusOptions"
                                    :key="`st-${s}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2 d-flex align-items-center gap-2"
                                    :class="{ active: statusFilter === s }"
                                    @click="pickStatus(s, $event)"
                                >
                                    <Icon :icon="statusMeta(s).icon" :style="{ color: statusMeta(s).tone }" />
                                    <span>{{ statusMeta(s).label }}</span>
                                </a>
                            </div>
                        </div>

                        <!-- Columns control (desktop) -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                title="Choose which columns to show"
                                class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2"
                                data-bs-toggle="dropdown"
                                data-bs-auto-close="outside"
                                aria-expanded="false"
                            >
                                <i class="mdi mdi-format-columns fs-5"></i>
                                <span>Columns</span>
                                <i class="mdi mdi-chevron-down fs-5"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-3" style="min-width: 210px;">
                                <h6 class="dropdown-header px-0 pt-0">Columns to show</h6>
                                <div v-for="column in allColumns" :key="column.key" class="form-check mb-2">
                                    <input
                                        :id="`quo-col-${column.key}`"
                                        v-model="column.visible"
                                        class="form-check-input cursor-pointer"
                                        type="checkbox"
                                    />
                                    <label class="form-check-label font-size-13 cursor-pointer" :for="`quo-col-${column.key}`">
                                        {{ column.label }}
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Totals / filters row -->
                <div class="card-body py-2 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-13">
                    <div class="d-flex flex-wrap align-items-center gap-2">
                        <div v-if="loading && !quotations.length">
                            <SkeletonLoader type="text" :lines="1" height="10px" width="160px" />
                        </div>
                        <span v-else class="text-muted">
                            Showing <span class="fw-bold text-black">{{ quotations.length }}</span>
                            of {{ Number(meta.total || quotations.length).toLocaleString('en-KE') }}
                            {{ (meta.total || quotations.length) === 1 ? 'quotation' : 'quotations' }}
                        </span>

                        <template v-if="chips.length">
                            <span class="text-muted">· Filters:</span>
                            <span
                                v-for="c in chips"
                                :key="c.key"
                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                                :style="chipStyle"
                            >
                                <span>{{ c.label }}</span>
                                <a href="javascript:void(0);" class="d-inline-flex align-items-center" style="color: #2164f3;" @click="c.clear()"><i class="mdi mdi-close"></i></a>
                            </span>
                        </template>
                    </div>

                    <span class="text-muted font-size-12 d-none d-md-inline-flex align-items-center gap-1">
                        <Icon icon="ri:arrow-up-down-line" />Click a column header to sort
                    </span>
                </div>

                <div class="card-body p-0" style="min-height: 45vh;">
                    <div v-if="loadError" class="text-center p-5">
                        <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
                        <h5 class="fw-bold text-dark">Could not load quotations</h5>
                        <p class="text-muted mb-3">{{ loadError }}</p>
                        <button type="button" class="btn btn-white" @click="loadQuotations(page)">Try again</button>
                    </div>

                    <div v-else-if="!loading && !quotations.length" class="text-center p-5">
                        <Icon icon="ri:file-list-3-line" class="text-black opacity-25" style="font-size: 92px;" />
                        <h4 class="fw-bold text-dark mb-2">{{ chips.length ? 'No quotations match those filters' : 'No quotations yet' }}</h4>
                        <p class="text-muted mb-3">
                            {{ chips.length
                                ? 'Try a different search or clear the filters.'
                                : 'Send a customer a priced offer. Accept it and convert it into a sale in one click.' }}
                        </p>
                        <button v-if="chips.length" type="button" class="btn btn-white me-2" @click="clearFilters">Clear filters</button>
                        <router-link v-else to="/sell/quotations/new" class="btn btn-primary">
                            <Icon icon="ri:file-add-line" class="me-1" />
                            <span>Create first quotation</span>
                        </router-link>
                    </div>

                    <template v-else>
                        <!-- Desktop table -->
                        <div class="table-responsive d-none d-md-block">
                            <table class="table verticle-middle table-hover mb-0 simple-log-table">
                                <thead class="text-nowrap">
                                    <tr>
                                        <th class="sortable" @click="toggleSort('number')">
                                            Quotation # <i v-if="sortBy === 'number'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th v-if="col('date')" class="sortable" @click="toggleSort('issue')">
                                            Issued <i v-if="sortBy === 'issue'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th v-if="col('customer')">Customer</th>
                                        <th v-if="col('validUntil')" class="sortable" @click="toggleSort('valid')">
                                            Valid until <i v-if="sortBy === 'valid'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th v-if="col('items')">Items</th>
                                        <th>Status</th>
                                        <th class="text-end sortable" @click="toggleSort('total')">
                                            Total <i v-if="sortBy === 'total'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th class="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody v-if="loading && !quotations.length">
                                    <tr v-for="n in 6" :key="`qsk-${n}`">
                                        <td v-for="s in colSpan" :key="s"><SkeletonLoader type="text" :lines="1" height="12px" width="84px" /></td>
                                    </tr>
                                </tbody>
                                <tbody v-else>
                                    <tr
                                        v-for="q in sortedQuotations"
                                        :key="q.id"
                                        class="staff-row"
                                        @click="openDetails(q)"
                                    >
                                        <td>
                                            <div class="font-monospace fw-bold text-dark font-size-13">{{ q.quotation_number }}</div>
                                            <small v-if="q.converted_order_number" class="text-muted">
                                                → {{ q.converted_order_number }}
                                            </small>
                                        </td>
                                        <td v-if="col('date')" class="text-muted font-size-12 text-nowrap">
                                            {{ q.issue_date ? formatDate(q.issue_date) : '—' }}
                                        </td>
                                        <td v-if="col('customer')">
                                            <div class="fw-semibold text-dark text-truncate" style="max-width: 190px;">
                                                {{ q.customer_name || 'Walk-in' }}
                                            </div>
                                            <small v-if="q.customer_phone" class="text-muted">{{ q.customer_phone }}</small>
                                        </td>
                                        <td v-if="col('validUntil')" class="font-size-12 text-nowrap" :class="validClass(q)">
                                            {{ q.valid_until ? formatDate(q.valid_until) : '—' }}
                                        </td>
                                        <td v-if="col('items')" class="text-muted font-size-12">
                                            {{ q.items_count || 0 }} item{{ (q.items_count || 0) === 1 ? '' : 's' }}
                                        </td>
                                        <td>
                                            <span
                                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                                                :style="{ backgroundColor: `color-mix(in srgb, ${statusMeta(q.effective_status).tone} 14%, #fff)`, color: statusMeta(q.effective_status).tone }"
                                            >
                                                <Icon :icon="statusMeta(q.effective_status).icon" />{{ statusMeta(q.effective_status).label }}
                                            </span>
                                        </td>
                                        <td class="text-end fw-semibold text-dark ledger-day-num text-nowrap">
                                            {{ formatKES(q.total, { decimals: 0 }) }}
                                        </td>
                                        <td class="text-end" @click.stop>
                                            <RowActionsMenu :sections="menuSectionsFor(q)" @select="onRowAction(q, $event)" />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Mobile cards -->
                        <div class="d-md-none p-3 d-flex flex-column gap-2">
                            <div
                                v-for="q in sortedQuotations"
                                :key="`qm-${q.id}`"
                                class="border rounded-2 p-3 bg-white"
                                @click="openDetails(q)"
                            >
                                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                                    <div class="min-w-0">
                                        <div class="font-monospace fw-bold text-dark font-size-13">{{ q.quotation_number }}</div>
                                        <small class="text-muted">{{ q.customer_name || 'Walk-in' }} · {{ q.issue_date ? formatDate(q.issue_date) : '—' }}</small>
                                    </div>
                                    <div @click.stop>
                                        <RowActionsMenu :sections="menuSectionsFor(q)" @select="onRowAction(q, $event)" />
                                    </div>
                                </div>
                                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top font-size-12">
                                    <span
                                        class="badge rounded-1 d-inline-flex align-items-center gap-1"
                                        :style="{ backgroundColor: `color-mix(in srgb, ${statusMeta(q.effective_status).tone} 14%, #fff)`, color: statusMeta(q.effective_status).tone }"
                                    >
                                        <Icon :icon="statusMeta(q.effective_status).icon" />{{ statusMeta(q.effective_status).label }}
                                    </span>
                                    <span class="fw-bold text-dark ledger-day-num">{{ formatKES(q.total, { decimals: 0 }) }}</span>
                                </div>
                            </div>
                        </div>

                        <!-- Pagination -->
                        <div
                            v-if="meta.last_page > 1"
                            class="px-3 px-md-4 py-3 border-top bg-white d-flex align-items-center justify-content-between flex-wrap gap-2"
                        >
                            <span class="font-size-12 text-muted">
                                Page <strong class="text-dark">{{ page }}</strong> of <strong class="text-dark">{{ meta.last_page }}</strong>
                            </span>
                            <div class="d-flex align-items-center gap-1">
                                <button type="button" class="btn btn-sm btn-white" :disabled="page <= 1 || loading" @click="loadQuotations(page - 1)">Previous</button>
                                <button type="button" class="btn btn-sm btn-white" :disabled="page >= meta.last_page || loading" @click="loadQuotations(page + 1)">Next</button>
                            </div>
                        </div>
                    </template>
                </div>
            </div>
        </div>
    </div>

    <QuotationDetailsModal
        ref="detailsModal"
        @changed="onQuotationChanged"
        @edit="goEdit"
        @toast="(p) => showToast(p.status, p.title, p.message)"
    />

    <ImageToast
        :status="toastStatus"
        :title="toastTitle"
        :message="toastMessage"
        :image="toastStatus === 'success' ? successImage : errorImage"
        :image-height="70"
        @hide="toastStatus = null"
    />
</template>

<script setup>
// ---------------------------------------------------------------
// Selling › Quotations — priced, non-binding offers. List with KPIs,
// search, status filter, column visibility and row actions (view,
// edit, send, accept, decline, convert, delete). Mirrors the Receipts
// and Customers manage-page patterns.
// ---------------------------------------------------------------
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'

import QuotationsAPI from '@/api/quotations'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import RowActionsMenu from '@/components/Data-tools/RowActionsMenu.vue'
import ImageToast from '@/components/ImageToast.vue'
import QuotationDetailsModal from './components/QuotationDetailsModal.vue'

import { formatKES } from '@/utils/currency'
import { formatDate } from '@/utils/dates'
import { statusMeta, QUOTATION_STATUSES, isEditable } from './helpers/quotationMeta'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const route = useRoute()
const router = useRouter()

const quotations = ref([])
const meta = ref({ total: 0, last_page: 1 })
const summary = ref({})
const page = ref(1)
const perPage = ref(20)
const loading = ref(false)
const loadError = ref('')

const searchQuery = ref('')
const statusFilter = ref('')
const statusOptions = QUOTATION_STATUSES

const detailsModal = ref(null)

const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
const chipStyle = { backgroundColor: 'color-mix(in srgb, #2164f3 12%, #fff)', color: '#2164f3' }

function showToast(status, title, message) {
    toastStatus.value = status
    toastTitle.value = title
    toastMessage.value = message
}

// Click-to-sort (on the loaded page)
const sortBy = ref('issue')
const sortOrder = ref('desc')
const sortIcon = computed(() => (sortOrder.value === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down'))
function toggleSort(colKey) {
    if (sortBy.value === colKey) sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    else {
        sortBy.value = colKey
        sortOrder.value = colKey === 'number' ? 'asc' : 'desc'
    }
}

const allColumns = reactive([
    { key: 'date', label: 'Issued', visible: true },
    { key: 'customer', label: 'Customer', visible: true },
    { key: 'validUntil', label: 'Valid until', visible: true },
    { key: 'items', label: 'Items', visible: true },
])
function col(key) {
    return allColumns.find((c) => c.key === key)?.visible ?? true
}
// Number + visible toggleables + Status + Total + Actions
const colSpan = computed(() => 3 + allColumns.filter((c) => c.visible).length)

const activeStatusLabel = computed(() => (statusFilter.value ? statusMeta(statusFilter.value).label : 'Status'))

const statCards = computed(() => {
    const s = summary.value || {}
    return [
        {
            key: 'total',
            label: 'Total quotations',
            value: Number(s.total ?? meta.value.total ?? quotations.value.length).toLocaleString('en-KE'),
            note: 'All time',
            icon: 'ri:file-list-3-line',
            tone: '#2164f3',
        },
        {
            key: 'open',
            label: 'Open',
            value: Number(s.open ?? 0).toLocaleString('en-KE'),
            note: 'Draft or sent, still valid',
            icon: 'ri:send-plane-line',
            tone: '#0ea5e9',
        },
        {
            key: 'open_value',
            label: 'Open value',
            value: formatKES(s.open_value ?? 0, { decimals: 0 }),
            note: 'Potential if all accepted',
            icon: 'ri:money-dollar-circle-line',
            tone: '#16a34a',
        },
        {
            key: 'converted',
            label: 'Converted',
            value: Number(s.converted ?? 0).toLocaleString('en-KE'),
            valueClass: 'text-dark',
            note: `${Number(s.accepted ?? 0).toLocaleString('en-KE')} accepted awaiting`,
            icon: 'ri:exchange-funds-line',
            tone: '#8b5cf6',
        },
    ]
})

// One customer's quotations, from a link (Customers page "Quote waiting" pill: ?customer=&customer_name=&status=)
const customerFilter = ref(null) // { id, name }

const chips = computed(() => {
    const out = []
    if (customerFilter.value) out.push({ key: 'customer', label: customerFilter.value.name, clear: () => { customerFilter.value = null; loadQuotations(1) } })
    if (statusFilter.value) out.push({ key: 'status', label: statusMeta(statusFilter.value).label, clear: () => { statusFilter.value = ''; loadQuotations(1) } })
    if (searchQuery.value.trim()) out.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = ''; loadQuotations(1) } })
    return out
})

function validClass(q) {
    const s = String(q.effective_status || '').toLowerCase()
    if (s === 'expired') return 'text-danger fw-semibold'
    return 'text-muted'
}

const sortedQuotations = computed(() => {
    const rows = quotations.value.slice()
    const dir = sortOrder.value === 'asc' ? 1 : -1
    rows.sort((a, b) => {
        if (sortBy.value === 'number') return String(a.quotation_number || '').localeCompare(String(b.quotation_number || '')) * dir
        if (sortBy.value === 'total') return (Number(a.total || 0) - Number(b.total || 0)) * dir
        if (sortBy.value === 'valid') return (new Date(a.valid_until || 0) - new Date(b.valid_until || 0)) * dir
        // issue date
        return (new Date(a.issue_date || 0) - new Date(b.issue_date || 0)) * dir
    })
    return rows
})

async function loadQuotations(toPage = 1) {
    loading.value = true
    loadError.value = ''
    page.value = toPage
    try {
        const params = { limit: perPage.value, page: toPage }
        if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
        if (statusFilter.value) params.status = statusFilter.value
        if (customerFilter.value?.id) params.customer_id = customerFilter.value.id
        const { data } = await QuotationsAPI.list(params)
        quotations.value = data?.data || []
        if (data?.meta) meta.value = data.meta
        if (data?.summary) summary.value = data.summary
    } catch (err) {
        console.error('Error loading quotations:', err)
        loadError.value = err.response?.data?.message || 'Could not load quotations.'
    } finally {
        loading.value = false
    }
}

function closeDropdown(event) {
    const menu = event?.currentTarget?.closest('.dropdown-menu')
    const toggle = menu?.previousElementSibling
    if (toggle) window.bootstrap?.Dropdown?.getInstance(toggle)?.hide()
    menu?.classList.remove('show')
    toggle?.classList.remove('show')
}

function pickStatus(val, event) {
    statusFilter.value = val
    closeDropdown(event)
    loadQuotations(1)
}

function clearFilters() {
    searchQuery.value = ''
    statusFilter.value = ''
    customerFilter.value = null
    loadQuotations(1)
}

function openDetails(q) {
    detailsModal.value?.open(q.id)
}

function goEdit(id) {
    router.push(`/sell/quotations/${id}/edit`)
}

function menuSectionsFor(q) {
    const items = [{ key: 'view', label: 'View', icon: 'ri:eye-line' }]
    if (isEditable(q)) items.push({ key: 'edit', label: 'Edit', icon: 'ri:edit-line' })
    const s = String(q.effective_status || '').toLowerCase()
    if (s === 'draft') items.push({ key: 'send', label: 'Mark as sent', icon: 'ri:send-plane-line' })
    if (s === 'draft' || s === 'sent') {
        items.push({ key: 'accept', label: 'Mark accepted', icon: 'ri:checkbox-circle-line' })
        items.push({ key: 'decline', label: 'Mark declined', icon: 'ri:close-circle-line' })
    }
    if (s === 'accepted') items.push({ key: 'convert', label: 'Convert to sale', icon: 'ri:exchange-funds-line' })
    const danger = []
    if (s !== 'converted') danger.push({ key: 'delete', label: 'Delete', icon: 'ri:delete-bin-line', variant: 'danger' })
    const sections = [{ id: 'actions', items }]
    if (danger.length) sections.push({ id: 'danger', items: danger })
    return sections
}

async function onRowAction(q, key) {
    if (key === 'view') { openDetails(q); return }
    if (key === 'edit') { goEdit(q.id); return }
    if (key === 'send') { await runAction(() => QuotationsAPI.send(q.id), 'Quotation marked as sent.'); return }
    if (key === 'accept') { await runAction(() => QuotationsAPI.accept(q.id), 'Quotation accepted.'); return }
    if (key === 'decline') { await runAction(() => QuotationsAPI.decline(q.id), 'Quotation declined.'); return }
    if (key === 'convert') {
        if (!window.confirm(`Convert ${q.quotation_number} into a sale? This creates a sales order.`)) return
        await runAction(() => QuotationsAPI.convert(q.id), 'Converted to a sale.')
        return
    }
    if (key === 'delete') {
        if (!window.confirm(`Delete ${q.quotation_number}? This cannot be undone.`)) return
        await runAction(() => QuotationsAPI.remove(q.id), 'Quotation deleted.')
    }
}

async function runAction(fn, successMsg) {
    try {
        await fn()
        showToast('success', 'Done', successMsg)
        loadQuotations(page.value)
    } catch (err) {
        showToast('error', 'Could not complete', err.response?.data?.message || 'Something went wrong.')
    }
}

function onQuotationChanged() {
    loadQuotations(page.value)
}

let searchTimer = null
function onSearchInput() {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => loadQuotations(1), 350)
}

watch(() => route.query.open, (val) => {
    if (val) detailsModal.value?.open(String(val))
})

onMounted(async () => {
    if (route.query.customer) {
        customerFilter.value = { id: String(route.query.customer), name: String(route.query.customer_name || 'This customer') }
    }
    if (route.query.status) statusFilter.value = String(route.query.status)
    await loadQuotations(1)
    if (route.query.open) detailsModal.value?.open(String(route.query.open))
})
</script>

<style scoped>
.sortable {
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
}
.sortable:hover {
    color: #2164f3;
}
</style>
