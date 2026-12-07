<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                <div>
                    <h4 class="mb-sm-0 font-size-18 pb-2">Staff Profile</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item active">People</li>
                            <li class="breadcrumb-item"><router-link to="/staff">Staff</router-link></li>
                            <li class="breadcrumb-item active">{{ person?.name || '…' }}</li>
                        </ol>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Not found / error -->
    <div v-if="loadError" class="row justify-content-center">
        <div class="col-md-6">
            <div class="card text-center p-5">
                <Icon icon="ri:user-unfollow-line" class="text-black opacity-25 mx-auto" style="font-size: 96px;" />
                <h5 class="mb-2">{{ loadError.title }}</h5>
                <p class="text-muted">{{ loadError.message }}</p>
                <router-link to="/staff" class="btn btn-link">← Back to Staff</router-link>
            </div>
        </div>
    </div>

    <div v-else class="row g-3 g-lg-4">
        <!-- ===================================================== -->
        <!-- LEFT: Compact header + Google Account-style nav links   -->
        <!-- ===================================================== -->
        <div class="col-sm-12 col-lg-4 col-xl-3">
            <StaffLeftNavCard
                :name="person?.name || ''"
                :subtitle="leftSubtitle"
                :photo-url="person?.profile_photo_url || null"
                :tint-class="ROLE_META[person?.role]?.tint || 'bg-secondary bg-soft text-dark'"
                :status-label="statusBlock.title || ''"
                :status-badge-class="statusPillClass"
                :is-online="isOnline"
                :online-title="person?.last_seen_at ? `Last seen ${smartDate(person.last_seen_at)}` : ''"
                :is-self="isMe"
                :loading="loading && !person"
                :can-upload-photo="!!person"
                :uploading-photo="uploadingPhoto"
                upload-input-id="staffDetailPhotoUpload"
                :nav-items="leftNavItems"
                :active-key="activeTab"
                @select="setTab"
                @photo-selected="onDetailPhotoSelected"
            />
        </div>

        <!-- ===================================================== -->
        <!-- RIGHT: Main content pane controlled by left nav       -->
        <!-- ===================================================== -->
        <div class="col-sm-12 col-lg-8 col-xl-9">
            <div class="staff-side-sticky">
            <!-- 1. OVERVIEW / HOME (Adaptive Car Dashboard) -->
            <div v-if="activeTab === 'overview'">
                <StaffHomeDashboard
                    mode="staff"
                    :target-id="route.params.id"
                    :branches="branches"
                    :can-manage="canManage"
                    :is-self="isMe"
                    @navigate="setTab"
                    @action="onOverviewAction"
                />
            </div>

            <!-- 2. PERSONAL INFO & DOCUMENTS -->
            <div v-else-if="activeTab === 'personal'">
                <StaffPersonalInfoSection
                    mode="staff"
                    :record="person"
                    :loading="loading && !person"
                    :branches="branches"
                    :can-edit="canEditIdentity"
                    :can-manage-documents="isOwnerOrManager"
                    :can-upload-photo="!!person"
                    :uploading-photo="uploadingPhoto"
                    upload-input-id="staffDetailPhotoUpload"
                    :tint-class="ROLE_META[person?.role]?.tint || 'bg-secondary bg-soft text-dark'"
                    @updated="onPersonalUpdated"
                    @changed="getPerson"
                    @toast="({ title, message }) => showToast(title, message)"
                    @error="({ title, message }) => showError(title, message)"
                />
            </div>

            <!-- 3. SERVICES & COMMISSIONS (Embedded Overview) -->
            <div v-else-if="(activeTab === 'commissions' || activeTab === 'commission-ledger' || activeTab === 'commission-history') && person">
                <template v-if="linkedWorkerId">
                    <StaffCommissionSection
                        v-if="activeTab === 'commissions'"
                        :worker-id="linkedWorkerId"
                        :show-hero="false"
                        @view-logs="setTab('activity')"
                        @toast="({ title, message }) => showToast(title, message)"
                        @error="({ title, message }) => showError(title, message)"
                    />

                    <StaffCommissionLedger
                        v-else-if="activeTab === 'commission-ledger'"
                        :worker-id="linkedWorkerId"
                        :worker-name="person.name"
                    />

                    <div v-else class="card flat-card mb-0">
                        <CommissionHistoryFeed
                            :worker-id="linkedWorkerId"
                            variant="timeline"
                            card-shell
                        />
                    </div>
                </template>

                <div v-else class="card flat-card mb-0">
                    <div class="card-body p-5 text-center">
                        <div class="avatar-md mx-auto mb-3">
                            <span class="avatar-title rounded-circle bg-primary bg-soft text-primary fs-3">
                                <Icon icon="ri:scissors-2-line" />
                            </span>
                        </div>
                        <h5 class="fw-bold text-dark mb-2">Not enabled as a service provider yet</h5>
                        <p class="text-muted font-size-13 mx-auto mb-3" style="max-width: 440px;">
                            Turn on service-provider tracking for <strong>{{ person.name }}</strong> to assign services, configure custom commission cuts, and view their activity chart, completed jobs ledger, and commission change history.
                        </p>
                        <button
                            v-if="isOwnerOrManager"
                            type="button"
                            class="btn btn-primary"
                            :disabled="enablingWorker || !person.user_id"
                            @click="enableAsProvider"
                        >
                            <span v-if="enablingWorker" class="spinner-border spinner-border-sm me-1"></span>
                            <Icon v-else icon="ri:tools-line" class="me-1" />
                            <span>Enable as service provider</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- 4. SHIFTS & CASH HANDLING -->
            <StaffShiftsSection
                v-else-if="activeTab === 'shifts' && person"
                :user-id="person.user_id"
                :staff-name="person.name"
            />

            <!-- 5. SALES & RECEIPTS -->
            <StaffSalesSection
                v-else-if="activeTab === 'sales' && person"
                :user-id="person.user_id"
                :staff-name="person.name"
            />

            <!-- 6. LOGS & ACTIVITY -->
            <div v-else-if="activeTab === 'activity'" class="card flat-card mb-0">
                <div class="card-body p-3 p-md-4">
                    <div class="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
                        <div class="min-w-0">
                            <h5 class="fw-semibold text-black mb-1">Full activity logs</h5>
                            <p class="text-muted font-size-13 mb-0">
                                Plain-English record of everything {{ firstName }} did here, including sign-ins, sales, and settings edits. Tap any entry to see what changed.
                            </p>
                        </div>
                        <button type="button" class="btn btn-white border waves-effect text-nowrap" title="Check for new activity"
                            :disabled="loadingActivity" @click="reloadActivity">
                            <Icon icon="ri:refresh-line" class="me-1" />Refresh
                        </button>
                    </div>

                    <div v-if="activity.length" class="d-flex flex-wrap align-items-center gap-2 mb-3">
                        <span class="badge bg-success-subtle text-success font-size-12 fw-semibold px-2 py-1">
                            {{ activityStats.ok }} completed
                        </span>
                        <span v-if="activityStats.blocked > 0" class="badge bg-danger-subtle text-danger font-size-12 fw-semibold px-2 py-1">
                            {{ activityStats.blocked }} blocked or failed
                        </span>
                    </div>

                    <!-- Filters: search, kind, dates -->
                    <div class="d-flex flex-wrap gap-2 align-items-stretch mb-2 staff-dash-toolbar">
                        <form class="search-box mb-0 me-0 flex-grow-1" style="min-width: 200px;" @submit.prevent="reloadActivity">
                            <div class="position-relative">
                                <input
                                    v-model="actQ"
                                    type="text"
                                    class="form-control bg-light rounded"
                                    style="padding-right: 34px;"
                                    placeholder="Search: product, setting, receipt..."
                                    spellcheck="false"
                                    aria-label="Search their activity"
                                    @input="onActSearch"
                                />
                                <i class="bx bx-search-alt search-icon fs-4"></i>
                                <i
                                    v-if="actQ"
                                    title="Clear search"
                                    style="right: 12px; left: unset;"
                                    class="mdi mdi-close search-icon cursor-pointer fs-4"
                                    @click="actQ = ''; reloadActivity();"
                                ></i>
                            </div>
                        </form>

                        <div class="position-relative d-flex flex-shrink-0">
                            <button class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                <Icon :icon="kindIcon(actKind, !!actKind)" class="fs-5" :class="{ 'text-primary': !!actKind }" />
                                <span :class="{ 'text-primary': !!actKind }">{{ actKind ? kindLabel(actKind) : 'Kind' }}</span>
                                <i class="mdi mdi-chevron-down fs-5"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 210px;">
                                <a href="javascript:void(0);" class="dropdown-item" :class="{ active: !actKind }" @click="setActKind('')">All kinds</a>
                                <a v-for="(label, k) in KIND_LABELS" :key="k" href="javascript:void(0);" class="dropdown-item d-flex align-items-center gap-2"
                                    :class="{ active: actKind === k }" @click="setActKind(k)">
                                    <Icon :icon="kindIcon(k, actKind === k)" class="fs-5" /> {{ label }}
                                </a>
                            </div>
                        </div>

                        <DateRangePicker v-model:dateFrom="actFrom" v-model:dateTo="actTo" />
                    </div>

                    <div class="d-flex flex-wrap align-items-center gap-2 font-size-13 mb-3">
                        <div v-if="loadingActivity && !activity.length"><SkeletonLoader type="text" :lines="1" height="10px" width="150px" /></div>
                        <span v-else class="text-muted">Showing <span class="fw-bold text-black">{{ activity.length }}</span> of <span class="fw-bold text-black">{{ activityTotal }}</span> events</span>
                        <template v-if="actChips.length">
                            <span class="text-muted">· Filters in use:</span>
                            <span v-for="c in actChips" :key="c.key"
                                class="badge rounded-pill bg-primary bg-soft text-primary font-size-12 fw-medium px-2 py-1 d-inline-flex align-items-center gap-1">
                                {{ c.label }}
                                <a href="javascript:void(0);" class="text-primary" :title="`Remove ${c.label}`" @click="c.clear()"><i class="mdi mdi-close"></i></a>
                            </span>
                            <a v-if="actChips.length > 1" href="javascript:void(0);" class="ms-1" @click="clearActFilters">Clear all</a>
                        </template>
                    </div>

                    <ActivityDays :items="activityItems" :loading="loadingActivity && activityPage === 1" :loading-more="loadingActivity && activityPage > 1"
                        :has-more="activityPage < activityLastPage" :selected-id="selectedEvent?.id"
                        :end-note="activity.length ? actEndNote : ''"
                        @open="openEvent" @more="loadMoreActivity">
                        <template #empty>
                            <Icon icon="ri:history-line" class="text-black opacity-25" style="font-size: 96px;" />
                            <h5 class="fw-bold text-dark mt-3 mb-2">{{ actHasFilters ? 'Nothing matches' : 'No activity yet' }}</h5>
                            <p class="text-muted mb-0">{{ actHasFilters ? 'Nothing matches your search or filters for these dates.' : 'Their sales, changes and sign-ins will appear here as they happen.' }}</p>
                        </template>
                    </ActivityDays>
                </div>
            </div>

            <!-- 5. ROLE & SECURITY -->
            <div v-else-if="activeTab === 'access' && person" class="d-flex flex-column gap-3">
                <div class="card flat-card mb-0">
                    <div class="card-body p-3 p-md-4">
                        <div class="mb-3">
                            <h5 class="fw-semibold text-black mb-1">Role &amp; security</h5>
                            <p class="text-muted font-size-13 mb-0">
                                Control access level, allowed branches, and counter sign-in PIN.
                            </p>
                        </div>

                        <div v-if="!canManage" class="legal-note is-info mb-3">
                            {{ person.role === 'owner' ? 'The owner\'s role and access can\'t be changed here.' : 'You can\'t change your own role or access.' }}
                        </div>

                        <form @submit.prevent="saveAccess" novalidate>
                            <!-- Role -->
                            <div class="access-row">
                                <div class="d-flex gap-3 align-items-start mb-3">
                                    <span class="avatar-title rounded-circle bg-dark bg-soft font-size-24 flex-shrink-0" style="height:3rem;width:3rem;"><i class="mdi mdi-account-tie-outline text-black"></i></span>
                                    <div>
                                        <p class="mb-0 fw-semibold">System role</p>
                                        <small class="text-muted">Decides what they can see and do in this business.</small>
                                    </div>
                                </div>
                                <RolePicker v-if="person.role !== 'owner'" v-model="form.role" :roles="ASSIGNABLE_ROLES" :meta="ROLE_META" :disabled="!canManage" aria-label="Role" />
                                <RolePicker v-else model-value="owner" :roles="['owner']" :meta="ROLE_META" disabled aria-label="Role" />
                                <small v-if="errors.role" class="text-danger d-block mt-1">{{ errors.role }}</small>
                            </div>

                            <!-- Works at -->
                            <div class="access-row">
                                <div class="d-flex gap-3 align-items-start mb-3">
                                    <span class="avatar-title rounded-circle bg-dark bg-soft font-size-24 flex-shrink-0" style="height:3rem;width:3rem;"><i class="mdi mdi-storefront-outline text-black"></i></span>
                                    <div>
                                        <p class="mb-0 fw-semibold">Works at branches</p>
                                        <small class="text-muted">{{ form.role === 'manager'
                                            ? 'Managers see every branch. The branches picked here are where they usually work.'
                                            : 'They only see sales, stock and shifts for these branches.' }}</small>
                                    </div>
                                </div>
                                <BranchScopePicker :key="`scope-${person.id}-${formKey}`" ref="scopePicker" id="accScope" v-model="form.branch_scope" :branches="branches" :loading="loadingBranches" :disabled="!canManage" />
                                <small v-if="errors.branch_scope" class="text-danger d-block mt-1">{{ errors.branch_scope }}</small>
                            </div>

                            <!-- Counter PIN -->
                            <div id="accPinRow" class="access-row">
                                <div class="d-flex gap-3 align-items-start mb-3">
                                    <span class="avatar-title rounded-circle bg-dark bg-soft font-size-24 flex-shrink-0" style="height:3rem;width:3rem;"><i class="mdi mdi-dialpad text-black"></i></span>
                                    <div class="flex-grow-1">
                                        <div class="d-flex justify-content-between gap-2 flex-wrap">
                                            <p class="mb-0 fw-semibold">Counter PIN</p>
                                            <span class="fw-bold" :class="person.can_use_pin ? 'text-success' : 'text-muted'">{{ person.can_use_pin ? 'Set' : 'Not set' }}</span>
                                        </div>
                                        <small class="text-muted">4 to 6 digits for signing in at the counter. Leave empty to keep {{ person.can_use_pin ? 'the current PIN' : 'it unset' }}.</small>
                                    </div>
                                </div>
                                <div class="row g-3">
                                    <div class="col-sm-6">
                                        <input id="accPin" v-model="form.pin" type="password" inputmode="numeric" maxlength="6" :placeholder="person.can_use_pin ? 'New PIN' : 'PIN'" aria-label="Counter PIN"
                                            class="form-control" :class="{ 'is-invalid': errors.pin }" autocomplete="new-password" :disabled="!canManage" @input="form.pin = form.pin.replace(/\D/g, '')" />
                                        <div class="invalid-feedback">{{ errors.pin }}</div>
                                    </div>
                                    <div class="col-sm-6">
                                        <input v-model="pinConfirm" type="password" inputmode="numeric" maxlength="6" placeholder="Type it again" aria-label="Type the PIN again"
                                            class="form-control" :class="{ 'is-invalid': errors.pinConfirm }" autocomplete="new-password" :disabled="!canManage" @input="pinConfirm = pinConfirm.replace(/\D/g, '')" />
                                        <div class="invalid-feedback">{{ errors.pinConfirm }}</div>
                                    </div>
                                </div>
                            </div>

                            <div v-if="canManage" class="d-flex justify-content-end gap-2 mt-2">
                                <button type="button" class="btn btn-white border waves-effect" :disabled="saving || !isDirty" @click="resetForm">Undo changes</button>
                                <button type="submit" class="btn btn-primary waves-effect waves-light" :disabled="saving || !isDirty">
                                    <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span> Save changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <!-- Account Lifecycle Actions -->
                <div v-if="canManage" class="card flat-card mb-0">
                    <div class="card-body p-3 p-md-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
                        <div>
                            <h6 class="fw-semibold text-dark mb-1">Account access status</h6>
                            <p class="text-muted font-size-13 mb-0">
                                Temporarily block sign-in without losing their history, or remove them from this business.
                            </p>
                        </div>
                        <div class="d-flex flex-wrap gap-2">
                            <button v-if="person.membership_status !== 'suspended'" type="button" class="btn btn-soft-danger border border-danger-subtle" @click="ask('suspend')">
                                Suspend access
                            </button>
                            <button v-else type="button" class="btn btn-outline-success" @click="ask('reactivate')">
                                <Icon icon="ri:user-follow-line" class="me-1" /> Reactivate
                            </button>
                            <button type="button" class="btn btn-white border text-danger" @click="ask('remove')">
                                <Icon icon="ri:delete-bin-line" class="me-1" /> Remove from business
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Fallback skeleton while initial staff record loads for gated tabs -->
            <div v-else-if="loading && !person" class="card flat-card mb-0" aria-busy="true">
                <div class="card-body p-3 p-md-4">
                    <SkeletonLoader width="180px" height="20px" custom-radius="6px" class="mb-2" />
                    <SkeletonLoader width="300px" height="13px" custom-radius="4px" class="mb-4" />
                    <div class="d-flex flex-column gap-3">
                        <SkeletonLoader v-for="n in 4" :key="`tab-sk-${n}`" width="100%" height="58px" custom-radius="8px" />
                    </div>
                </div>
            </div>
            </div>
        </div>
    </div>

    <!-- Suspend / reactivate / remove -->
    <StaffActionModal ref="actionModal" @done="onActionDone" />

    <!-- One event in full: the Activity Log's own panel (on <body>, out of the page wrapper) -->
    <Teleport to="body">
        <ActivityEventAside id="staffActivityAside" :eventId="selectedEvent?.event_id || null"
            :ids="activity.map(e => e.event_id).filter(Boolean)" :fetcher="ActivityAPI.get" :showBusiness="false" :showFilters="false"
            @navigate="onNavigate" @closed="selectedEvent = null" />
    </Teleport>

    <ImageToast :status="toastStatus" :title="toastTitle" :message="toastMessage" :image="toastImage"
        :imageHeight="70" @hide="toastStatus = null" />
