<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                    <h4 class="mb-0 font-size-18">Staff Commission Profile</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item"><router-link to="/staff">Staff</router-link></li>
                            <li class="breadcrumb-item active">{{ worker?.name || 'Commission Profile' }}</li>
                        </ol>
                    </div>
                </div>

                <div class="d-flex flex-wrap align-items-center gap-2">
                    <router-link to="/staff?tab=commissions" class="btn btn-white border d-inline-flex align-items-center gap-1">
                        <Icon icon="ri:arrow-left-line" />
                        <span>All agreed rates</span>
                    </router-link>
                    <router-link
                        v-if="linkedMembershipId"
                        :to="`/staff/${linkedMembershipId}`"
                        class="btn btn-white border d-inline-flex align-items-center gap-1"
                    >
                        <Icon icon="ri:shield-user-line" />
                        <span>Full staff account</span>
                    </router-link>
                </div>
            </div>
        </div>
    </div>

    <div v-if="loadError" class="card flat-card">
        <div class="card-body text-center p-5">
            <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
            <h5 class="fw-bold text-dark">Could not load commission profile</h5>
            <p class="text-muted mb-3">{{ loadError }}</p>
            <button type="button" class="btn btn-white border" @click="reloadWorker">Retry</button>
        </div>
    </div>

    <div v-else class="row g-3 g-lg-4">
        <!-- LEFT: Compact header + Google Account-style nav -->
        <div class="col-sm-12 col-lg-4 col-xl-3">
            <StaffLeftNavCard
                :name="worker?.name || ''"
                :subtitle="leftSubtitle"
                :photo-url="worker?.profile_photo_url || null"
                tint-class="bg-secondary bg-soft text-dark"
                :status-label="worker ? (worker.is_active === false ? 'Inactive provider' : 'Active provider') : ''"
                :status-badge-class="worker?.is_active === false ? 'bg-light text-muted' : 'bg-success-subtle text-success'"
                :loading="loadingWorker && !worker"
                :can-upload-photo="canManageRates && !!worker"
                :uploading-photo="uploadingPhoto"
                upload-input-id="workerProfilePhotoUpload"
                :nav-items="leftNavItems"
                :active-key="activeSection"
                @select="onSelectSection"
                @photo-selected="onPhotoSelected"
            />
        </div>

        <!-- RIGHT: Main Section Content -->
        <div class="col-sm-12 col-lg-8 col-xl-9">
            <div class="staff-side-sticky">
            <!-- 1. OVERVIEW / HOME (Adaptive Car Dashboard) -->
            <div v-if="activeSection === 'overview'">
                <StaffHomeDashboard
                    mode="worker"
                    :target-id="workerId"
                    :can-manage="canManageRates"
                    @navigate="onSelectSection"
                />
            </div>

            <!-- 2. PERSONAL INFO & DOCUMENTS -->
            <div v-else-if="activeSection === 'personal'">
                <StaffPersonalInfoSection
                    mode="worker"
                    :record="worker"
                    :loading="loadingWorker && !worker"
                    :can-edit="canManageRates"
                    :can-manage-documents="canManageRates"
                    :can-upload-photo="canManageRates && !!worker"
                    :uploading-photo="uploadingPhoto"
                    upload-input-id="workerProfilePhotoUpload"
                    tint-class="bg-secondary bg-soft text-dark"
                    @updated="onWorkerUpdated"
                    @changed="reloadWorker"
                    @toast="({ title, message }) => showToast('success', title, message)"
                    @error="({ title, message }) => showToast('error', title, message)"
                />
            </div>

            <!-- 3. SERVICES & COMMISSIONS (Default section on /staff/commissions/:workerId) -->
            <StaffCommissionSection
                v-else-if="activeSection === 'commissions'"
                :worker-id="workerId"
                :show-hero="false"
                @loaded="onCommissionLoaded"
                @toast="({ title, message }) => showToast('success', title, message)"
                @error="({ title, message }) => showToast('error', title, message)"
            />

            <!-- 3b. COMPLETED JOBS LEDGER -->
            <StaffCommissionLedger
                v-else-if="activeSection === 'commission-ledger'"
                :worker-id="workerId"
                :worker-name="worker?.name || ''"
            />

            <!-- 3c. COMMISSION CHANGE HISTORY -->
            <div v-else-if="activeSection === 'commission-history'" class="card flat-card mb-0">
                <CommissionHistoryFeed
                    :worker-id="workerId"
                    variant="table"
                />
            </div>

            <!-- 4. LOGS & ACTIVITY (for providers without a POS login yet) -->
            <div v-else-if="activeSection === 'activity' && worker" class="d-flex flex-column gap-3">
                <div class="card flat-card mb-0">
                    <div class="card-body p-3 p-md-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
                        <div>
                            <h5 class="fw-semibold text-black mb-1">Logs &amp; activity</h5>
                            <p class="text-muted font-size-13 mb-0">
                                {{ worker.name }} is a service provider without a POS login yet, so sign-in and register logs aren't tracked. Commission rate changes are logged below.
                            </p>
                        </div>
                        <router-link
                            v-if="canManageRates"
                            :to="{ path: '/staff/add', query: { name: worker.name, phone: worker.phone, job_title: worker.job_title } }"
                            class="btn btn-sm btn-primary text-nowrap"
                        >
                            <Icon icon="ri:user-add-line" class="me-1" /> Grant POS login
                        </router-link>
                    </div>
                </div>

                <div class="card flat-card mb-0">
                    <CommissionHistoryFeed
                        :worker-id="workerId"
                        variant="table"
                    />
                </div>
            </div>

            <!-- 5. SHIFTS / SALES (for providers without a POS login yet) -->
            <div v-else-if="(activeSection === 'shifts' || activeSection === 'sales') && worker" class="card flat-card mb-0">
                <div class="card-body p-4 p-md-5 text-center">
                    <div class="avatar-md mx-auto mb-3">
                        <span class="avatar-title rounded-circle bg-primary bg-soft text-primary fs-3">
                            <Icon :icon="activeSection === 'shifts' ? 'ri:time-line' : 'ri:bill-line'" />
                        </span>
                    </div>
                    <h5 class="fw-bold text-dark mb-2">
                        {{ activeSection === 'shifts' ? 'Shifts &amp; cash require a POS login' : 'POS receipts require a POS login' }}
                    </h5>
                    <p class="text-muted font-size-13 mx-auto mb-3" style="max-width: 440px;">
                        {{ worker.name }} only tracks performed services and commissions right now. Grant a POS login account so they can open shifts or ring up sales at the counter.
                    </p>
                    <router-link
                        v-if="canManageRates"
                        :to="{ path: '/staff/add', query: { name: worker.name, phone: worker.phone, job_title: worker.job_title } }"
                        class="btn btn-primary"
                    >
                        <Icon icon="ri:user-add-line" class="me-1" /> Grant POS login
                    </router-link>
                </div>
            </div>

            <!-- 5. ROLE & SECURITY (for providers without a POS login yet) -->
            <div v-else-if="activeSection === 'access' && worker" class="card flat-card mb-0">
                <div class="card-body p-3 p-md-4">
                    <div class="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
                        <div>
                            <h5 class="fw-semibold text-black mb-1">Role &amp; security</h5>
                            <p class="text-muted font-size-13 mb-0">
                                POS login access, job role, and branch scope for {{ worker.name }}.
                            </p>
                        </div>
                        <span class="badge bg-light border text-dark font-size-11 px-2 py-1">
                            Service provider only · No POS login
                        </span>
                    </div>

                    <div class="row g-3 mb-4">
                        <div class="col-sm-4">
                            <div class="border rounded-3 p-3 h-100">
                                <small class="text-muted d-block">Provider status</small>
                                <span class="fw-semibold" :class="worker.is_active === false ? 'text-muted' : 'text-success'">
                                    {{ worker.is_active === false ? 'Inactive' : 'Active' }}
                                </span>
                            </div>
                        </div>
                        <div class="col-sm-4">
                            <div class="border rounded-3 p-3 h-100">
                                <small class="text-muted d-block">Job role / Title</small>
                                <span class="fw-semibold text-dark">{{ worker.job_title || 'Service provider' }}</span>
                            </div>
                        </div>
                        <div class="col-sm-4">
                            <div class="border rounded-3 p-3 h-100">
                                <small class="text-muted d-block">Assigned branch</small>
                                <span class="fw-semibold text-dark">{{ worker.branch?.name || 'All branches' }}</span>
                            </div>
                        </div>
                    </div>

                    <div class="border rounded-3 bg-light p-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
                        <div>
                            <div class="fw-semibold text-dark font-size-14 mb-1">Enable POS login &amp; Counter PIN</div>
                            <p class="text-muted font-size-13 mb-0">
                                Grant {{ worker.name }} a system account if they need to ring up sales, inspect receipts, or sign in at the counter.
                            </p>
                        </div>
                        <router-link
                            v-if="canManageRates"
                            :to="{ path: '/staff/add', query: { name: worker.name, phone: worker.phone, job_title: worker.job_title } }"
                            class="btn btn-primary text-nowrap"
                        >
                            <Icon icon="ri:user-add-line" class="me-1" /> Grant POS login
                        </router-link>
                    </div>
                </div>
            </div>

            <!-- Fallback skeleton while initial worker record loads for gated tabs -->
            <div v-else-if="loadingWorker && !worker" class="card flat-card mb-0" aria-busy="true">
                <div class="card-body p-3 p-md-4">
                    <SkeletonLoader width="180px" height="20px" custom-radius="6px" class="mb-2" />
                    <SkeletonLoader width="300px" height="13px" custom-radius="4px" class="mb-4" />
                    <div class="d-flex flex-column gap-3">
                        <SkeletonLoader v-for="n in 4" :key="`wrk-sk-${n}`" width="100%" height="58px" custom-radius="8px" />
                    </div>
                </div>
            </div>
            </div>
        </div>
    </div>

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
// Staff.CommissionProfile — Google Account-style profile shell for
// service providers (including login-less workers), defaulting directly
// to Services & Commissions while also exposing Home, Personal info &
// Docs, and quick links to linked login Logs / Security.
// ---------------------------------------------------------------
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'

