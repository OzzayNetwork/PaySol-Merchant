<template>
    <div class="card flat-card">
        <!-- Role-based guard fallback -->
        <div v-if="!canManage" class="card-body text-center p-5">
            <Icon icon="ri:lock-2-line" class="fs-1 text-muted mb-2" />
            <h5 class="fw-bold text-dark">Owners &amp; managers only</h5>
            <p class="text-muted mb-0">You don't have permission to view or change agreed team commission rates.</p>
        </div>

        <template v-else>
            <!-- Top toolbar -->
            <div class="card-body border-bottom">
                <div class="d-flex flex-wrap gap-2 align-items-stretch staff-dash-toolbar">
                    <template v-if="viewMode !== 'history'">
                        <button
                            type="button"
                            title="Refresh agreed commissions"
                            class="btn waves-effect btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0 align-self-center"
                            @click="refreshCurrent"
                        >
                            <span class="avatar-title bg-transparent text-reset">
                                <Icon icon="boxicons:refresh-ccw" class="fs-4" />
                            </span>
                        </button>

                        <!-- Search -->
                        <div class="flex-grow-1" style="min-width: 180px;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form class="input-group bg-light rounded pb-0 flex-nowrap" @submit.prevent="loadRates">
                                        <div class="flex-grow-1">
                                            <input
                                                v-model="searchQuery"
                                                style="border-radius: 0px; padding-right: 35px;"
                                                type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search person, Barber, or service..."
                                                spellcheck="false"
                                                aria-label="Search agreed commissions"
                                                @input="onSearch"
                                            >
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i
                                                v-if="searchQuery !== ''"
                                                title="Clear search"
                                                style="right: 15px; left: unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="searchQuery = ''; loadRates()"
                                            ></i>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <!-- Mobile combined filter trigger -->
                        <div class="position-relative d-flex d-lg-none align-self-center">
                            <button
                                type="button"
                                title="Filter agreed commissions"
                                class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                                data-bs-toggle="dropdown"
                                data-bs-auto-close="outside"
                                aria-expanded="false"
                            >
                                <span class="avatar-title bg-transparent text-reset"><i class="mdi mdi-filter-variant fs-4"></i></span>
                                <span v-if="serviceFilter || roleFilter || (viewMode === 'list' && sourceFilter)" class="filter-dot"></span>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 255px; max-height: 70vh; overflow-y: auto;">
                                <h6 class="dropdown-header">Service</h6>
                                <a href="javascript:void(0);" class="dropdown-item" :class="{ active: !serviceFilter }" @click="pickService('')">All services</a>
                                <a
                                    v-for="s in servicesCatalog"
                                    :key="`mc-s-${s.id}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: serviceFilter === s.id }"
                                    @click="pickService(s.id)"
                                >{{ s.name }}</a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Role</h6>
                                <a href="javascript:void(0);" class="dropdown-item" :class="{ active: !roleFilter }" @click="pickRole('')">All roles</a>
                                <template v-if="jobTitles.length">
                                    <h6 class="dropdown-header">Job roles (e.g. Barber)</h6>
                                    <a
                                        v-for="jt in jobTitles"
                                        :key="`mc-jt-${jt.value}`"
                                        href="javascript:void(0);"
                                        class="dropdown-item"
                                        :class="{ active: roleFilter === `title:${jt.value}` }"
                                        @click="pickRole(`title:${jt.value}`)"
                                    >{{ jt.label }} ({{ jt.count }})</a>
                                </template>
                                <h6 class="dropdown-header">Access role</h6>
                                <a
                                    v-for="sr in systemRoleOptions"
                                    :key="`mc-sr-${sr.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: roleFilter === sr.key }"
                                    @click="pickRole(sr.key)"
                                >{{ sr.label }}</a>
                            </div>
                        </div>

                        <!-- Desktop: Service filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="serviceFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:scissors-2-line" class="fs-4" />
                                <span>{{ activeServiceLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 245px; max-height: 340px; overflow-y: auto;">
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: !serviceFilter }"
                                    @click="pickService('', $event)"
                                >All services</a>
                                <a
                                    v-for="s in servicesCatalog"
                                    :key="`dc-s-${s.id}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: serviceFilter === s.id }"
                                    @click="pickService(s.id, $event)"
                                >
                                    <span class="text-truncate">{{ s.name }}</span>
                                    <span class="ms-auto small opacity-75">
                                        {{ s.default_rule ? formatRuleShort(s.default_rule) : '—' }}
                                    </span>
                                </a>
                            </div>
                        </div>

                        <!-- Desktop: Role filter (Job role e.g. Barber + System role) -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="roleFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:briefcase-4-line" class="fs-4" />
                                <span>{{ activeRoleLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 230px; max-height: 340px; overflow-y: auto;">
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: !roleFilter }"
                                    @click="pickRole('', $event)"
                                >All roles</a>
                                <template v-if="jobTitles.length">
                                    <div class="dropdown-divider"></div>
                                    <h6 class="dropdown-header px-2">Job roles</h6>
                                    <a
                                        v-for="jt in jobTitles"
                                        :key="`dc-jt-${jt.value}`"
                                        href="javascript:void(0);"
                                        class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                        :class="{ active: roleFilter === `title:${jt.value}` }"
                                        @click="pickRole(`title:${jt.value}`, $event)"
                                    >
                                        <span>{{ jt.label }}</span>
                                        <span class="ms-auto small opacity-75">{{ jt.count }}</span>
                                    </a>
                                </template>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header px-2">System access roles</h6>
                                <a
                                    v-for="sr in systemRoleOptions"
                                    :key="`dc-sr-${sr.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: roleFilter === sr.key }"
                                    @click="pickRole(sr.key, $event)"
                                >{{ sr.label }}</a>
                            </div>
                        </div>

                        <!-- Desktop: Source filter -->
                        <div v-if="viewMode === 'list'" class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="sourceFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:equalizer-line" class="fs-4" />
                                <span>{{ sourceFilter === 'override' ? 'Custom rate' : sourceFilter === 'default' ? 'Service default' : 'Rate type' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 195px;">
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: !sourceFilter }" @click="pickSource('', $event)">All rates</a>
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: sourceFilter === 'override' }" @click="pickSource('override', $event)">Custom rate only</a>
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: sourceFilter === 'default' }" @click="pickSource('default', $event)">Service default only</a>
                            </div>
                        </div>
                    </template>

                    <div v-else class="d-flex flex-column justify-content-center me-auto min-w-0">
                        <div class="fw-semibold text-dark font-size-14">Team rate changes</div>
                        <small class="text-muted">Audit trail across every service and staff member</small>
                    </div>

                    <!-- View mode switch: Rates | Matrix | Change log -->
                    <div class="ps-segmented ms-lg-auto" role="group" aria-label="Commission view mode">
                        <button
                            type="button"
                            class="ps-segmented-btn"
                            :class="{ 'is-active': viewMode === 'list' }"
                            :aria-pressed="viewMode === 'list'"
                            @click="viewMode = 'list'"
                        >
                            <Icon icon="ri:list-check-2" />
                            <span>Rates</span>
                        </button>
                        <button
                            type="button"
                            class="ps-segmented-btn"
                            :class="{ 'is-active': viewMode === 'matrix' }"
                            :aria-pressed="viewMode === 'matrix'"
                            @click="setMatrixMode"
                        >
                            <Icon icon="ri:table-line" />
                            <span>Matrix</span>
                        </button>
                        <button
                            type="button"
                            class="ps-segmented-btn"
                            :class="{ 'is-active': viewMode === 'history' }"
                            :aria-pressed="viewMode === 'history'"
                            @click="viewMode = 'history'"
                        >
                            <Icon icon="ri:history-line" />
                            <span>Change log</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Showing bar + include defaults toggle (matching Staff totals row convention) -->
            <div v-if="viewMode !== 'history'" class="card-body py-2 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-13">
                <div class="d-flex flex-wrap align-items-center gap-2">
                    <div v-if="loading && !rows.length">
                        <SkeletonLoader type="text" :lines="1" height="10px" width="160px" />
                    </div>
                    <span v-else class="text-muted">
                        Showing <span class="fw-bold text-black">{{ rows.length }}</span> agreed {{ rows.length === 1 ? 'rate' : 'rates' }}
                        <template v-if="meta.override_count || meta.default_count">
                            · <span class="fw-medium text-dark">{{ meta.override_count }} custom</span>
                            · {{ meta.default_count }} service default
                        </template>
                    </span>

                    <template v-if="chips.length">
                        <span class="text-muted">· Filters:</span>
                        <span
                            v-for="c in chips"
                            :key="c.key"
                            class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                            :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
                        >
                            <span>{{ c.label }}</span>
                            <a href="javascript:void(0);" class="d-inline-flex align-items-center" :style="{ color: PRODUCT_TAG_TONES.blue.color }" @click="c.clear()">
                                <i class="mdi mdi-close"></i>
                            </a>
                        </span>
                        <a v-if="chips.length > 1" href="javascript:void(0);" class="font-size-12" @click="clearFilters">Clear all</a>
                    </template>
                </div>

                <div class="form-check mb-0 d-flex align-items-center gap-2">
                    <input
                        id="showDefaultRatesToggle"
                        v-model="includeUnassigned"
                        class="form-check-input mt-0 cursor-pointer"
                        type="checkbox"
                        @change="loadRates"
                    >
                    <label class="form-check-label font-size-13 text-dark fw-medium mb-0 cursor-pointer" for="showDefaultRatesToggle">
                        Include unassigned staff (service default)
                    </label>
                </div>
            </div>

            <!-- ============ HISTORY LOG MODE ============ -->
            <div v-if="viewMode === 'history'" class="card-body">
                <CommissionHistoryFeed ref="historyFeedRef" :product-id="serviceFilter" />
            </div>

            <!-- ============ GRID MATRIX MODE ============ -->
            <div v-else-if="viewMode === 'matrix'" class="card-body p-0" style="min-height: 45vh;">
                <div v-if="loading && !rows.length" class="p-4">
                    <SkeletonLoader type="text" :lines="5" height="14px" />
                </div>
                <div v-else-if="!matrixWorkers.length || !matrixServices.length" class="text-center p-5 text-muted">
                    <Icon icon="ri:table-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                    <div class="fw-semibold text-dark mb-1">Nothing to display in the matrix</div>
                    <p class="small mb-0">Add service providers and commission-paying services, or clear active filters.</p>
                </div>
                <div v-else class="table-responsive">
                    <table class="table table-bordered table-hover align-middle mb-0">
                        <thead class="table-light text-nowrap">
                            <tr>
                                <th class="sticky-col bg-light">Staff member</th>
                                <th v-for="svc in matrixServices" :key="`mh-${svc.id}`" class="text-center" style="min-width: 145px;">
                                    <div class="fw-semibold text-dark text-truncate" style="max-width: 170px;" :title="svc.name">{{ svc.name }}</div>
                                    <small class="text-muted fw-normal">
                                        {{ svc.selling_price != null ? formatKES(svc.selling_price, { decimals: 0 }) : '' }}
                                        <template v-if="svc.default_rule"> · Def: {{ formatRuleShort(svc.default_rule) }}</template>
                                    </small>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="w in matrixWorkers" :key="`mr-${w.worker_id}`">
                                <td class="sticky-col bg-white text-nowrap">
                                    <button
                                        type="button"
                                        class="btn btn-link p-0 fw-semibold text-dark text-decoration-none text-start"
                                        @click="onRowMenu(w, 'earnings')"
                                    >
                                        {{ w.worker_name }}
                                    </button>
                                    <small class="d-block text-muted">{{ w.job_title || w.role_label || 'Service staff' }}</small>
                                </td>
                                <td
                                    v-for="svc in matrixServices"
                                    :key="`mc-${w.worker_id}-${svc.id}`"
                                    class="text-center cursor-pointer matrix-cell"
                                    @click="openCellEditor(w, svc)"
                                >
                                    <template v-if="cellFor(w.worker_id, svc.id)">
                                        <span
                                            class="badge font-size-11 fw-semibold px-2 py-1 rounded-1"
                                            :style="productTagStyle(cellFor(w.worker_id, svc.id).source === 'override' ? PRODUCT_TAG_TONES.blue : PRODUCT_TAG_TONES.slate)"
                                        >
                                            {{ formatRuleShort(cellFor(w.worker_id, svc.id)) }}
                                        </span>
                                        <small v-if="cellFor(w.worker_id, svc.id).source === 'override'" class="d-block text-primary font-size-10 mt-1">
                                            Custom
                                        </small>
                                    </template>
                                    <span v-else class="text-muted font-size-12">+ Set rate</span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- ============ FLAT RATES LIST MODE ============ -->
            <div v-else class="card-body p-0" style="min-height: 45vh;">
                <div v-if="loadError" class="text-center p-5">
                    <p class="text-danger mb-2">{{ loadError }}</p>
                    <button type="button" class="btn btn-outline-soft-secondary" @click="loadRates">Try again</button>
                </div>

                <div v-else-if="!loading && !rows.length" class="text-center p-5">
                    <Icon icon="ri:scissors-2-line" class="text-black opacity-25" style="font-size: 96px;" />
                    <h4 class="fw-bold text-dark mb-2">{{ chips.length ? 'No rates match' : 'No assigned service rates yet' }}</h4>
                    <p class="text-muted mb-3">
                        {{ chips.length
                            ? 'Clear filters or tick "Include unassigned staff" to inspect service default cuts.'
                            : 'Assign services to barbers/staff or tick "Include unassigned staff" to see everyone\'s default rate.' }}
                    </p>
                    <button v-if="chips.length" type="button" class="btn btn-outline-soft-secondary me-2" @click="clearFilters">Clear filters</button>
                    <button v-if="!includeUnassigned" type="button" class="btn btn-primary" @click="includeUnassigned = true; loadRates()">
                        Show default rates
                    </button>
                </div>

                <template v-else>
                    <!-- Desktop table -->
                    <div class="table-responsive d-none d-md-block">
                        <table class="table verticle-middle table-hover mb-0">
                            <thead class="table-light text-nowrap">
                                <tr>
                                    <th>Staff member</th>
                                    <th>Service</th>
                                    <th>Agreed commission</th>
                                    <th>Rule source</th>
                                    <th>Last changed</th>
                                    <th class="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody v-if="loading && !rows.length">
                                <tr v-for="n in 5" :key="`rsk-${n}`">
                                    <td v-for="c in 6" :key="c"><SkeletonLoader type="text" :lines="1" height="12px" width="85px" /></td>
                                </tr>
                            </tbody>
                            <tbody v-else>
                                <tr v-for="r in rows" :key="r.key">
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
                                                <button
                                                    type="button"
                                                    class="btn btn-link p-0 fw-bold text-dark text-decoration-none text-truncate d-block text-start"
                                                    style="max-width: 190px;"
                                                    @click="onRowMenu(r, 'earnings')"
                                                >
                                                    {{ r.worker_name }}
                                                </button>
                                                <small class="text-muted text-truncate d-block">
                                                    {{ r.job_title || r.role_label }}
                                                    <template v-if="r.branch_name"> · {{ r.branch_name }}</template>
                                                </small>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="fw-semibold text-dark">{{ r.product_name }}</div>
                                        <small class="text-muted">
                                            Price: {{ r.selling_price != null ? formatKES(r.selling_price, { decimals: 0 }) : '—' }}
                                        </small>
                                    </td>
                                    <td class="text-nowrap">
                                        <div class="fw-bold text-dark">{{ formatRuleLabel(r) }}</div>
                                        <small v-if="estimatedKes(r) !== null" class="text-muted">
                                            ~{{ formatKES(estimatedKes(r)) }} / job
                                        </small>
                                    </td>
                                    <td>
                                        <span
                                            class="badge font-size-11 fw-semibold px-2 py-1 rounded-1"
                                            :style="productTagStyle(r.source === 'override' ? PRODUCT_TAG_TONES.blue : r.source === 'default' ? PRODUCT_TAG_TONES.slate : PRODUCT_TAG_TONES.amber)"
                                        >
                                            {{ r.source === 'override' ? 'Custom rate' : r.source === 'default' ? 'Service default' : 'Unconfigured' }}
                                        </span>
                                    </td>
                                    <td class="text-nowrap text-muted font-size-12">
                                        {{ r.updated_at ? smartDate(r.updated_at) : '—' }}
                                    </td>
                                    <td class="text-end text-nowrap" @click.stop>
                                        <div class="d-inline-flex align-items-center gap-1">
                                            <button type="button" class="btn btn-sm btn-outline-soft-secondary" @click="openRowEditor(r)">
                                                Change rate
                                            </button>
                                            <RowActionsMenu
                                                :sections="rowMenuSections(r)"
                                                :label="`More actions for ${r.worker_name}`"
                                                @select="(k) => onRowMenu(r, k)"
                                            />
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Mobile cards -->
                    <div class="d-md-none">
                        <template v-if="loading && !rows.length">
                            <div v-for="n in 4" :key="`rmk-${n}`" class="p-3 border-bottom"><SkeletonLoader type="text" :lines="2" height="12px" /></div>
                        </template>
                        <div v-for="r in rows" :key="`rm-${r.key}`" class="staff-card">
                            <div class="flex-grow-1 min-w-0">
                                <div class="d-flex align-items-center justify-content-between gap-2">
                                    <span class="fw-bold text-dark text-truncate">{{ r.worker_name }}</span>
                                    <span
                                        class="badge font-size-10 fw-semibold px-2 py-0 rounded-1 flex-shrink-0"
                                        :style="productTagStyle(r.source === 'override' ? PRODUCT_TAG_TONES.blue : PRODUCT_TAG_TONES.slate)"
                                    >{{ formatRuleShort(r) }}</span>
                                </div>
                                <div class="font-size-12 text-dark fw-medium text-truncate">
                                    {{ r.product_name }} · {{ formatRuleLabel(r) }}
                                </div>
                                <small class="text-muted d-block">
                                    {{ r.job_title || r.role_label }} · {{ r.source === 'override' ? 'Custom rate' : 'Service default' }}
                                </small>
                            </div>
                            <button type="button" class="btn btn-sm btn-outline-soft-secondary flex-shrink-0" @click="openRowEditor(r)">Edit</button>
                        </div>
                    </div>
                </template>
            </div>
        </template>

        <Teleport to="body">
            <CommissionRateEditorModal
                ref="editorModal"
                :services-catalog="servicesCatalog"
                @saved="onRateSaved"
            />
        </Teleport>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// AgreedCommissionsTab — business-wide agreed service commissions view
// on /staff (owner & manager only). Supports service/role filters, flat list
// + matrix grid, reusable rate editor modal, and audit change log.
// ---------------------------------------------------------------
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import CommissionsAPI from '@/api/commissions'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import RowActionsMenu from '@/components/Data-tools/RowActionsMenu.vue'
import CommissionRateEditorModal from './CommissionRateEditorModal.vue'
import CommissionHistoryFeed from './CommissionHistoryFeed.vue'
import { useAuthStore } from '@/stores/auth'
import { formatKES } from '@/utils/currency'
import { smartDate } from '@/utils/dates'
import { initialsOf, ROLE_META } from '../helpers/staffMeta'
import { formatRuleLabel, formatRuleShort, estimateRulePayout } from '../helpers/commissionMeta'
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta'

const emit = defineEmits(['open-drawer', 'toast'])

const router = useRouter()
const authStore = useAuthStore()
const canManage = computed(() => authStore.hasRole(['owner', 'manager']))

const viewMode = ref('list') // 'list' | 'matrix' | 'history'
const searchQuery = ref('')
const serviceFilter = ref('')
const roleFilter = ref('')
const sourceFilter = ref('')
const includeUnassigned = ref(false)

const rows = ref([])
const meta = ref({ total: 0, override_count: 0, default_count: 0, services: [], job_titles: [] })
const loading = ref(false)
const loadError = ref('')

const editorModal = ref(null)
const historyFeedRef = ref(null)

const servicesCatalog = computed(() => meta.value.services || [])
const jobTitles = computed(() => meta.value.job_titles || [])

const systemRoleOptions = [
    ...['owner', 'manager', 'cashier', 'waiter'].map((k) => ({ key: `sys:${k}`, label: ROLE_META[k].label })),
    { key: 'sys:no_login', label: 'No login (Provider)' },
]

const activeServiceLabel = computed(() => {
    if (!serviceFilter.value) return 'Service'
    return servicesCatalog.value.find((s) => s.id === serviceFilter.value)?.name || 'Service'
})

const activeRoleLabel = computed(() => {
    if (!roleFilter.value) return 'Role'
    if (roleFilter.value.startsWith('title:')) return roleFilter.value.slice(6)
    return systemRoleOptions.find((r) => r.key === roleFilter.value)?.label || 'Role'
})

const chips = computed(() => {
    const out = []
    if (serviceFilter.value) {
        out.push({ key: 'svc', label: `Service: ${activeServiceLabel.value}`, clear: () => { serviceFilter.value = ''; loadRates() } })
    }
    if (roleFilter.value) {
        out.push({ key: 'role', label: `Role: ${activeRoleLabel.value}`, clear: () => { roleFilter.value = ''; loadRates() } })
    }
    if (sourceFilter.value && viewMode.value === 'list') {
        out.push({
            key: 'src',
            label: sourceFilter.value === 'override' ? 'Custom rate' : 'Service default',
            clear: () => { sourceFilter.value = ''; loadRates() },
        })
    }
    if (searchQuery.value.trim()) {
        out.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = ''; loadRates() } })
    }
    return out
})