</template>

<script setup>
// ---------------------------------------------------------------
// Staff.Details — one staff member's profile (owner and manager only).
// Laid out like the console's Team.Details (Kelvin, 12 Nov 2026: "similar to
// what we did on the user page"): an identity card on the left (banner,
// avatar, status block, four facts, contact details, actions) and tabs on the
// right (Activity log, Role & access).
//
// API: GET /tenant/staff/{id} (404 = not at this business), PATCH
// /tenant/staff/{id} { name, email, role, branch_scope, pin? }, suspend /
// reactivate / remove through StaffAction.modal, GET /tenant/branches, and
// GET /tenant/activity?actor=user:{user_id} (+ /activity/{event} in the panel).
// ?tab=access (or the old ?do=edit) opens Role & access; ?added=1 shows "added".
// The owner and your own record are view-only.
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// API
import StaffAPI from '@/api/staff'
import ServiceWorkersAPI from '@/api/serviceWorkers'
import BranchesAPI from '@/api/branches'
import ActivityAPI from '@/api/activity'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ImageToast from '@/components/ImageToast.vue'
import RolePicker from '@/components/Data-tools/Role.Picker.vue'
import BranchScopePicker from '@/components/Data-tools/Branch.Scope.Picker.vue'
import ActivityDays from '@/components/Data-tools/Activity.Days.vue'
import ActivityEventAside from '@/pages/ActivityLog/components/ActivityEvent.aside.vue'
import StaffActionModal from './components/StaffAction.modal.vue'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import StaffLeftNavCard from './components/StaffLeftNavCard.vue'
import StaffPersonalInfoSection from './components/StaffPersonalInfoSection.vue'
import StaffCommissionSection from './components/StaffCommissionSection.vue'
import StaffCommissionLedger from './components/StaffCommissionLedger.vue'
import CommissionHistoryFeed from './components/CommissionHistoryFeed.vue'
import StaffShiftsSection from './components/StaffShiftsSection.vue'
import StaffSalesSection from './components/StaffSalesSection.vue'
import StaffHomeDashboard from './components/StaffHomeDashboard.vue'

