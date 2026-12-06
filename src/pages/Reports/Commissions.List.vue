<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                    <h4 class="mb-0 font-size-18">Commissions</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item text-muted">Reports</li>
                            <li class="breadcrumb-item active">Commissions</li>
                        </ol>
                    </div>
                </div>

                <div class="d-flex flex-wrap align-items-center gap-2">
                    <DateRangePicker v-model:dateFrom="dateFrom" v-model:dateTo="dateTo" variant="header" />
                    <button
                        type="button"
                        class="btn btn-white waves-effect d-inline-flex align-items-center gap-1"
                        :disabled="exporting || loading"
                        @click="exportCsv"
                    >
                        <i v-if="exporting" class="bx bx-loader bx-spin"></i>
                        <Icon v-else icon="ri:download-2-line" />
                        <span>Export CSV</span>
                    </button>
                    <router-link to="/staff?tab=workers" class="btn btn-primary d-inline-flex align-items-center gap-1">
                        <Icon icon="ri:team-line" />
                        <span>Manage team</span>
                    </router-link>
                </div>
            </div>
        </div>
    </div>

    <!-- Top KPI strip -->
    <div class="row g-3 mb-3">
        <div class="col-6 col-xl-3">
            <div class="card flat-card mb-0 h-100">
                <div class="card-body">
                    <small class="text-muted d-block mb-1">Total commission owed</small>
                    <SkeletonLoader v-if="loading && !rows.length" type="text" :lines="1" height="22px" width="120px" />
                    <div v-else class="fs-4 fw-bold text-success">{{ formatKES(summary.total_commission_kes || 0) }}</div>
                    <small class="text-muted">{{ dateRangeLabel }}</small>
                </div>
            </div>
        </div>
        <div class="col-6 col-xl-3">
            <div class="card flat-card mb-0 h-100">
                <div class="card-body">
                    <small class="text-muted d-block mb-1">Service sales value</small>
                    <SkeletonLoader v-if="loading && !rows.length" type="text" :lines="1" height="22px" width="120px" />
                    <div v-else class="fs-4 fw-bold text-dark">{{ formatKES(summary.total_sales_value_kes || 0, { decimals: 0 }) }}</div>
                    <small class="text-muted">Attributed revenue</small>
                </div>
            </div>
        </div>
        <div class="col-6 col-xl-3">
            <div class="card flat-card mb-0 h-100">
                <div class="card-body">
                    <small class="text-muted d-block mb-1">Services completed</small>
                    <SkeletonLoader v-if="loading && !rows.length" type="text" :lines="1" height="22px" width="70px" />
                    <div v-else class="fs-4 fw-bold text-dark">{{ summary.total_services || 0 }}</div>
                    <small class="text-muted">Across {{ summary.workers_count || 0 }} {{ summary.workers_count === 1 ? 'person' : 'people' }}</small>
                </div>
            </div>
        </div>
        <div class="col-6 col-xl-3">
            <div class="card flat-card mb-0 h-100">
                <div class="card-body">
                    <small class="text-muted d-block mb-1">Top earner</small>
                    <SkeletonLoader v-if="loading && !rows.length" type="text" :lines="1" height="22px" width="130px" />
                    <template v-else-if="topEarner">
                        <div class="fs-5 fw-bold text-dark text-truncate">{{ topEarner.worker_name }}</div>
                        <small class="text-success fw-medium">{{ formatKES(topEarner.commission_kes) }} · {{ topEarner.services_count }} jobs</small>
                    </template>
                    <template v-else>
                        <div class="fs-5 fw-bold text-muted">—</div>
                        <small class="text-muted">No completed jobs yet</small>
                    </template>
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
                            title="Refresh commissions"
                            class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0"
                            @click="loadReport()"
                        >
                            <span class="avatar-title bg-transparent text-reset">
                                <Icon icon="boxicons:refresh-ccw" class="fs-4" />
                            </span>
                        </button>

                        <div class="flex-grow-1" style="min-width: 0;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form class="input-group bg-light rounded pb-0 flex-nowrap" @submit.prevent="loadReport()">
                                        <div class="flex-grow-1">
                                            <input
                                                v-model="searchQuery"
                                                style="border-radius: 0px; padding-right: 35px;"
                                                type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search by name, phone or job role (e.g. Barber)..."
                                                spellcheck="false"
                                                aria-label="Search commissions"
                                                @input="onSearchInput"
                                            >
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i
                                                v-if="searchQuery !== ''"
                                                title="Clear search"
                                                style="right: 15px; left: unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="searchQuery = ''; loadReport()"
                                            ></i>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <!-- Mobile filter trigger -->
                        <div class="position-relative d-flex d-lg-none">
                            <button
                                type="button"
                                title="Filter commissions"
                                class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                                data-bs-toggle="dropdown"
                                data-bs-auto-close="outside"
                                aria-expanded="false"
                            >
                                <span class="avatar-title bg-transparent text-reset"><i class="mdi mdi-filter-variant fs-4"></i></span>
                                <span v-if="jobTitleFilter || branchFilter" class="filter-dot"></span>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 245px; max-height: 70vh; overflow-y: auto;">
                                <h6 class="dropdown-header">Job role</h6>
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: !jobTitleFilter }"
                                    @click="pickFilter('jobTitle', '')"
                                >All job roles</a>
                                <a
                                    v-for="jt in jobTitles"
                                    :key="`m-cjt-${jt.value}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: jobTitleFilter === jt.value }"
                                    @click="pickFilter('jobTitle', jt.value)"
                                >{{ jt.label }} ({{ jt.count }})</a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Branch</h6>
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: !branchFilter }"
                                    @click="pickFilter('branch', '')"
                                >All branches</a>
                                <a
                                    v-for="b in branches"
                                    :key="`m-cb-${b.id}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: String(branchFilter) === String(b.id) }"
                                    @click="pickFilter('branch', String(b.id))"
                                >{{ b.name }}</a>
                            </div>
                        </div>

                        <!-- Desktop: Job role filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="jobTitleFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:briefcase-4-line" class="fs-4" />
                                <span>{{ jobTitleFilter || 'Job role' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 220px; max-height: 320px; overflow-y: auto;">
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: !jobTitleFilter }"
                                    @click="pickFilter('jobTitle', '', $event)"
                                >All job roles</a>
                                <a
                                    v-for="jt in jobTitles"
                                    :key="`d-cjt-${jt.value}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: jobTitleFilter === jt.value }"
                                    @click="pickFilter('jobTitle', jt.value, $event)"
                                >
                                    <span>{{ jt.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ jt.count }}</span>
                                </a>
                                <span v-if="!jobTitles.length" class="dropdown-item-text small text-muted px-2 py-1">
                                    No job titles yet (e.g. Barber)
                                </span>
                            </div>
                        </div>

                        <!-- Desktop: Branch filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="branchFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:store-2-line" class="fs-4" />
                                <span>{{ activeBranchLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 210px; max-height: 320px; overflow-y: auto;">
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: !branchFilter }"
                                    @click="pickFilter('branch', '', $event)"
                                >All branches</a>
                                <a
                                    v-for="b in branches"
                                    :key="`d-cb-${b.id}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: String(branchFilter) === String(b.id) }"
                                    @click="pickFilter('branch', String(b.id), $event)"
                                >{{ b.name }}</a>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Totals & include_zero row -->
                <div class="card-body py-2 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-13">
                    <div class="d-flex flex-wrap align-items-center gap-2">
                        <div v-if="loading && !rows.length">
                            <SkeletonLoader type="text" :lines="1" height="10px" width="160px" />
                        </div>
                        <span v-else class="text-muted">
                            Showing <span class="fw-bold text-black">{{ sortedRows.length }}</span>
                            {{ sortedRows.length === 1 ? 'provider' : 'providers' }}
                        </span>

                        <template v-if="chips.length">
                            <span class="text-muted">· Filters in use:</span>
                            <span
                                v-for="c in chips"
                                :key="c.key"
                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                                :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
                            >
                                <span>{{ c.label }}</span>
                                <a
                                    href="javascript:void(0);"
                                    class="d-inline-flex align-items-center"
                                    :style="{ color: PRODUCT_TAG_TONES.blue.color }"
                                    @click="c.clear()"
                                ><i class="mdi mdi-close"></i></a>
                            </span>
                            <a v-if="chips.length > 1" href="javascript:void(0);" class="font-size-12" @click="clearFilters">Clear all</a>
                        </template>
                    </div>

                    <div class="form-check mb-0 d-flex align-items-center gap-2">
                        <input
                            id="includeZeroProviders"
                            v-model="includeZero"
                            class="form-check-input mt-0 cursor-pointer"
                            type="checkbox"
                            @change="loadReport"
                        >
                        <label class="form-check-label font-size-13 text-dark fw-medium mb-0 cursor-pointer" for="includeZeroProviders">
                            Include providers with 0 jobs in period
                        </label>
                    </div>
                </div>

                <div class="card-body p-0" style="min-height: 50vh;">
                    <div v-if="loadError" class="text-center p-5">
                        <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
                        <h5 class="fw-bold text-dark">Could not load commissions</h5>
                        <p class="text-muted mb-3">{{ loadError }}</p>
                        <button type="button" class="btn btn-white border" @click="loadReport()">Try again</button>
                    </div>

                    <div v-else-if="!loading && !sortedRows.length" class="text-center p-5">
                        <Icon icon="ri:scissors-2-line" class="text-black opacity-25" style="font-size: 96px;" />
                        <h4 class="fw-bold text-dark mb-2">{{ chips.length ? 'Nobody matches those filters' : 'No completed service jobs in this range' }}</h4>
                        <p class="text-muted mb-3">
                            {{ chips.length
                                ? 'Clear filters or tick "Include providers with 0 jobs" to view all service providers.'
                                : 'When services are sold and attributed to providers at Counter POS checkout, their commissions calculate automatically here.' }}
                        </p>
                        <button v-if="chips.length" type="button" class="btn btn-white border me-2" @click="clearFilters">Clear filters</button>
                        <button v-if="!includeZero" type="button" class="btn btn-primary" @click="includeZero = true; loadReport()">
                            Show all providers
                        </button>
                    </div>

                    <template v-else>
                        <!-- Desktop table -->
                        <div class="table-responsive d-none d-md-block">
                            <table class="table verticle-middle table-hover mb-0">
                                <thead class="table-light text-nowrap">
                                    <tr>
                                        <th class="sortable" @click="toggleSort('name')">
                                            Individual <i v-if="sortBy === 'name'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th>Account &amp; Branch</th>
                                        <th>Assigned services</th>
                                        <th class="sortable text-end" @click="toggleSort('services')">
                                            Jobs done <i v-if="sortBy === 'services'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th class="sortable text-end" @click="toggleSort('sales')">
                                            Sales value <i v-if="sortBy === 'sales'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th class="sortable text-end" @click="toggleSort('commission')">
                                            Commission earned <i v-if="sortBy === 'commission'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th class="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody v-if="loading && !rows.length">
                                    <tr v-for="n in 5" :key="`csk-${n}`">
                                        <td v-for="c in 7" :key="c"><SkeletonLoader type="text" :lines="1" height="12px" width="90px" /></td>
                                    </tr>
                                </tbody>
                                <tbody v-else>
                                    <tr
                                        v-for="r in sortedRows"
                                        :key="r.worker_id"
                                        class="staff-row"
                                        @click="openBreakdown(r, 'earnings')"
                                    >
                                        <td>
                                            <div class="d-flex align-items-center gap-2">
                                                <div class="avatar-xs flex-shrink-0">
                                                    <img
                                                        v-if="r.profile_photo_url"
                                                        :src="r.profile_photo_url"
                                                        :alt="r.worker_name"
                                                        class="rounded-circle object-fit-cover w-100 h-100"
                                                    />
                                                    <span v-else class="avatar-title rounded-circle bg-secondary bg-soft text-dark fw-semibold font-size-11">
                                                        {{ initialsOf(r.worker_name) }}
                                                    </span>
                                                </div>
                                                <div class="min-w-0">
                                                    <div class="fw-bold text-dark text-truncate" style="max-width: 210px;">
                                                        {{ r.worker_name }}
                                                    </div>
                                                    <small class="text-muted d-block text-truncate">
                                                        {{ r.job_title || 'Service staff' }}
                                                        <template v-if="r.worker_phone"> · {{ r.worker_phone }}</template>
                                                    </small>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span
                                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1"
                                                :style="productTagStyle(r.is_login ? PRODUCT_TAG_TONES.blue : PRODUCT_TAG_TONES.slate)"
                                            >
                                                {{ r.is_login ? 'Has login' : 'No login' }}
                                            </span>
                                            <small class="d-block text-muted mt-1">{{ r.branch_name || 'Any branch' }}</small>
                                        </td>
                                        <td>
                                            <span class="fw-medium text-dark">
                                                {{ r.assigned_services_count
                                                    ? `${r.assigned_services_count} ${r.assigned_services_count === 1 ? 'service' : 'services'}`
                                                    : 'Standard services' }}
                                            </span>
                                        </td>
                                        <td class="text-end fw-medium text-dark">{{ r.services_count }}</td>
                                        <td class="text-end text-nowrap">{{ formatKES(r.sales_value_kes) }}</td>
                                        <td class="text-end text-nowrap">
                                            <div class="fw-bold" :class="r.commission_kes > 0 ? 'text-success' : 'text-muted'">
                                                {{ formatKES(r.commission_kes) }}
                                            </div>
                                            <small v-if="r.services_count > 0" class="text-muted">
                                                Avg {{ formatKES(r.commission_kes / r.services_count, { decimals: 0 }) }} / job
                                            </small>
                                        </td>
                                        <td class="text-end" @click.stop>
                                            <RowActionsMenu
                                                :sections="menuSectionsFor(r)"
                                                :label="`Actions for ${r.worker_name}`"
                                                @select="onRowAction(r, $event)"
                                            />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Mobile cards -->
                        <div class="d-md-none">
                            <template v-if="loading && !rows.length">
                                <div v-for="n in 4" :key="`cmk-${n}`" class="p-3 border-bottom"><SkeletonLoader type="text" :lines="2" height="12px" /></div>
                            </template>
                            <div
                                v-for="r in sortedRows"
                                :key="`cm-${r.worker_id}`"
                                class="staff-card"
                                @click="openBreakdown(r, 'earnings')"
                            >
                                <div class="avatar-sm flex-shrink-0">
                                    <img
                                        v-if="r.profile_photo_url"
                                        :src="r.profile_photo_url"
                                        :alt="r.worker_name"
                                        class="rounded-circle object-fit-cover w-100 h-100"
                                    />
                                    <span v-else class="avatar-title rounded-circle bg-secondary bg-soft text-dark fw-semibold">
                                        {{ initialsOf(r.worker_name) }}
                                    </span>
                                </div>
                                <div class="flex-grow-1 min-w-0">
                                    <div class="d-flex align-items-center justify-content-between gap-2">
                                        <span class="fw-bold text-dark text-truncate">{{ r.worker_name }}</span>
                                        <span class="fw-bold text-success text-nowrap">{{ formatKES(r.commission_kes) }}</span>
                                    </div>
                                    <div class="font-size-12 text-muted text-truncate">
                                        {{ r.job_title || 'Service staff' }} · {{ r.services_count }} jobs · {{ formatKES(r.sales_value_kes, { decimals: 0 }) }} sales
                                    </div>
                                </div>
                                <RowActionsMenu
                                    :sections="menuSectionsFor(r)"
                                    :label="`Actions for ${r.worker_name}`"
                                    @select="onRowAction(r, $event)"
                                />
                            </div>
                        </div>
                    </template>
                </div>
            </div>
        </div>
    </div>

    <Teleport to="body">
        <ProviderServicesDrawer
            ref="drawer"
            @updated="loadReport()"
            @toast="({ title, message }) => showToast('success', title, message)"
            @error="({ title, message }) => showToast('error', title, message)"
        />
    </Teleport>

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
// Reports › Commissions — per-individual service & commission hub.
// Lists every service provider's completed jobs, sales value, and
// commissions earned over a date range, with click-through to each
// person's Services & Rates + itemized Commission Ledger drawer.
// ---------------------------------------------------------------
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { format, subDays } from 'date-fns'

// API
import CommissionsAPI from '@/api/commissions'
import BranchesAPI from '@/api/branches'

// Components
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import RowActionsMenu from '@/components/Data-tools/RowActionsMenu.vue'
import ImageToast from '@/components/ImageToast.vue'
import ProviderServicesDrawer from '@/pages/Staff/components/ProviderServicesDrawer.vue'

// Utils
import { formatKES } from '@/utils/currency'
import { initialsOf } from '@/pages/Staff/helpers/staffMeta'
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const router = useRouter()
const dateFrom = ref(subDays(new Date(), 29))
const dateTo = ref(new Date())
const searchQuery = ref('')
const jobTitleFilter = ref('')
const branchFilter = ref('')
const includeZero = ref(true)

const rows = ref([])
const summary = ref({ workers_count: 0, total_services: 0, total_sales_value_kes: 0, total_commission_kes: 0 })
const jobTitles = ref([])
const branches = ref([])
const loading = ref(false)
const loadError = ref('')
const exporting = ref(false)

const sortBy = ref('commission')
const sortOrder = ref('desc')
const sortIcon = computed(() => (sortOrder.value === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down'))

const drawer = ref(null)
const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')

function showToast(status, title, message) {
    toastStatus.value = status
    toastTitle.value = title
    toastMessage.value = message
}

const dateRangeLabel = computed(() => {
    if (!dateFrom.value || !dateTo.value) return 'Selected dates'
    return `${format(dateFrom.value, 'dd MMM')} – ${format(dateTo.value, 'dd MMM yyyy')}`
})

const activeBranchLabel = computed(() => {
    if (!branchFilter.value) return 'Branch'
    return branches.value.find((b) => String(b.id) === String(branchFilter.value))?.name || 'Branch'
})

const topEarner = computed(() => {
    const sorted = rows.value.slice().sort((a, b) => b.commission_kes - a.commission_kes)
    return sorted[0] && sorted[0].commission_kes > 0 ? sorted[0] : null
})

const chips = computed(() => {
    const out = []
    if (jobTitleFilter.value) {
        out.push({ key: 'jt', label: `Role: ${jobTitleFilter.value}`, clear: () => { jobTitleFilter.value = ''; loadReport() } })
    }
    if (branchFilter.value) {
        out.push({ key: 'br', label: activeBranchLabel.value, clear: () => { branchFilter.value = ''; loadReport() } })
    }
    if (searchQuery.value.trim()) {
        out.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = ''; loadReport() } })
    }
    return out
})

const sortedRows = computed(() => {
    const dir = sortOrder.value === 'asc' ? 1 : -1
    return rows.value.slice().sort((a, b) => {
        if (sortBy.value === 'name') return a.worker_name.localeCompare(b.worker_name) * dir
        if (sortBy.value === 'services') return (a.services_count - b.services_count) * dir || a.worker_name.localeCompare(b.worker_name)
        if (sortBy.value === 'sales') return (a.sales_value_kes - b.sales_value_kes) * dir || a.worker_name.localeCompare(b.worker_name)
        return (a.commission_kes - b.commission_kes) * dir || a.worker_name.localeCompare(b.worker_name)
    })
})

function toggleSort(col) {
    if (sortBy.value === col) sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    else {
        sortBy.value = col
        sortOrder.value = col === 'name' ? 'asc' : 'desc'
    }
}

function buildParams() {
    const params = {}
    if (dateFrom.value) params.from = format(dateFrom.value, 'yyyy-MM-dd')
    if (dateTo.value) params.to = format(dateTo.value, 'yyyy-MM-dd')
    if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
    if (jobTitleFilter.value) params.job_title = jobTitleFilter.value
    if (branchFilter.value) params.branch_id = Number(branchFilter.value)
    if (includeZero.value) params.include_zero = 1
    return params
}

async function loadReport() {
    loading.value = true
    loadError.value = ''
    try {
        const { data } = await CommissionsAPI.list(buildParams())
        rows.value = data.data || []
        summary.value = data.summary || { workers_count: 0, total_services: 0, total_sales_value_kes: 0, total_commission_kes: 0 }
        jobTitles.value = data.meta?.job_titles || []
    } catch (err) {
        console.error('Error fetching commissions report:', err)
        loadError.value = err.response?.data?.message || 'Please check your connection and try again.'
    } finally {
        loading.value = false
    }
}

async function loadBranches() {
    try {
        const { data } = await BranchesAPI.list({ include_inactive: 1 })
        branches.value = data.data || []
    } catch (err) {
        console.error('Error loading branches:', err)
    }
}

async function exportCsv() {
    exporting.value = true
    try {
        const res = await CommissionsAPI.exportCsv(buildParams())
        const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `commissions-${format(new Date(), 'yyyy-MM-dd')}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    } catch (err) {
        console.error('Error exporting commissions CSV:', err)
        showToast('error', 'Export failed', err.response?.data?.message || 'Could not export CSV.')
    } finally {
        exporting.value = false
    }
}

function closeDropdown(event) {
    const menu = event?.currentTarget?.closest('.dropdown-menu')
    const toggle = menu?.previousElementSibling
    if (toggle) window.bootstrap?.Dropdown?.getInstance(toggle)?.hide()
    menu?.classList.remove('show')
    toggle?.classList.remove('show')
}

function pickFilter(kind, val, event) {
    if (kind === 'jobTitle') jobTitleFilter.value = val
    else if (kind === 'branch') branchFilter.value = val
    closeDropdown(event)
    loadReport()
}

function clearFilters() {
    searchQuery.value = ''
    jobTitleFilter.value = ''
    branchFilter.value = ''
    loadReport()
}

function openBreakdown(r, tab = 'earnings') {
    drawer.value?.open({
        workerId: r.worker_id,
        userId: r.user_id || null,
        name: r.worker_name,
        phone: r.worker_phone || '',
        jobTitle: r.job_title || '',
        photoUrl: r.profile_photo_url || null,
        branchName: r.branch_name || '',
    }, {
        tab,
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
    })
}

function menuSectionsFor(r) {
    return [
        {
            id: 'actions',
            items: [
                { key: 'profile', label: 'Commission profile', icon: 'ri:bar-chart-2-line' },
                { key: 'earnings', label: 'Earned breakdown', icon: 'ri:money-dollar-circle-line' },
                { key: 'rules', label: 'Services & rates', icon: 'ri:scissors-2-line' },
            ],
        },
    ]
}

function onRowAction(r, key) {
    if (key === 'profile') {
        router.push(`/staff/commissions/${r.worker_id}`)
        return
    }
    openBreakdown(r, key === 'rules' ? 'rules' : 'earnings')
}

let searchTimer = null
function onSearchInput() {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(loadReport, 350)
}

let dateTimer = null
watch([dateFrom, dateTo], () => {
    clearTimeout(dateTimer)
    dateTimer = setTimeout(loadReport, 60)
})

onMounted(() => {
    loadBranches()
    loadReport()
})
</script>
