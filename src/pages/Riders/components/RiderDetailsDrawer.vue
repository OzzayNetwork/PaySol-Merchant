<template>
    <div
        id="riderDetailsDrawer"
        ref="drawerEl"
        class="offcanvas offcanvas-end ps-rider-drawer border-0 shadow"
        tabindex="-1"
        aria-labelledby="riderDetailsDrawerLabel"
    >
        <!-- Header -->
        <div class="offcanvas-header bg-white border-bottom py-3 px-4 align-items-start gap-2">
            <div class="d-flex align-items-center gap-3 min-w-0">
                <div class="avatar-sm flex-shrink-0">
                    <span class="avatar-title rounded-circle bg-soft-info text-info fw-semibold font-size-13">
                        {{ initialsOf(activeRider?.full_name || '') }}
                    </span>
                </div>
                <div class="min-w-0">
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <h5
                            id="riderDetailsDrawerLabel"
                            class="offcanvas-title font-size-16 fw-bold mb-0 text-dark text-truncate"
                            style="max-width: 280px;"
                        >
                            {{ activeRider?.full_name || 'Rider profile' }}
                        </h5>
                        <span
                            v-if="activeRider?.delivery_provider?.name || activeRider?.is_staff"
                            class="badge font-size-10 fw-semibold px-2 py-1 rounded-1"
                            :style="productTagStyle(activeRider?.is_staff ? PRODUCT_TAG_TONES.blue : PRODUCT_TAG_TONES.slate)"
                        >
                            {{ activeRider?.delivery_provider?.name || 'In-house rider' }}
                        </span>
                        <span
                            v-if="activeRider"
                            class="badge font-size-10 fw-semibold px-2 py-1 rounded-1"
                            :class="activeRider.is_active ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'"
                        >
                            {{ activeRider.is_active ? 'Active' : 'Inactive' }}
                        </span>
                    </div>
                    <div class="font-size-12 text-muted mt-1 text-truncate">
                        {{ subtitleText }}
                    </div>
                </div>
            </div>
            <button
                type="button"
                class="btn-close shadow-none mt-1 flex-shrink-0"
                data-bs-dismiss="offcanvas"
                aria-label="Close"
            ></button>
        </div>

        <!-- Body -->
        <div class="offcanvas-body p-0 bg-white">
            <div v-if="loading && !detail" class="p-4">
                <div class="row g-2 mb-3">
                    <div v-for="n in 3" :key="`rdsk-${n}`" class="col-4">
                        <SkeletonLoader width="100%" height="64px" custom-radius="8px" />
                    </div>
                </div>
                <SkeletonLoader type="text" :lines="5" height="14px" />
            </div>

            <div v-else-if="loadError" class="p-4 text-center">
                <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
                <p class="text-muted mb-3">{{ loadError }}</p>
                <button type="button" class="btn btn-sm btn-white" @click="loadDetail">Retry</button>
            </div>

            <template v-else-if="activeRider">
                <!-- 3-box KPI strip -->
                <div class="p-3 p-md-4 pb-2">
                    <div class="row g-2">
                        <div class="col-4">
                            <div class="rounded-2 p-2 p-md-3 ps-drawer-stat h-100 d-flex align-items-center justify-content-between gap-2">
                                <div class="min-w-0">
                                    <small class="text-muted d-block text-truncate">Deliveries</small>
                                    <div class="fs-5 fw-bold text-dark ledger-day-num">{{ activeRider.deliveries_count ?? 0 }}</div>
                                </div>
                                <span class="avatar-xs flex-shrink-0 d-none d-sm-inline-flex">
                                    <span class="avatar-title rounded-circle tone-chip font-size-15" style="--tone: #2164f3;">
                                        <Icon icon="ri:route-line" />
                                    </span>
                                </span>
                            </div>
                        </div>
                        <div class="col-4">
                            <div class="rounded-2 p-2 p-md-3 ps-drawer-stat h-100 d-flex align-items-center justify-content-between gap-2">
                                <div class="min-w-0">
                                    <small class="text-muted d-block text-truncate">In progress</small>
                                    <div class="fs-5 fw-bold text-primary ledger-day-num">{{ activeRider.active_deliveries_count ?? 0 }}</div>
                                </div>
                                <span class="avatar-xs flex-shrink-0 d-none d-sm-inline-flex">
                                    <span class="avatar-title rounded-circle tone-chip font-size-15" style="--tone: #f59e0b;">
                                        <Icon icon="ri:time-line" />
                                    </span>
                                </span>
                            </div>
                        </div>
                        <div class="col-4">
                            <div class="rounded-2 p-2 p-md-3 ps-drawer-stat-success h-100 d-flex align-items-center justify-content-between gap-2">
                                <div class="min-w-0">
                                    <small class="text-success fw-medium d-block text-truncate">Delivery fees</small>
                                    <div class="fs-6 fs-md-5 fw-bold text-success ledger-day-num text-truncate">{{ formatKES(activeRider.total_delivery_fees || 0, { decimals: 0 }) }}</div>
                                </div>
                                <span class="avatar-xs flex-shrink-0 d-none d-sm-inline-flex">
                                    <span class="avatar-title rounded-circle tone-chip font-size-15" style="--tone: #10b981;">
                                        <Icon icon="ri:wallet-3-line" />
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div v-if="activeRider.notes" class="mt-2 px-3 py-2 rounded-2 bg-light font-size-12 text-muted">
                        <Icon icon="ri:sticky-note-line" class="me-1" />
                        <span>{{ activeRider.notes }}</span>
                    </div>
                </div>

                <!-- Tabs -->
                <div class="border-bottom px-3 px-md-4 pt-1 bg-white">
                    <nav v-tab-ink class="page-tabs" role="tablist" aria-label="Rider profile tabs">
                        <button
                            type="button"
                            class="page-tab"
                            :class="{ active: activeTab === 'vehicles' }"
                            role="tab"
                            :aria-selected="activeTab === 'vehicles'"
                            @click="activeTab = 'vehicles'"
                        >
                            <Icon :icon="activeTab === 'vehicles' ? 'ri:motorbike-fill' : 'ri:motorbike-line'" class="fs-5" />
                            <span>Vehicles &amp; plates</span>
                            <span class="badge rounded-pill bg-light text-dark font-size-11 ms-1">{{ vehicles.length }}</span>
                        </button>
                        <button
                            type="button"
                            class="page-tab"
                            :class="{ active: activeTab === 'deliveries' }"
                            role="tab"
                            :aria-selected="activeTab === 'deliveries'"
                            @click="activeTab = 'deliveries'"
                        >
                            <Icon :icon="activeTab === 'deliveries' ? 'ri:route-fill' : 'ri:route-line'" class="fs-5" />
                            <span>Delivery history</span>
                            <span class="badge rounded-pill bg-light text-dark font-size-11 ms-1">{{ deliveries.length }}</span>
                        </button>
                    </nav>
                </div>

                <!-- Tab 1: Vehicles -->
                <div v-if="activeTab === 'vehicles'" class="p-3 p-md-4 d-flex flex-column gap-3">
                    <div v-if="!vehicles.length" class="border rounded-2 p-4 text-center text-muted">
                        <Icon icon="ri:e-bike-2-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                        <div class="fw-semibold text-dark mb-1">No vehicles registered yet</div>
                        <p class="small mb-0">Add a motorbike, tuk-tuk, car, or van plate below for faster Counter POS dispatch.</p>
                    </div>

                    <div v-else class="table-responsive rounded-2 bg-white ps-services-table-wrap">
                        <table class="table table-hover align-middle mb-0 simple-log-table">
                            <thead>
                                <tr>
                                    <th>Number plate</th>
                                    <th>Type</th>
                                    <th>Priority</th>
                                    <th class="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="v in vehicles" :key="v.id">
                                    <td>
                                        <span class="ps-plate-chip font-monospace font-size-12 px-2 py-1 rounded-1 d-inline-block">
                                            {{ v.registration_number }}
                                        </span>
                                    </td>
                                    <td class="text-dark font-size-13">{{ vehicleLabel(v.vehicle_type) }}</td>
                                    <td>
                                        <span
                                            v-if="v.is_primary"
                                            class="badge font-size-11 fw-semibold px-2 py-1 rounded-1"
                                            :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
                                        >Primary</span>
                                        <span v-else class="text-muted font-size-12">Secondary</span>
                                    </td>
                                    <td class="text-end text-nowrap">
                                        <div class="d-inline-flex align-items-center gap-1">
                                            <button
                                                v-if="!v.is_primary"
                                                type="button"
                                                class="btn btn-sm btn-white ps-row-action-btn"
                                                :disabled="busyVehicleId === v.id"
                                                @click="makePrimary(v)"
                                            >Make primary</button>
                                            <button
                                                type="button"
                                                class="btn btn-sm btn-soft-danger border border-danger-subtle ps-row-icon-btn"
                                                title="Remove vehicle"
                                                :disabled="busyVehicleId === v.id"
                                                @click="deleteVehicle(v)"
                                            >
                                                <Icon icon="ri:delete-bin-line" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Inline Add Vehicle Form -->
                    <form class="p-3 border rounded-2 bg-light bg-opacity-50" @submit.prevent="submitNewVehicle">
                        <div class="fw-semibold font-size-13 text-dark mb-2">Add vehicle plate</div>
                        <div class="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-end gap-2 ps-vehicle-form">
                            <div class="flex-grow-1 min-w-0">
                                <label class="form-label font-size-11 fw-semibold text-muted mb-1">Number plate</label>
                                <input
                                    v-model="newPlate"
                                    type="text"
                                    class="form-control text-uppercase font-monospace bg-white ps-vh-ctl"
                                    placeholder="e.g. KMFQ 123A"
                                    maxlength="40"
                                    required
                                    @input="newPlate = newPlate.toUpperCase()"
                                />
                            </div>
                            <div class="ps-vh-type">
                                <label class="form-label font-size-11 fw-semibold text-muted mb-1">Type</label>
                                <select v-model="newType" class="form-select bg-white ps-vh-ctl">
                                    <option value="motorbike">Motorbike</option>
                                    <option value="car">Car</option>
                                    <option value="van">Van / Pickup</option>
                                    <option value="tuk_tuk">Tuk-Tuk</option>
                                    <option value="bicycle">Bicycle</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                class="btn btn-primary fw-semibold px-3 ps-vh-ctl flex-shrink-0"
                                :disabled="addingVehicle || !newPlate.trim()"
                            >
                                <span v-if="addingVehicle" class="spinner-border spinner-border-sm" role="status"></span>
                                <span v-else>Add</span>
                            </button>
                        </div>
                        <div v-if="vehicleError" class="text-danger font-size-12 mt-2">{{ vehicleError }}</div>
                    </form>
                </div>

                <!-- Tab 2: Delivery history -->
                <div v-else class="p-3 p-md-4">
                    <div v-if="!deliveries.length" class="border rounded-2 p-4 text-center text-muted">
                        <Icon icon="ri:route-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                        <div class="fw-semibold text-dark mb-1">No dispatches recorded yet</div>
                        <p class="small mb-0">When this rider is assigned to a Delivery sale at the Counter POS, it will appear here.</p>
                    </div>

                    <div v-else class="activity-day-box">
                        <div
                            v-for="d in deliveries"
                            :key="d.id"
                            class="ledger-day-row"
                        >
                            <span class="ledger-day-icon">
                                <Icon icon="ri:map-pin-2-line" />
                            </span>

                            <span class="min-w-0 d-flex flex-column gap-1">
                                <span class="d-flex align-items-baseline gap-2 min-w-0">
                                    <router-link
                                        v-if="d.order_number"
                                        :to="{ path: '/sell/receipts', query: { search: d.order_number } }"
                                        class="fw-semibold text-primary text-decoration-none font-monospace font-size-12 flex-shrink-0"
                                        @click="close"
                                    >{{ d.order_number }}</router-link>
                                    <span class="fw-medium text-dark text-truncate font-size-13">
                                        {{ d.customer_name || 'Walk-in customer' }}
                                    </span>
                                </span>
                                <span class="text-muted font-size-12 text-truncate">
                                    {{ d.delivery_address || 'No street address' }}
                                    <template v-if="d.vehicle_registration"> · {{ d.vehicle_registration }}</template>
                                </span>
                            </span>

                            <span class="ledger-col-share text-end text-nowrap">
                                <span class="badge font-size-11 rounded-1" :class="deliveryStatusBadge(d.status)">
                                    {{ deliveryStatusLabel(d.status) }}
                                </span>
                            </span>

                            <span class="ledger-col-sales text-end text-nowrap">
                                <span class="d-block text-dark font-size-13 ledger-day-num">
                                    {{ d.delivery_fee > 0 ? formatKES(d.delivery_fee, { decimals: 0 }) : 'Free' }}
                                </span>
                                <span class="d-block text-muted font-size-11">Fee</span>
                            </span>

                            <span class="text-end text-nowrap font-size-11 text-muted">
                                {{ d.created_at ? formatDateTime(d.created_at) : '—' }}
                            </span>
                        </div>
                    </div>
                </div>
            </template>
        </div>

        <!-- Footer -->
        <div class="offcanvas-footer bg-white border-top px-4 py-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div class="d-flex flex-wrap align-items-center gap-2">
                <button
                    v-if="activeRider"
                    type="button"
                    class="btn btn-white d-inline-flex align-items-center gap-1"
                    @click="emit('edit', activeRider)"
                >
                    <Icon icon="ri:edit-line" />
                    <span>Edit rider</span>
                </button>
                <button
                    v-if="activeRider"
                    type="button"
                    class="btn"
                    :class="activeRider.is_active ? 'btn-soft-danger border border-danger-subtle' : 'btn-soft-primary border border-primary-subtle'"
                    :disabled="togglingStatus"
                    @click="toggleStatus"
                >
                    {{ togglingStatus ? 'Saving...' : (activeRider.is_active ? 'Deactivate' : 'Reactivate') }}
                </button>
                <button
                    v-if="canVerifyIdentity && activeRider"
                    type="button"
                    class="btn d-inline-flex align-items-center gap-1"
                    :class="verifyBtnMeta.buttonClass"
                    @click="verifyModalOpen = true"
                >
                    <Icon :icon="verifyBtnMeta.icon" />
                    <span>{{ verifyBtnMeta.buttonLabel }}</span>
                </button>
            </div>
            <button type="button" class="btn btn-primary" @click="close">Done</button>
        </div>

        <PhoneIdVerifyModal
            :visible="verifyModalOpen"
            :person-name="activeRider?.full_name || ''"
            person-label="rider"
            :phone="activeRider?.phone || ''"
            :id-number="activeRider?.id_number || ''"
            :verification="activeRider?.phone_id_verification || null"
            subject-type="rider"
            :subject-id="activeRider?.id || ''"
            :can-edit="canVerifyIdentity"
            @close="verifyModalOpen = false"
            @verified="onPhoneIdVerified"
        />
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// RiderDetailsDrawer — 620px right-side offcanvas for inspecting a
// delivery rider's vehicles, managing plates, and reviewing dispatches.
// ---------------------------------------------------------------
import { ref, computed } from 'vue'
import { Icon } from '@iconify/vue'