// Utils
import { subDays, format } from 'date-fns'
import { formatDate, smartDate } from '@/utils/dates'
import { ROLE_META, ASSIGNABLE_ROLES, JOB_TITLES, roleLabel, statusMeta, initialsOf, branchNames, dataUrlToFile } from './helpers/staffMeta'
import { KIND_LABELS, kindLabel, kindIcon } from '@/pages/ActivityLog/helpers/businessActivity'
import { RESULT_META } from '@/pages/ActivityLog/helpers/activityMeta'
import { useAuthStore } from '@/stores/auth'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// Page state
const person = ref(null)
const linkedWorkerId = ref('')
const enablingWorker = ref(false)
const loading = ref(true)
const loadError = ref(null)
const branches = ref([])
const loadingBranches = ref(true)
const activeTab = ref('overview')

// Role, identity & access form
const form = reactive({ name: '', email: '', job_title: '', id_number: '', role: '', branch_scope: [], pin: '' })
const pinConfirm = ref('')
const errors = ref({})
const saving = ref(false)
const scopePicker = ref(null)
const formKey = ref(0)          // remounts the branch picker on reset

// Activity
const activity = ref([])
const activityTotal = ref(0)
const loadingActivity = ref(false)
const activityPage = ref(1)
const activityLastPage = ref(1)
const selectedEvent = ref(null)