// API
import ServiceWorkersAPI from '@/api/serviceWorkers'
import CommissionsAPI from '@/api/commissions'
import StaffAPI from '@/api/staff'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ImageToast from '@/components/ImageToast.vue'
import StaffLeftNavCard from './components/StaffLeftNavCard.vue'
import StaffPersonalInfoSection from './components/StaffPersonalInfoSection.vue'
import StaffCommissionSection from './components/StaffCommissionSection.vue'
import StaffCommissionLedger from './components/StaffCommissionLedger.vue'
import CommissionHistoryFeed from './components/CommissionHistoryFeed.vue'
import StaffHomeDashboard from './components/StaffHomeDashboard.vue'

// Utils
import { useAuthStore } from '@/stores/auth'
import { formatKES } from '@/utils/currency'
import { dataUrlToFile } from './helpers/staffMeta'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const canManageRates = computed(() => authStore.hasRole(['owner', 'manager']))
const workerId = computed(() => String(route.params.workerId || ''))

const activeSection = ref(String(route.query.tab || 'overview'))
const loadingWorker = ref(true)
const loadError = ref('')
const worker = ref(null)
const activitySummary = ref(null)
const linkedMembershipId = ref(null)
const uploadingPhoto = ref(false)

const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')

function showToast(status, title, message) {
    toastStatus.value = status
    toastTitle.value = title
    toastMessage.value = message
}

