<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                    <h4 class="mb-sm-0 font-size-18 pb-1">Riders &amp; Delivery Fleet</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item text-muted">People</li>
                            <li class="breadcrumb-item active">Riders</li>
                        </ol>
                    </div>
                </div>

                <div class="d-flex flex-wrap align-items-center gap-2 staff-dash-toolbar">
                    <button
                        type="button"
                        class="btn btn-primary d-inline-flex align-items-center gap-1 fw-semibold"
                        @click="openAddModal"
                    >
                        <Icon icon="ri:e-bike-2-line" class="fs-5" />
                        <span>Add Rider</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Top KPI strip -->
    <div class="row g-3 mb-3">
        <div v-for="card in statCards" :key="card.key" class="col-6 col-xl-3">
            <div class="card mini-stats-wid flat-card mb-0 h-100">
                <div class="card-body">
                    <div class="d-flex align-items-center">
                        <div class="flex-grow-1 min-w-0">
                            <p class="text-muted fw-medium mb-1 text-truncate font-size-13">{{ card.label }}</p>
                            <template v-if="loading && !riders.length">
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
                    <div class="d-flex gap-2 gap-md-3 align-items-center staff-dash-toolbar">
                        <button
                            type="button"
                            title="Refresh riders"
                            class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0"
                            @click="loadRiders()"
                        >
                            <span class="avatar-title bg-transparent text-reset">
                                <Icon icon="boxicons:refresh-ccw" class="fs-4" />
                            </span>
                        </button>

                        <div class="flex-grow-1" style="min-width: 0;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form class="input-group bg-light rounded pb-0 flex-nowrap" @submit.prevent="loadRiders()">
                                        <div class="flex-grow-1">
                                            <input
                                                v-model="searchQuery"
                                                style="border-radius: 0px; padding-right: 35px;"
                                                type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search by rider name, phone, plate (e.g. KMFQ) or provider..."
                                                spellcheck="false"
                                                aria-label="Search riders"
                                                @input="onSearchInput"
                                            >
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i
                                                v-if="searchQuery !== ''"
                                                title="Clear search"
                                                style="right: 15px; left: unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="searchQuery = ''; loadRiders()"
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
                                title="Filter riders"
                                class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                                data-bs-toggle="dropdown"
                                data-bs-auto-close="outside"
                                aria-expanded="false"
                            >
                                <span class="avatar-title bg-transparent text-reset"><i class="mdi mdi-filter-variant fs-4"></i></span>
                                <span v-if="providerFilter || staffFilter !== '' || branchFilter" class="filter-dot"></span>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 245px; max-height: 70vh; overflow-y: auto;">
                                <h6 class="dropdown-header">Delivery provider</h6>
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: !providerFilter }"
                                    @click="pickFilter('provider', '')"
                                >All providers</a>
                                <a
                                    v-for="p in providers"
                                    :key="`m-rp-${p.id}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: String(providerFilter) === String(p.id) }"
                                    @click="pickFilter('provider', String(p.id))"
                                >{{ p.name }}</a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Rider type</h6>
                                <a href="javascript:void(0);" class="dropdown-item" :class="{ active: staffFilter === '' }" @click="pickFilter('type', '')">All riders</a>
                                <a href="javascript:void(0);" class="dropdown-item" :class="{ active: staffFilter === '1' }" @click="pickFilter('type', '1')">Business staff</a>
                                <a href="javascript:void(0);" class="dropdown-item" :class="{ active: staffFilter === '0' }" @click="pickFilter('type', '0')">External / courier</a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Branch</h6>
                                <a href="javascript:void(0);" class="dropdown-item" :class="{ active: !branchFilter }" @click="pickFilter('branch', '')">All branches</a>
                                <a
                                    v-for="b in branches"
                                    :key="`m-rb-${b.id}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: String(branchFilter) === String(b.id) }"
                                    @click="pickFilter('branch', String(b.id))"
                                >{{ b.name }}</a>
                            </div>
                        </div>

                        <!-- Desktop: Provider filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="providerFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:truck-line" class="fs-5" />
                                <span>{{ activeProviderLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-5"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 220px; max-height: 320px; overflow-y: auto;">
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: !providerFilter }"
                                    @click="pickFilter('provider', '', $event)"
                                >All providers</a>
                                <a
                                    v-for="p in providers"
                                    :key="`d-rp-${p.id}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: String(providerFilter) === String(p.id) }"
                                    @click="pickFilter('provider', String(p.id), $event)"
                                >{{ p.name }}</a>
                            </div>
                        </div>

                        <!-- Desktop: Type filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="staffFilter !== '' ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:user-follow-line" class="fs-5" />
                                <span>{{ staffFilter === '1' ? 'Business staff' : (staffFilter === '0' ? 'External' : 'Type') }}</span>
                                <i class="mdi mdi-chevron-down fs-5"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 190px;">
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: staffFilter === '' }" @click="pickFilter('type', '', $event)">All riders</a>
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: staffFilter === '1' }" @click="pickFilter('type', '1', $event)">Business staff</a>
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: staffFilter === '0' }" @click="pickFilter('type', '0', $event)">External / courier</a>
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
                                <Icon icon="ri:store-2-line" class="fs-5" />
                                <span>{{ activeBranchLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-5"></i>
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
                                    :key="`d-rb-${b.id}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: String(branchFilter) === String(b.id) }"
                                    @click="pickFilter('branch', String(b.id), $event)"
                                >{{ b.name }}</a>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Totals & include_inactive row -->
                <div class="card-body py-2 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-13">
                    <div class="d-flex flex-wrap align-items-center gap-2">
                        <div v-if="loading && !riders.length">
                            <SkeletonLoader type="text" :lines="1" height="10px" width="160px" />
                        </div>
                        <span v-else class="text-muted">
                            Showing <span class="fw-bold text-black">{{ sortedRiders.length }}</span>
                            {{ sortedRiders.length === 1 ? 'rider' : 'riders' }}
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
                            id="includeInactiveRiders"
                            v-model="includeInactive"
                            class="form-check-input mt-0 cursor-pointer"
                            type="checkbox"
                            @change="loadRiders"
                        >
                        <label class="form-check-label font-size-13 text-dark fw-medium mb-0 cursor-pointer" for="includeInactiveRiders">
                            Include inactive riders
                        </label>
                    </div>
                </div>

                <div class="card-body p-0" style="min-height: 45vh;">
                    <div v-if="loadError" class="text-center p-5">
                        <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
                        <h5 class="fw-bold text-dark">Could not load riders</h5>
                        <p class="text-muted mb-3">{{ loadError }}</p>
                        <button type="button" class="btn btn-white" @click="loadRiders()">Try again</button>
                    </div>

                    <div v-else-if="!loading && !sortedRiders.length" class="text-center p-5">
                        <Icon icon="ri:e-bike-2-line" class="text-black opacity-25" style="font-size: 92px;" />
                        <h4 class="fw-bold text-dark mb-2">{{ chips.length ? 'No riders match those filters' : 'No delivery riders registered yet' }}</h4>
                        <p class="text-muted mb-3">
                            {{ chips.length
                                ? 'Clear filters or tick "Include inactive riders" to see all riders.'
                                : 'Register in-house riders or external couriers (like Glovo, Sendy, or Uber Package) once so cashiers can assign them quickly at Counter POS.' }}
                        </p>
                        <button v-if="chips.length" type="button" class="btn btn-white me-2" @click="clearFilters">Clear filters</button>
                        <button type="button" class="btn btn-primary" @click="openAddModal">
                            <Icon icon="ri:e-bike-2-line" class="me-1" />
                            <span>Add first rider</span>
                        </button>
                    </div>

                    <template v-else>
                        <!-- Desktop table -->
                        <div class="table-responsive d-none d-md-block">
                            <table class="table verticle-middle table-hover mb-0 simple-log-table">
                                <thead class="text-nowrap">
                                    <tr>
                                        <th class="sortable" @click="toggleSort('name')">
                                            Rider <i v-if="sortBy === 'name'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th>Provider &amp; Type</th>
                                        <th>Primary Vehicle</th>
                                        <th>Branch</th>
                                        <th class="sortable text-end" @click="toggleSort('deliveries')">
                                            Deliveries <i v-if="sortBy === 'deliveries'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th class="sortable text-end" @click="toggleSort('fees')">
                                            Delivery fees <i v-if="sortBy === 'fees'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th>Status</th>
                                        <th class="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody v-if="loading && !riders.length">
                                    <tr v-for="n in 5" :key="`rsk-${n}`">
                                        <td v-for="c in 8" :key="c"><SkeletonLoader type="text" :lines="1" height="12px" width="84px" /></td>
                                    </tr>
                                </tbody>
                                <tbody v-else>
                                    <tr
                                        v-for="r in sortedRiders"
                                        :key="r.id"
                                        class="staff-row"
                                        :class="{ 'opacity-75': !r.is_active }"
                                        @click="openDrawer(r, 'vehicles')"
                                    >
                                        <td>
                                            <div class="d-flex align-items-center gap-2">
                                                <div class="avatar-xs flex-shrink-0">
                                                    <span class="avatar-title rounded-circle bg-soft-info text-info fw-semibold font-size-11">
                                                        {{ initialsOf(r.full_name) }}
                                                    </span>
                                                </div>
                                                <div class="min-w-0">
                                                    <div class="fw-semibold text-dark text-truncate">{{ r.full_name }}</div>
                                                    <small class="text-muted">{{ r.phone || 'No phone' }}</small>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div class="d-flex flex-wrap align-items-center gap-1">
                                                <span class="fw-medium text-dark font-size-13">
                                                    {{ r.delivery_provider?.name || 'Business Rider' }}
                                                </span>
                                                <span
                                                    class="badge font-size-10 fw-semibold px-2 py-1 rounded-1"
                                                    :style="productTagStyle(r.is_staff ? PRODUCT_TAG_TONES.blue : PRODUCT_TAG_TONES.slate)"
                                                >
                                                    {{ r.is_staff ? 'Staff' : 'External' }}
                                                </span>
                                            </div>
                                            <small v-if="r.is_staff && r.staff_user?.name" class="text-muted">
                                                Login: {{ r.staff_user.name }}
                                            </small>
                                        </td>
                                        <td>
                                            <template v-if="r.vehicles?.length">
                                                <span class="badge bg-light border text-dark font-monospace font-size-11 px-2 py-1 rounded-1">
                                                    {{ r.vehicles[0].registration_number }}
                                                </span>
                                                <small class="text-muted ms-1">
                                                    {{ vehicleLabel(r.vehicles[0].vehicle_type) }}
                                                    <template v-if="r.vehicles.length > 1"> · +{{ r.vehicles.length - 1 }}</template>
                                                </small>
                                            </template>
                                            <span v-else class="text-muted font-size-12">—</span>
                                        </td>
                                        <td class="text-muted font-size-13">
                                            {{ r.branch?.name || 'All branches' }}
                                        </td>
                                        <td class="text-end ledger-day-num">
                                            <span class="fw-semibold text-dark">{{ r.deliveries_count ?? 0 }}</span>
                                            <small v-if="r.active_deliveries_count" class="d-block text-primary font-size-11">
                                                {{ r.active_deliveries_count }} active
                                            </small>
                                        </td>
                                        <td class="text-end ledger-day-num fw-semibold text-dark">
                                            {{ formatKES(r.total_delivery_fees || 0, { decimals: 0 }) }}
                                        </td>
                                        <td>
                                            <span
                                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1"
                                                :class="r.is_active ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'"
                                            >
                                                {{ r.is_active ? 'Active' : 'Inactive' }}
                                            </span>
                                        </td>
                                        <td class="text-end" @click.stop>
                                            <RowActionsMenu
                                                :sections="menuSectionsFor(r)"
                                                @select="onRowAction(r, $event)"
                                            />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Mobile cards (< md) -->
                        <div class="d-md-none p-3 d-flex flex-column gap-2">
                            <div v-if="loading && !riders.length" class="py-3">
                                <SkeletonLoader type="text" :lines="4" height="14px" />
                            </div>
                            <div
                                v-for="r in sortedRiders"
                                :key="`rm-${r.id}`"
                                class="border rounded-2 p-3 bg-white"
                                :class="{ 'opacity-75': !r.is_active }"
                                @click="openDrawer(r, 'vehicles')"
                            >
                                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                                    <div class="min-w-0">
                                        <div class="fw-bold text-dark text-truncate">{{ r.full_name }}</div>
                                        <small class="text-muted">
                                            {{ r.delivery_provider?.name || 'Business Rider' }}
                                            <template v-if="r.phone"> · {{ r.phone }}</template>
                                        </small>
                                    </div>
                                    <div @click.stop>
                                        <RowActionsMenu
                                            :sections="menuSectionsFor(r)"
                                            @select="onRowAction(r, $event)"
                                        />
                                    </div>
                                </div>
                                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top font-size-12">
                                    <div>
                                        <span v-if="r.vehicles?.length" class="badge bg-light border text-dark font-monospace rounded-1 me-1">
                                            {{ r.vehicles[0].registration_number }}
                                        </span>
                                        <span class="badge rounded-1" :class="r.is_active ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'">
                                            {{ r.is_active ? 'Active' : 'Inactive' }}
                                        </span>
                                    </div>
                                    <span class="fw-semibold text-dark ledger-day-num">
                                        {{ r.deliveries_count ?? 0 }} deliveries · {{ formatKES(r.total_delivery_fees || 0, { decimals: 0 }) }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </div>
        </div>
    </div>

    <Teleport to="body">
        <RiderDetailsDrawer
            ref="drawer"
            @edit="openEditModal"
            @updated="onDrawerUpdated"
            @toast="({ title, message }) => showToast('success', title, message)"
            @error="({ title, message }) => showToast('error', title, message)"
        />
    </Teleport>

    <RiderQuickModal
        :visible="showRiderModal"
        :rider="editingRider"
        :providers="providers"
        :staff-list="staffList"
        :branches="branches"
        :show-notes="true"
        @close="showRiderModal = false"
        @created="onRiderSaved('created', $event)"
        @updated="onRiderSaved('updated', $event)"
        @provider-created="onProviderCreated"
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
// People › Riders & Delivery Fleet — manage reusable in-house staff
// riders and external couriers, vehicle plates, and delivery history.
// ---------------------------------------------------------------
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'

// API
import ridersApi from '@/api/riders'
import BranchesAPI from '@/api/branches'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import RowActionsMenu from '@/components/Data-tools/RowActionsMenu.vue'
import ImageToast from '@/components/ImageToast.vue'
import RiderQuickModal from '@/pages/Sell/components/RiderQuickModal.vue'
import RiderDetailsDrawer from './components/RiderDetailsDrawer.vue'

// Utils
import { formatKES } from '@/utils/currency'
import { initialsOf } from '@/pages/Staff/helpers/staffMeta'
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const VEHICLE_LABELS = {
    motorbike: 'Motorbike',
    car: 'Car',
    van: 'Van / Pickup',
    tuk_tuk: 'Tuk-Tuk',
    bicycle: 'Bicycle',
}

const route = useRoute()
const router = useRouter()

const riders = ref([])
const providers = ref([])
const staffList = ref([])
const branches = ref([])
const summary = ref({
    total_riders: 0,
    active_riders: 0,
    inactive_riders: 0,
    staff_riders: 0,
    external_riders: 0,
    total_deliveries: 0,
    active_deliveries: 0,
})

const loading = ref(false)
const loadError = ref('')

const searchQuery = ref('')
const providerFilter = ref('')
const staffFilter = ref('')
const branchFilter = ref('')
const includeInactive = ref(false)

const sortBy = ref('name')
const sortOrder = ref('asc')
const sortIcon = computed(() => (sortOrder.value === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down'))

const drawer = ref(null)
const showRiderModal = ref(false)
const editingRider = ref(null)

const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')

function showToast(status, title, message) {
    toastStatus.value = status
    toastTitle.value = title
    toastMessage.value = message
}

function vehicleLabel(type) {
    return VEHICLE_LABELS[type] || 'Motorbike'
}

const activeProviderLabel = computed(() => {
    if (!providerFilter.value) return 'Provider'
    return providers.value.find((p) => String(p.id) === String(providerFilter.value))?.name || 'Provider'
})

const activeBranchLabel = computed(() => {
    if (!branchFilter.value) return 'Branch'
    return branches.value.find((b) => String(b.id) === String(branchFilter.value))?.name || 'Branch'
})

const statCards = computed(() => {
    const s = summary.value || {}
    return [
        {
            key: 'active',
            label: 'Active riders',
            value: Number(s.active_riders ?? 0).toLocaleString('en-KE'),
            note: `${s.external_riders ?? 0} external · ${s.staff_riders ?? 0} staff`,
            icon: 'ri:e-bike-2-line',
            tone: '#2164f3',
        },
        {
            key: 'partners',
            label: 'Delivery partners',
            value: Number(providers.value.length || 0).toLocaleString('en-KE'),
            note: 'Fleet & courier channels',
            icon: 'ri:truck-line',
            tone: '#0b8fa8',
        },
        {
            key: 'deliveries',
            label: 'Completed deliveries',
            value: Number(s.total_deliveries ?? 0).toLocaleString('en-KE'),
            valueClass: 'text-success',
            note: 'Assigned orders tracked',
            icon: 'ri:route-line',
            tone: '#10b981',
        },
        {
            key: 'active-deliveries',
            label: 'In progress now',
            value: Number(s.active_deliveries ?? 0).toLocaleString('en-KE'),
            valueClass: 'text-primary',
            note: 'Pending or dispatched',
            icon: 'ri:time-line',
            tone: '#f59e0b',
        },
    ]
})

const chips = computed(() => {
    const out = []
    if (providerFilter.value) {
        out.push({ key: 'prov', label: activeProviderLabel.value, clear: () => { providerFilter.value = ''; loadRiders() } })
    }
    if (staffFilter.value !== '') {
        out.push({ key: 'type', label: staffFilter.value === '1' ? 'Business staff' : 'External', clear: () => { staffFilter.value = ''; loadRiders() } })
    }
    if (branchFilter.value) {
        out.push({ key: 'br', label: activeBranchLabel.value, clear: () => { branchFilter.value = ''; loadRiders() } })
    }
    if (searchQuery.value.trim()) {
        out.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = ''; loadRiders() } })
    }
    return out
})

const sortedRiders = computed(() => {
    const dir = sortOrder.value === 'asc' ? 1 : -1
    return riders.value.slice().sort((a, b) => {
        if (sortBy.value === 'deliveries') {
            return ((a.deliveries_count ?? 0) - (b.deliveries_count ?? 0)) * dir || a.full_name.localeCompare(b.full_name)
        }
        if (sortBy.value === 'fees') {
            return ((a.total_delivery_fees ?? 0) - (b.total_delivery_fees ?? 0)) * dir || a.full_name.localeCompare(b.full_name)
        }
        return a.full_name.localeCompare(b.full_name) * dir
    })
})

function toggleSort(col) {
    if (sortBy.value === col) sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    else {
        sortBy.value = col
        sortOrder.value = col === 'name' ? 'asc' : 'desc'
    }
}

async function loadRiders() {
    loading.value = true
    loadError.value = ''
    try {
        const params = { include_inactive: includeInactive.value ? 1 : 0 }
        if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
        if (providerFilter.value) params.delivery_provider_id = providerFilter.value
        if (staffFilter.value !== '') params.is_staff = staffFilter.value === '1' ? 1 : 0
        if (branchFilter.value) params.branch_id = Number(branchFilter.value)

        const { data } = await ridersApi.list(params)
        riders.value = data?.data || []
        if (data?.summary) summary.value = data.summary
    } catch (err) {
        console.error('Error loading riders:', err)
        loadError.value = err.response?.data?.message || 'Could not load riders.'
    } finally {
        loading.value = false
    }
}

async function loadMeta() {
    try {
        const [provRes, branchRes] = await Promise.all([
            ridersApi.providers().catch(() => null),
            BranchesAPI.list({ include_inactive: 1 }).catch(() => null),
        ])
        if (provRes?.data) {
            providers.value = provRes.data.data || []
            staffList.value = provRes.data.staff || []
        }
        if (branchRes?.data?.data) {
            branches.value = branchRes.data.data
        }
    } catch (err) {
        console.error('Error loading rider metadata:', err)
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
    if (kind === 'provider') providerFilter.value = val
    else if (kind === 'type') staffFilter.value = val
    else if (kind === 'branch') branchFilter.value = val
    closeDropdown(event)
    loadRiders()
}

function clearFilters() {
    searchQuery.value = ''
    providerFilter.value = ''
    staffFilter.value = ''
    branchFilter.value = ''
    loadRiders()
}

function openAddModal() {
    editingRider.value = null
    showRiderModal.value = true
}

function openEditModal(r) {
    editingRider.value = r
    showRiderModal.value = true
}

function openDrawer(r, tab = 'vehicles') {
    drawer.value?.open(r, { tab })
}

function menuSectionsFor(r) {
    return [
        {
            id: 'actions',
            items: [
                { key: 'vehicles', label: 'Vehicles & plates', icon: 'ri:motorbike-line' },
                { key: 'deliveries', label: 'Delivery history', icon: 'ri:route-line' },
                { key: 'edit', label: 'Edit details', icon: 'ri:edit-line' },
                { key: 'toggle', label: r.is_active ? 'Deactivate rider' : 'Reactivate rider', icon: r.is_active ? 'ri:user-unfollow-line' : 'ri:user-follow-line', danger: !!r.is_active },
            ],
        },
    ]
}

async function onRowAction(r, key) {
    if (key === 'vehicles' || key === 'deliveries') {
        openDrawer(r, key)
        return
    }
    if (key === 'edit') {
        openEditModal(r)
        return
    }
    if (key === 'toggle') {
        const nextActive = !r.is_active
        try {
            const { data } = await ridersApi.update(r.id, { is_active: nextActive })
            if (data?.data) {
                drawer.value?.syncFromExternalUpdate(data.data)
                await loadRiders()
                showToast('success', nextActive ? 'Rider reactivated' : 'Rider deactivated', `${r.full_name} is now ${nextActive ? 'active' : 'inactive'}.`)
            }
        } catch (err) {
            showToast('error', 'Update failed', err.response?.data?.message || 'Could not update rider status.')
        }
    }
}

function onProviderCreated(prov) {
    if (prov && !providers.value.some((p) => p.id === prov.id)) {
        providers.value.push(prov)
    }
}

function onRiderSaved(mode, savedRider) {
    showRiderModal.value = false
    editingRider.value = null
    if (savedRider) drawer.value?.syncFromExternalUpdate(savedRider)
    loadRiders()
    showToast(
        'success',
        mode === 'updated' ? 'Rider updated' : 'Rider added',
        `${savedRider?.full_name || 'Rider'} was ${mode === 'updated' ? 'updated' : 'registered'}.`,
    )
}

function onDrawerUpdated() {
    loadRiders()
}

let searchTimer = null
function onSearchInput() {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(loadRiders, 350)
}

function applyRouteQueries() {
    if (route.query.add === '1') {
        openAddModal()
        router.replace({ path: '/riders', query: {} })
        return
    }
    if (route.query.open) {
        const target = riders.value.find((r) => String(r.id) === String(route.query.open))
        if (target) openDrawer(target, 'vehicles')
        else openDrawer({ id: String(route.query.open), full_name: 'Rider profile' }, 'vehicles')
    }
}

watch(() => [route.query.open, route.query.add], applyRouteQueries)

onMounted(async () => {
    await Promise.all([loadMeta(), loadRiders()])
    applyRouteQueries()
})
</script>