// Activity filters (the Activity Log page's: search, kind, dates; the person is fixed)
const actQ = ref('')
const actKind = ref('')
const actFrom = ref(subDays(new Date(), 29))     // the last 30 days, as on the Activity Log
const actTo = ref(new Date())
const actHasFilters = computed(() => !!(actQ.value.trim() || actKind.value))

// Modal and toast
const actionModal = ref(null)
const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
const toastImage = ref(null)
const uploadingPhoto = ref(false)

async function onDetailPhotoSelected(dataUrl) {
    if (!dataUrl || !person.value?.id) return
    const file = dataUrlToFile(dataUrl, `staff-${person.value.id}-${Date.now()}`)
    if (file.size > 2 * 1024 * 1024) {
        toastStatus.value = 'error'
        toastTitle.value = 'Photo too large'
        toastMessage.value = 'Profile picture must be 2 MB or smaller.'
        toastImage.value = errorImage
        return
    }
    uploadingPhoto.value = true
    try {
        const { data } = await StaffAPI.uploadPhoto(person.value.id, file)
        person.value.profile_photo_url = data.data?.profile_photo_url || dataUrl
        toastStatus.value = 'success'
        toastTitle.value = 'Photo saved'
        toastMessage.value = 'Profile picture updated.'
        toastImage.value = successImage
    } catch (err) {
        console.error('Error uploading staff photo:', err)
        toastStatus.value = 'error'
        toastTitle.value = 'Could not upload photo'
        toastMessage.value = err.response?.data?.message || 'Please try again.'
        toastImage.value = errorImage
    } finally {
        uploadingPhoto.value = false
    }
}