// Matrix projections
const matrixServices = computed(() => {
    if (serviceFilter.value) return servicesCatalog.value.filter((s) => s.id === serviceFilter.value)
    return servicesCatalog.value
})

const matrixWorkers = computed(() => {
    const map = new Map()
    for (const r of rows.value) {
        if (!map.has(r.worker_id)) {
            map.set(r.worker_id, {
                worker_id: r.worker_id,
                worker_encrypted_id: r.worker_encrypted_id,
                user_id: r.user_id,
                membership_id: r.membership_id,
                membership_encrypted_id: r.membership_encrypted_id,
                worker_name: r.worker_name,
                worker_phone: r.worker_phone,
                profile_photo_url: r.profile_photo_url,
                branch_name: r.branch_name,
                job_title: r.job_title,
                role_label: r.role_label,
            })
        }
    }
    return Array.from(map.values()).sort((a, b) => String(a.worker_name || '').localeCompare(String(b.worker_name || '')))
})

const cellMap = computed(() => {
    const m = new Map()
    for (const r of rows.value) m.set(`${r.worker_id}:${r.product_id}`, r)
    return m
})

const cellFor = (workerId, productId) => cellMap.value.get(`${workerId}:${productId}`) || null

const estimatedKes = (r) => estimateRulePayout(r, r.selling_price, r.vat_type)