// API
import ridersApi from '@/api/riders'
import { getPhoneIdStatusMeta } from '@/api/identity'
import { useAuthStore } from '@/stores/auth'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import PhoneIdVerifyModal from '@/components/Identity/PhoneIdVerifyModal.vue'

// Utils
import { formatKES } from '@/utils/currency'
import { formatDateTime } from '@/utils/dates'
import { initialsOf } from '@/pages/Staff/helpers/staffMeta'
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta'

const VEHICLE_LABELS = {
    motorbike: 'Motorbike',
    car: 'Car',
    van: 'Van / Pickup',
    tuk_tuk: 'Tuk-Tuk',
    bicycle: 'Bicycle',
}

const emit = defineEmits(['updated', 'edit', 'toast', 'error'])

const drawerEl = ref(null)
const summaryRider = ref(null)
const detail = ref(null)
const deliveries = ref([])
const activeTab = ref('vehicles')
const loading = ref(false)
const loadError = ref('')
const newPlate = ref('')
const newType = ref('motorbike')
const addingVehicle = ref(false)
const busyVehicleId = ref(null)
const vehicleError = ref('')
const togglingStatus = ref(false)

const activeRider = computed(() => detail.value || summaryRider.value)
const canVerifyIdentity = computed(() => useAuthStore().hasRole(['owner', 'manager']))
const verifyModalOpen = ref(false)
const verifyBtnMeta = computed(() => getPhoneIdStatusMeta(activeRider.value?.phone_id_verification))