// ---- Who they are to the viewer ----
const isMe = computed(() => person.value?.user_id === authStore.user?.id)
const isOwnerOrManager = computed(() => authStore.hasRole(['owner', 'manager']))
const canManage = computed(() => !!person.value && person.value.role !== 'owner' && !isMe.value)
const canEditIdentity = computed(() => !!person.value && isOwnerOrManager.value && !isMe.value)
const firstName = computed(() => person.value?.name?.split(/\s+/)[0] || 'they')
// Seen in the last 5 minutes
const isOnline = computed(() => !!person.value?.last_seen_at && (Date.now() - new Date(person.value.last_seen_at).getTime()) < 5 * 60 * 1000)

const leftSubtitle = computed(() => {
    if (!person.value) return ''
    const rolePart = person.value.job_title
        ? `${person.value.job_title} · ${person.value.role_label || roleLabel(person.value.role)}`
        : (person.value.role_label || roleLabel(person.value.role))
    return `${rolePart} · ${branchNames(person.value.branch_scope, branches.value)}`
})

const statusPillClass = computed(() => {
    const p = person.value
    if (!p) return 'bg-light text-muted'
    if (p.membership_status === 'suspended') return 'bg-danger-subtle text-danger'
    if (p.membership_status === 'invited') return 'bg-warning-subtle text-warning'
    return 'bg-success-subtle text-success'
})