const leftSubtitle = computed(() => {
    const w = worker.value
    if (!w) return ''
    return [w.job_title || 'Service provider', w.branch?.name].filter(Boolean).join(' · ')
})

const leftNavItems = computed(() => [
    { key: 'overview', label: 'Home', iconOutline: 'ri:home-4-line', iconFilled: 'ri:home-4-fill' },
    {
        key: 'personal',
        label: 'Personal info & docs',
        iconOutline: 'ri:id-card-line',
        iconFilled: 'ri:id-card-fill',
        badge: worker.value?.documents?.length || null,
    },
    {
        key: 'commissions',
        label: 'Services & commissions',
        iconOutline: 'ri:scissors-2-line',
        iconFilled: 'ri:scissors-2-fill',
    },
    {
        key: 'commission-ledger',
        label: 'Completed jobs ledger',
        iconOutline: 'ri:task-line',
        iconFilled: 'ri:task-fill',
    },
    ...(canManageRates.value
        ? [{
            key: 'commission-history',
            label: 'Commission history',
            iconOutline: 'ri:money-dollar-circle-line',
            iconFilled: 'ri:money-dollar-circle-fill',
        }]
        : []),
    {
        key: linkedMembershipId.value ? 'ext-shifts' : 'shifts',
        label: 'Shifts & cash',
        iconOutline: 'ri:time-line',
        iconFilled: 'ri:time-fill',
    },
    {
        key: linkedMembershipId.value ? 'ext-sales' : 'sales',
        label: 'Sales & receipts',
        iconOutline: 'ri:bill-line',
        iconFilled: 'ri:bill-fill',
    },
    {
        key: linkedMembershipId.value ? 'ext-activity' : 'activity',
        label: 'Logs & activity',
        iconOutline: 'ri:history-line',
        iconFilled: 'ri:history-fill',
    },
    {
        key: linkedMembershipId.value ? 'ext-access' : 'access',
        label: 'Role & security',
        iconOutline: 'ri:shield-keyhole-line',
        iconFilled: 'ri:shield-keyhole-fill',
    },
])