function closeDropdown(event) {
    const menu = event?.currentTarget?.closest('.dropdown-menu')
    const toggle = menu?.previousElementSibling
    if (toggle) window.bootstrap?.Dropdown?.getInstance(toggle)?.hide()
    menu?.classList.remove('show')
    toggle?.classList.remove('show')
}

function pickService(id, event) {
    serviceFilter.value = id
    if (id) includeUnassigned.value = true
    closeDropdown(event)
    loadRates()
}

function pickRole(key, event) {
    roleFilter.value = key
    closeDropdown(event)
    loadRates()
}

function pickSource(val, event) {
    sourceFilter.value = val
    closeDropdown(event)
    loadRates()
}

function clearFilters() {
    searchQuery.value = ''
    serviceFilter.value = ''
    roleFilter.value = ''
    sourceFilter.value = ''
    loadRates()
}

function setMatrixMode() {
    viewMode.value = 'matrix'
    const needsReload = !includeUnassigned.value || Boolean(sourceFilter.value)
    if (sourceFilter.value) sourceFilter.value = ''
    if (!includeUnassigned.value) includeUnassigned.value = true
    if (needsReload) loadRates()
}

async function loadRates() {
    if (!canManage.value) return
    loading.value = true
    loadError.value = ''
    try {
        const params = {}
        if (serviceFilter.value) params.product_id = serviceFilter.value
        if (sourceFilter.value && viewMode.value === 'list') params.source = sourceFilter.value
        if (includeUnassigned.value || viewMode.value === 'matrix') params.include_unassigned = 1
        if (searchQuery.value.trim()) params.q = searchQuery.value.trim()
        if (roleFilter.value.startsWith('title:')) params.job_title = roleFilter.value.slice(6)
        else if (roleFilter.value.startsWith('sys:')) params.role = roleFilter.value.slice(4)

        const { data } = await CommissionsAPI.serviceCommissions(params)
        rows.value = data.data || []
        meta.value = data.meta || meta.value
    } catch (err) {
        console.error('Error loading agreed commissions:', err)
        loadError.value = err.response?.data?.message || 'Could not load agreed service commissions.'
    } finally {
        loading.value = false
    }
}