const leftNavItems = computed(() => [
    { key: 'overview', label: 'Home', iconOutline: 'ri:home-4-line', iconFilled: 'ri:home-4-fill' },
    {
        key: 'personal',
        label: 'Personal info & docs',
        iconOutline: 'ri:id-card-line',
        iconFilled: 'ri:id-card-fill',
        badge: person.value?.documents?.length || null,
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
    ...(isOwnerOrManager.value
        ? [{
            key: 'commission-history',
            label: 'Commission history',
            iconOutline: 'ri:money-dollar-circle-line',
            iconFilled: 'ri:money-dollar-circle-fill',
        }]
        : []),
    {
        key: 'shifts',
        label: 'Shifts & cash',
        iconOutline: 'ri:time-line',
        iconFilled: 'ri:time-fill',
    },
    {
        key: 'sales',
        label: 'Sales & receipts',
        iconOutline: 'ri:bill-line',
        iconFilled: 'ri:bill-fill',
    },
    {
        key: 'activity',
        label: 'Logs & activity',
        iconOutline: 'ri:history-line',
        iconFilled: 'ri:history-fill',
    },
    {
        key: 'access',
        label: 'Role & security',
        iconOutline: 'ri:shield-keyhole-line',
        iconFilled: 'ri:shield-keyhole-fill',
    },
])

// The status block's colours and words, per status at this business
const statusBlock = computed(() => {
    const p = person.value
    if (!p) return {}
    if (p.membership_status === 'suspended') {
        return { bg: 'bg-danger-subtle', fg: 'text-danger', icon: 'bx:user-x', badge: 'bg-danger', title: 'Suspended', note: 'Can\'t sign in to this business until reactivated. Their history stays.' }
    }
    if (p.membership_status === 'invited') {
        return { bg: 'bg-warning-subtle', fg: 'text-warning', icon: 'bx:time-five', badge: 'bg-warning', title: 'Invited', note: 'Not active yet. For a cashier or waiter, setting a counter PIN is the quickest way in.' }
    }
    return {
        bg: 'bg-success-subtle', fg: 'text-success', icon: 'bx:check-shield', badge: 'bg-success',
        title: isOnline.value ? 'Online now' : 'Active',
        note: p.last_seen_at ? `Last seen ${smartDate(p.last_seen_at)}` : 'Has not signed in yet',
    }
})

// The four dashed boxes
const facts = computed(() => {
    const p = person.value
    if (!p) return []
    const scope = p.branch_scope || []
    return [
        { label: 'Joined', value: p.joined_at ? formatDate(p.joined_at) : 'Not yet', icon: 'mdi:calendar-check', bg: 'bg-dark', fg: 'text-dark', top: true },
        { label: 'Last seen', value: p.last_seen_at ? smartDate(p.last_seen_at) : 'Never', icon: 'mdi:login', bg: 'bg-info', fg: 'text-info', top: true },
        { label: 'Signs in with', value: p.can_use_pin ? 'PIN' : (p.role === 'owner' || p.role === 'manager') ? 'Password' : 'No PIN yet', icon: 'mdi:dialpad', bg: 'bg-primary', fg: 'text-primary' },
        { label: 'Branches', value: scope.length ? String(scope.length) : 'All', icon: 'mdi:storefront-outline', bg: 'bg-success', fg: 'text-success' },
    ]
})

// ---- Fetch ----
async function getPerson() {
    loading.value = true
    try {
        const { data } = await StaffAPI.get(route.params.id)
        person.value = data.data
        loadError.value = null
        resetForm()
        await loadLinkedWorker()
    } catch (error) {
        console.error('Error fetching staff member:', error)
        loadError.value = error.response?.status === 404
            ? { title: 'Not found', message: 'This person doesn\'t work at this business, or was removed.' }
            : { title: 'Could not load', message: error.response?.data?.message || 'Please try again.' }
    } finally {
        loading.value = false
    }
}

async function loadLinkedWorker() {
    if (!person.value?.user_id) {
        linkedWorkerId.value = ''
        return
    }
    try {
        const { data } = await ServiceWorkersAPI.list()
        const match = (data.data || []).find((w) => w.user_id === person.value.user_id)
        linkedWorkerId.value = match ? (match.encrypted_id || match.id || '') : ''
    } catch (err) {
        console.error('Error checking service provider link:', err)
    }
}

async function getBranches() {
    try {
        const { data } = await BranchesAPI.list({ include_inactive: 1 })
        branches.value = data.data || []
    } catch (error) {
        console.error('Error fetching branches:', error)
    } finally {
        loadingBranches.value = false
    }
}

async function getActivity(more = false) {
    if (!person.value) return
    loadingActivity.value = true
    try {
        const params = { actor: `user:${person.value.user_id}`, page: activityPage.value, per_page: 20 }
        if (actKind.value) params.kind = actKind.value
        if (actQ.value.trim()) params.q = actQ.value.trim()
        if (actFrom.value) params.from = format(actFrom.value, 'yyyy-MM-dd')
        if (actTo.value) params.to = format(actTo.value, 'yyyy-MM-dd')
        const { data } = await ActivityAPI.list(params)
        activity.value = more ? [...activity.value, ...(data.data || [])] : (data.data || [])
        activityLastPage.value = data.meta?.last_page || 1
        activityTotal.value = data.meta?.total ?? activity.value.length
    } catch (error) {
        console.error('Error fetching their activity:', error)
    } finally {
        loadingActivity.value = false
    }
}
function reloadActivity() { activityPage.value = 1; selectedEvent.value = null; getActivity() }

// ---- Activity filters ----
// Search waits for typing to pause
let actSearchTimer = null
function onActSearch() {
    clearTimeout(actSearchTimer)
    actSearchTimer = setTimeout(reloadActivity, 400)
}
function setActKind(k) { actKind.value = k; reloadActivity() }

// The picker sets from and to one after the other; one reload covers both
let actDateTimer = null
watch([actFrom, actTo], () => {
    clearTimeout(actDateTimer)
    actDateTimer = setTimeout(reloadActivity, 50)
})

// "Filters in use": one chip per filter, each with its own ×
const actChips = computed(() => {
    const out = []
    if (actKind.value) out.push({ key: 'kind', label: kindLabel(actKind.value), clear: () => setActKind('') })
    if (actQ.value.trim()) out.push({ key: 'q', label: `"${actQ.value.trim()}"`, clear: () => { actQ.value = ''; reloadActivity() } })
    return out
})
function clearActFilters() {
    actKind.value = ''
    actQ.value = ''
    reloadActivity()
}

// The end of the list, in words (with the dates it covers)
const actEndNote = computed(() => {
    const range = actFrom.value && actTo.value ? ` from ${formatDate(actFrom.value.toISOString())} to ${formatDate(actTo.value.toISOString())}` : ''
    return `Showing all ${activityTotal.value} ${activityTotal.value === 1 ? 'event' : 'events'}${range}`
})
function loadMoreActivity() {
    if (loadingActivity.value || activityPage.value >= activityLastPage.value) return
    activityPage.value++
    getActivity(true)
}

const activityStats = computed(() => {
    let ok = 0
    let blocked = 0
    for (const e of activity.value) {
        if (e.result === 'ok') ok += 1
        else blocked += 1
    }
    return { ok, blocked }
})

// Rows in the shape Activity.Days draws (plain Kenyan merchant summary lines)
const activityItems = computed(() => activity.value.map((e) => {
    const result = RESULT_META[e.result] || RESULT_META.refused
    const contextParts = [
        kindLabel(e.kind),
        e.device ? `Using ${e.device}` : '',
        e.location ? `near ${e.location}` : '',
    ].filter(Boolean)
    return {
        id: e.id, at: e.at,
        initials: initialsOf(e.who), tintClass: ROLE_META[person.value?.role]?.tint || 'bg-light text-muted',
        badgeIcon: kindIcon(e.kind, true),
        who: e.who, whoClickable: false,
        verb: e.verb, what: e.what,
        meta: contextParts.join(' · '),
        reason: e.result !== 'ok' && e.reason ? `Reason: ${e.reason}` : '',
        pill: e.result === 'ok' ? 'Done' : (result.label || 'Refused'), pillBg: result.bg, pillFg: result.fg,
        raw: e,
    }
}))

// ---- The event panel (the Activity Log's own) ----
function eventAside() {
    const el = document.getElementById('staffActivityAside')
    return el ? window.bootstrap.Offcanvas.getOrCreateInstance(el) : null
}
function openEvent(it) {
    const e = it?.raw || it
    if (!e?.event_id) return      // not copied to the full log yet (nightly backfill)
    selectedEvent.value = e
    eventAside()?.show()
}
function onNavigate(eventId) {
    selectedEvent.value = activity.value.find((e) => e.event_id === eventId) || selectedEvent.value
}

// ---- Tabs (kept in ?tab= so a refresh stays put) ----
function resolveTabFromQuery() {
    const q = String(route.query.tab || '').toLowerCase()
    if (route.query.do === 'edit' || q === 'access') return 'access'
    if (q === 'services' || q === 'commissions') return 'commissions'
    if (q === 'commission-ledger' || q === 'ledger') return 'commission-ledger'
    if (q === 'commission-history' || q === 'history') return 'commission-history'
    if (q === 'shifts') return 'shifts'
    if (q === 'sales' || q === 'receipts') return 'sales'
    if (q === 'personal') return 'personal'
    if (q === 'activity') return 'activity'
    return 'overview'
}
function setTab(tab) {
    activeTab.value = tab
    router.replace({ query: { ...route.query, tab: tab === 'overview' ? undefined : tab, do: undefined } })
}
function onOverviewAction(type) {
    if (type === 'pin') openSettings('pin')
    else ask(type)
}
// "Edit role & access" / "Change counter PIN" from the card
async function openSettings(focus) {
    setTab('access')
    if (focus === 'pin') {
        await nextTick()
        document.getElementById('accPinRow')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        document.getElementById('accPin')?.focus()
    }
}

// ---- Role & access / Personal info ----
function resetForm() {
    const p = person.value
    if (!p) return
    Object.assign(form, {
        name: p.name || '',
        email: p.email || '',
        job_title: p.job_title || '',
        id_number: p.id_number || '',
        role: p.role,
        branch_scope: [...(p.branch_scope || [])],
        pin: '',
    })
    pinConfirm.value = ''
    errors.value = {}
    formKey.value++
}

function onPersonalUpdated(updated) {
    if (!updated) return
    person.value = updated
    resetForm()
    reloadActivity()
}

const isDirty = computed(() => {
    const p = person.value
    if (!p) return false
    const sameScope = JSON.stringify([...(p.branch_scope || [])].sort()) === JSON.stringify([...form.branch_scope].sort())
    return form.role !== p.role || !sameScope || !!form.pin
})

function validate() {
    const e = {}
    if (!form.name) e.name = 'Enter their name.'
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'That email doesn\'t look right.'
    if (scopePicker.value && !scopePicker.value.isValid()) e.branch_scope = 'Tick at least one branch, or choose All branches.'
    if (form.pin && !/^\d{4,6}$/.test(form.pin)) e.pin = 'A PIN is 4 to 6 digits.'
    if (form.pin && pinConfirm.value !== form.pin) e.pinConfirm = 'The two PINs don\'t match.'
    errors.value = e
    return !Object.keys(e).length
}

async function enableAsProvider() {
    if (!person.value?.user_id) return
    enablingWorker.value = true
    try {
        const branchId = Array.isArray(person.value.branch_scope) && person.value.branch_scope.length === 1
            ? person.value.branch_scope[0]
            : null
        const { data } = await ServiceWorkersAPI.create({
            user_id: person.value.user_id,
            name: person.value.name,
            phone: person.value.phone || undefined,
            job_title: person.value.job_title || undefined,
            branch_id: branchId || undefined,
        })
        if (data?.data?.id) {
            linkedWorkerId.value = data.data.encrypted_id || data.data.id
            showToast('Provider Enabled', `${person.value.name} can now perform services and earn commissions.`)
        }
    } catch (err) {
        console.error('Error enabling service provider:', err)
        showError('Could Not Enable', err.response?.data?.message || 'Please try again.')
    } finally {
        enablingWorker.value = false
    }
}

async function saveAccess() {
    if (!validate()) return
    saving.value = true
    try {
        // branch_scope [] means every branch: send null so the API clears it
        const body = { name: form.name, email: form.email || null, job_title: form.job_title || null, role: form.role, branch_scope: form.branch_scope.length ? form.branch_scope : null }
        if (form.pin) body.pin = form.pin
        const { data } = await StaffAPI.update(person.value.encrypted_id || person.value.id, body)
        person.value = data.data
        resetForm()
        showToast('Saved', `${person.value.name}'s role and access were updated.`)
        reloadActivity()
    } catch (error) {
        console.error('Error updating staff member:', error)
        if (error.response?.status === 422) {
            const e = {}
            for (const [k, v] of Object.entries(error.response.data.errors || {})) e[k.split('.')[0]] = v[0]
            errors.value = e
        } else {
            showError('Could Not Save', error.response?.data?.message || 'Please try again.')
        }
    } finally {
        saving.value = false
    }
}

// ---- Suspend / reactivate / remove ----
function ask(action) {
    actionModal.value?.open(person.value, action)
}
function onActionDone({ person: p, action, data }) {
    if (action === 'remove') {
        router.push('/staff')
        return
    }
    if (data) person.value = data
    showToast(action === 'suspend' ? 'Suspended' : 'Reactivated',
        action === 'suspend' ? `${p.name} can't sign in here until reactivated.` : `${p.name} can sign in again.`)
    reloadActivity()
}

// ---- Toast helpers ----
function showToast(title, message) {
    toastStatus.value = 'success'
    toastTitle.value = title
    toastMessage.value = message
    toastImage.value = successImage
}
function showError(title, message) {
    toastStatus.value = 'error'
    toastTitle.value = title
    toastMessage.value = message
    toastImage.value = errorImage
}

// ---- Lifecycle ----
async function load() {
    activeTab.value = resolveTabFromQuery()
    activityPage.value = 1
    await getPerson()
    if (!person.value) return
    getActivity()
    if (route.query.added) {
        showToast('Staff Added', person.value.membership_status === 'active'
            ? `${person.value.name} can sign in at the counter now.`
            : `${person.value.name} was added as invited.`)
        router.replace({ query: { ...route.query, added: undefined } })
    }
}

onMounted(() => {
    getBranches()
    load()
})
watch(() => route.params.id, (id) => { if (id) load() })
watch(() => route.query.tab, () => { activeTab.value = resolveTabFromQuery() })
onBeforeUnmount(() => {
    clearTimeout(actSearchTimer)
    clearTimeout(actDateTimer)
    eventAside()?.hide()
})
</script>