function onPhoneIdVerified({ verification, idNumber }) {
    const patch = {
        phone_id_verification: verification,
        ...(!activeRider.value?.id_number && idNumber ? { id_number: idNumber } : {}),
    }
    if (detail.value) {
        detail.value = { ...detail.value, ...patch }
    } else if (summaryRider.value) {
        summaryRider.value = { ...summaryRider.value, ...patch }
    }
    emit('updated', detail.value || activeRider.value)
}
const vehicles = computed(() => activeRider.value?.vehicles || [])

const subtitleText = computed(() => {
    const r = activeRider.value
    if (!r) return ''
    const parts = [r.phone || 'No phone']
    if (r.branch?.name) parts.push(r.branch.name)
    if (r.is_staff && r.staff_user?.name) parts.push(`Linked login: ${r.staff_user.name}`)
    return parts.join(' · ')
})

function vehicleLabel(type) {
    return VEHICLE_LABELS[type] || 'Motorbike'
}

function deliveryStatusLabel(status) {
    const map = {
        pending: 'Pending',
        dispatched: 'Dispatched',
        delivered: 'Delivered',
        collected: 'Collected',
        cancelled: 'Cancelled',
    }
    return map[status] || status || 'Pending'
}

function deliveryStatusBadge(status) {
    if (status === 'delivered' || status === 'collected') return 'bg-success-subtle text-success'
    if (status === 'dispatched') return 'bg-primary-subtle text-primary'
    if (status === 'cancelled') return 'bg-danger-subtle text-danger'
    return 'bg-warning-subtle text-warning'
}