function refreshCurrent() {
    if (viewMode.value === 'history') historyFeedRef.value?.reload()
    else loadRates()
}

function openRowEditor(r) {
    editorModal.value?.open({
        workerId: r.worker_id,
        workerName: r.worker_name,
        jobTitle: r.job_title || r.role_label || '',
        productId: r.product_id,
        productName: r.product_name,
        sellingPrice: r.selling_price,
        vatType: r.vat_type,
        assigned: r.assigned,
        source: r.source,
        type: r.type,
        value: r.value,
        basis: r.basis,
        defaultRule: r.default_rule,
        currentRule: formatRuleLabel(r),
    })
}

function openCellEditor(w, svc) {
    const existing = cellFor(w.worker_id, svc.id)
    if (existing) {
        openRowEditor(existing)
        return
    }
    editorModal.value?.open({
        workerId: w.worker_id,
        workerName: w.worker_name,
        jobTitle: w.job_title || w.role_label || '',
        productId: svc.id,
        productName: svc.name,
        sellingPrice: svc.selling_price,
        vatType: svc.vat_type,
        assigned: false,
        source: 'default',
        type: svc.default_rule?.type || 'fixed_kes',
        value: svc.default_rule?.value ?? null,
        basis: svc.default_rule?.basis || 'incl_vat',
        defaultRule: svc.default_rule,
        currentRule: svc.default_rule ? formatRuleLabel(svc.default_rule) : 'Not set',
    })
}