function onSelectSection(key) {
    if ((key === 'ext-shifts' || key === 'shifts') && linkedMembershipId.value) {
        router.push({ path: `/staff/${linkedMembershipId.value}`, query: { tab: 'shifts' } })
        return
    }
    if ((key === 'ext-sales' || key === 'sales') && linkedMembershipId.value) {
        router.push({ path: `/staff/${linkedMembershipId.value}`, query: { tab: 'sales' } })
        return
    }
    if ((key === 'ext-activity' || key === 'activity') && linkedMembershipId.value) {
        router.push({ path: `/staff/${linkedMembershipId.value}`, query: { tab: 'activity' } })
        return
    }
    if ((key === 'ext-access' || key === 'access') && linkedMembershipId.value) {
        router.push({ path: `/staff/${linkedMembershipId.value}`, query: { tab: 'access' } })
        return
    }
    activeSection.value = key
    router.replace({ query: { ...route.query, tab: key === 'overview' ? undefined : key } })
}

function onWorkerUpdated(updated) {
    if (!updated) return
    worker.value = updated
}

async function onPhotoSelected(dataUrl) {
    if (!dataUrl || !workerId.value) return
    const file = dataUrlToFile(dataUrl, `worker-${workerId.value}-${Date.now()}`)
    if (file.size > 2 * 1024 * 1024) {
        showToast('error', 'Photo too large', 'Profile picture must be 2 MB or smaller.')
        return
    }
    uploadingPhoto.value = true
    try {
        const { data } = await ServiceWorkersAPI.uploadPhoto(workerId.value, file)
        if (worker.value) worker.value.profile_photo_url = data.data?.profile_photo_url || dataUrl
        showToast('success', 'Photo saved', 'Profile picture updated.')
    } catch (err) {
        console.error('Error uploading worker photo:', err)
        showToast('error', 'Could not upload photo', err.response?.data?.message || 'Please try again.')
    } finally {
        uploadingPhoto.value = false
    }
}

function onCommissionLoaded({ worker: loadedWorker, activity }) {
    if (loadedWorker) {
        worker.value = loadedWorker
    }
    if (activity?.metrics) {
        activitySummary.value = activity.metrics
    }
    checkLinkedMembership()
}

async function checkLinkedMembership() {
    if (!worker.value?.user_id) {
        linkedMembershipId.value = null
        return
    }
    try {
        const staffRes = await StaffAPI.list({ per_page: 100 })
        const match = (staffRes.data?.data || []).find((m) => m.user_id === worker.value.user_id)
        linkedMembershipId.value = match ? (match.encrypted_id || match.id || null) : null
    } catch (err) {
        console.error('Error checking staff link:', err)
    }
}

async function reloadWorker() {
    if (!workerId.value) return
    loadingWorker.value = true
    loadError.value = ''
    try {
        const [workerRes, activityRes] = await Promise.all([
            ServiceWorkersAPI.get(workerId.value),
            CommissionsAPI.workerActivity(workerId.value, { days: 365 }).catch(() => null),
        ])
        worker.value = workerRes.data?.data || null
        if (activityRes?.data?.metrics) {
            activitySummary.value = activityRes.data.metrics
        }
        await checkLinkedMembership()
    } catch (err) {
        console.error('Error loading provider:', err)
        loadError.value = err.response?.data?.message || 'Could not load worker commission profile.'
    } finally {
        loadingWorker.value = false
    }
}

watch(workerId, reloadWorker)
onMounted(reloadWorker)
</script>