function instance() {
    return drawerEl.value ? window.bootstrap?.Offcanvas?.getOrCreateInstance(drawerEl.value) : null
}

async function loadDetail() {
    if (!summaryRider.value?.id) return
    loading.value = true
    loadError.value = ''
    try {
        const { data } = await ridersApi.show(summaryRider.value.id)
        detail.value = data?.data || null
        deliveries.value = Array.isArray(data?.deliveries) ? data.deliveries : []
    } catch (err) {
        console.error('Failed to load rider detail:', err)
        loadError.value = err.response?.data?.message || 'Could not load rider details.'
    } finally {
        loading.value = false
    }
}

function open(riderObj, options = {}) {
    summaryRider.value = { ...riderObj }
    detail.value = null
    deliveries.value = []
    vehicleError.value = ''
    newPlate.value = ''
    activeTab.value = options.tab === 'deliveries' ? 'deliveries' : 'vehicles'
    instance()?.show()
    loadDetail()
}

function syncFromExternalUpdate(updatedRider) {
    if (!updatedRider || activeRider.value?.id !== updatedRider.id) return
    summaryRider.value = { ...summaryRider.value, ...updatedRider }
    if (detail.value) detail.value = { ...detail.value, ...updatedRider }
}

function close() {
    instance()?.hide()
}