function rowMenuSections(r) {
    return [
        {
            id: 'main',
            items: [
                { key: 'edit', label: 'Change rate', icon: 'ri:edit-line' },
                { key: 'profile', label: 'Commission profile', icon: 'ri:bar-chart-2-line' },
                { key: 'history', label: 'View rate history', icon: 'ri:history-line' },
                { key: 'earnings', label: 'Earned commissions', icon: 'ri:money-dollar-circle-line' },
            ],
        },
    ]
}

function onRowMenu(r, key) {
    if (key === 'edit') {
        openRowEditor(r)
        return
    }
    if (key === 'profile') {
        router.push(`/staff/commissions/${r.worker_encrypted_id || r.worker_id}`)
        return
    }
    emit('open-drawer', {
        workerId: r.worker_encrypted_id || r.worker_id,
        userId: r.user_id || null,
        membershipId: r.membership_encrypted_id || r.membership_id || null,
        name: r.worker_name,
        phone: r.worker_phone || '',
        jobTitle: r.job_title || '',
        photoUrl: r.profile_photo_url || null,
        branchName: r.branch_name || '',
    }, key === 'earnings' ? 'earnings' : 'history')
}

async function onRateSaved() {
    await loadRates()
    historyFeedRef.value?.reload()
    emit('toast', { title: 'Rate updated', message: 'Agreed commission rate updated and saved to history.' })
}

let timer = null
function onSearch() {
    clearTimeout(timer)
    timer = setTimeout(loadRates, 320)
}

onMounted(loadRates)

defineExpose({ reload: loadRates })
</script>

<style scoped>
.sticky-col {
    position: sticky;
    left: 0;
    z-index: 2;
    min-width: 170px;
}
.matrix-cell:hover {
    background-color: rgba(85, 110, 230, 0.06);
}
</style>