async function submitNewVehicle() {
    if (!activeRider.value?.id || !newPlate.value.trim() || addingVehicle.value) return
    addingVehicle.value = true
    vehicleError.value = ''
    try {
        const { data } = await ridersApi.addVehicle(activeRider.value.id, {
            registration_number: newPlate.value.trim(),
            vehicle_type: newType.value || 'motorbike',
        })
        if (data?.data) {
            detail.value = { ...activeRider.value, ...data.data }
            emit('updated', detail.value)
            emit('toast', { title: 'Vehicle added', message: data.message || 'Vehicle linked to rider.' })
        }
        newPlate.value = ''
    } catch (err) {
        vehicleError.value = err.response?.data?.message || 'Could not add vehicle.'
    } finally {
        addingVehicle.value = false
    }
}

async function makePrimary(v) {
    if (!activeRider.value?.id || busyVehicleId.value) return
    busyVehicleId.value = v.id
    try {
        const { data } = await ridersApi.setPrimaryVehicle(activeRider.value.id, v.id)
        if (data?.data) {
            detail.value = { ...activeRider.value, ...data.data }
            emit('updated', detail.value)
            emit('toast', { title: 'Primary vehicle updated', message: data.message })
        }
    } catch (err) {
        emit('error', { title: 'Update failed', message: err.response?.data?.message || 'Could not set primary vehicle.' })
    } finally {
        busyVehicleId.value = null
    }
}

async function deleteVehicle(v) {
    if (!activeRider.value?.id || busyVehicleId.value) return
    busyVehicleId.value = v.id
    try {
        const { data } = await ridersApi.removeVehicle(activeRider.value.id, v.id)
        if (data?.data) {
            detail.value = { ...activeRider.value, ...data.data }
            emit('updated', detail.value)
            emit('toast', { title: 'Vehicle removed', message: data.message })
        }
    } catch (err) {
        emit('error', { title: 'Remove failed', message: err.response?.data?.message || 'Could not remove vehicle.' })
    } finally {
        busyVehicleId.value = null
    }
}

async function toggleStatus() {
    if (!activeRider.value?.id || togglingStatus.value) return
    togglingStatus.value = true
    const nextActive = !activeRider.value.is_active
    try {
        const { data } = await ridersApi.update(activeRider.value.id, { is_active: nextActive })
        if (data?.data) {
            detail.value = { ...activeRider.value, ...data.data }
            summaryRider.value = { ...detail.value }
            emit('updated', detail.value)
            emit('toast', {
                title: nextActive ? 'Rider reactivated' : 'Rider deactivated',
                message: `${detail.value.full_name} is now ${nextActive ? 'active' : 'inactive'}.`,
            })
        }
    } catch (err) {
        emit('error', { title: 'Update failed', message: err.response?.data?.message || 'Could not update rider status.' })
    } finally {
        togglingStatus.value = false
    }
}

defineExpose({ open, close, syncFromExternalUpdate, reload: loadDetail })
</script>

<style scoped>
.ps-rider-drawer {
    width: 620px;
    max-width: 100vw;
}
.ps-services-table-wrap {
    border: 1px solid #dfe5ee;
}
.ps-plate-chip {
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    color: #0f172a;
    font-weight: 600;
}
.ps-row-action-btn,
.ps-row-icon-btn {
    height: 30px;
    min-height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding-top: 0;
    padding-bottom: 0;
}
.ps-row-icon-btn {
    width: 30px;
    padding: 0;
}
.ps-vh-ctl {
    height: 38px;
    min-height: 38px;
    padding-top: 0.25rem;
    padding-bottom: 0.25rem;
    line-height: 1.45;
}
@media (min-width: 576px) {
    .ps-vh-type {
        width: 150px;
        flex-shrink: 0;
    }
}
</style>
