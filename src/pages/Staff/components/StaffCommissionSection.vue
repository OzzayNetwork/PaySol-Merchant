<template>
    <div v-if="loadError" class="card flat-card mb-0">
        <div class="card-body text-center p-5">
            <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
            <h5 class="fw-bold text-dark">Could not load commissions</h5>
            <p class="text-muted mb-3">{{ loadError }}</p>
            <button type="button" class="btn btn-white border" @click="loadAll">Retry</button>
        </div>
    </div>

    <div v-else :class="showHero ? 'commission-profile-shell mx-auto' : 'w-100'">
        <!-- Profile Commission Overview, Agreed Services, Activity Matrix & Top 5 Chart -->
        <div class="card flat-card mb-0">
            <div class="card-body py-4 px-3 px-md-4">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                    <div v-if="!showHero">
                        <h5 class="fw-semibold text-black mb-1">Earned commissions &amp; activity</h5>
                        <p class="text-muted font-size-13 mb-0">
                            Earnings trends, completed jobs heatmap, and agreed service rates.
                        </p>
                    </div>
                    <div class="d-flex flex-wrap align-items-center gap-2 ms-auto staff-dash-toolbar">
                        <DateRangePicker
                            v-model:dateFrom="dateFrom"
                            v-model:dateTo="dateTo"
                            :pay-cycle-mode="true"
                        />
                        <button
                            v-if="dateFrom || dateTo"
                            type="button"
                            class="btn btn-outline-soft-secondary text-nowrap"
                            title="Show full 365-day activity"
                            @click="resetDateRange"
                        >
                            All 365d
                        </button>
                        <button
                            v-if="!showHero"
                            type="button"
                            class="btn btn-outline-soft-secondary d-inline-flex align-items-center gap-1 text-nowrap"
                            @click="emit('view-logs')"
                        >
                            <Icon icon="ri:history-line" />
                            <span>View full logs</span>
                        </button>
                        <button
                            v-if="!showHero && canManageRates"
                            type="button"
                            class="btn btn-primary d-inline-flex align-items-center gap-1 text-nowrap"
                            @click="openAssignRate"
                        >
                            <Icon icon="ri:add-line" />
                            <span>Assign / update rate</span>
                        </button>
                    </div>
                </div>

                <CommissionActivityWidget
                    :profile="heroProfile"
                    :metrics="activityData?.metrics || null"
                    :services="worker?.services || []"
                    :daily="activityData?.daily || []"
                    :top-services="activityData?.top_services || []"
                    :service-distribution="activityData?.service_distribution || null"
                    :loading="loadingProfile || loadingActivity"
                    :can-manage-rates="canManageRates"
                    :show-hero="showHero"
                    default-mode="weekly"
                    @assign-service="openAssignRate"
                    @edit-rate="openEditServiceRate"
                />
            </div>
        </div>
    </div>

    <Teleport to="body">
        <CommissionRateEditorModal
            ref="rateModal"
            :services-catalog="catalogServices"
            @saved="onRateUpdated"
        />
    </Teleport>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffCommissionSection — reusable commissions overview, agreed
// service rates showcase, dot-matrix activity, and Top 5 chart.
// Ledger and rate change history live as dedicated left-rail pages.
// ---------------------------------------------------------------
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { Icon } from '@iconify/vue'
import { format } from 'date-fns'

// API
import ServiceWorkersAPI from '@/api/serviceWorkers'
import CommissionsAPI from '@/api/commissions'
import ProductsAPI from '@/api/products'

// Components
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import CommissionActivityWidget from './CommissionActivityWidget.vue'
import CommissionRateEditorModal from './CommissionRateEditorModal.vue'

// Utils
import { useAuthStore } from '@/stores/auth'
import { formatRuleLabel } from '../helpers/commissionMeta'

const props = defineProps({
    workerId: { type: String, required: true },
    showHero: { type: Boolean, default: true },
})

const emit = defineEmits(['loaded', 'toast', 'error', 'view-logs'])

const authStore = useAuthStore()
const canManageRates = computed(() => authStore.hasRole(['owner', 'manager']))

const loadingProfile = ref(true)
const loadingActivity = ref(false)
const loadError = ref('')
const worker = ref(null)
const activityData = ref(null)
const catalogServices = ref([])
const dateFrom = ref(null)
const dateTo = ref(null)

const rateModal = ref(null)

function activityParams() {
    if (dateFrom.value || dateTo.value) {
        const params = {}
        if (dateFrom.value) params.from = format(new Date(dateFrom.value), 'yyyy-MM-dd')
        if (dateTo.value) params.to = format(new Date(dateTo.value), 'yyyy-MM-dd')
        return params
    }
    return { days: 365 }
}

const heroProfile = computed(() => {
    const w = worker.value || activityData.value?.worker
    if (!w) return null
    return {
        name: w.name,
        phone: w.phone || '',
        jobTitle: w.job_title || '',
        branchName: w.branch?.name || '',
        photoUrl: w.profile_photo_url || null,
    }
})

async function ensureCatalog() {
    if (catalogServices.value.length) return
    try {
        const { data } = await ProductsAPI.list({ type: 'service', per_page: 100 })
        catalogServices.value = (data.data || []).map((s) => ({
            ...s,
            default_rule: s.commission || null,
        }))
    } catch (err) {
        console.error('Error loading services catalogue:', err)
    }
}

async function loadAll() {
    if (!props.workerId) return
    loadingProfile.value = true
    loadError.value = ''
    try {
        const [workerRes, activityRes] = await Promise.all([
            ServiceWorkersAPI.get(props.workerId),
            CommissionsAPI.workerActivity(props.workerId, activityParams()),
        ])
        worker.value = workerRes.data?.data || null
        activityData.value = activityRes.data || null
        emit('loaded', { worker: worker.value, activity: activityData.value })
    } catch (err) {
        console.error('Error loading commission profile:', err)
        loadError.value = err.response?.data?.message || 'Could not load worker commission profile.'
        emit('error', { title: 'Could not load commissions', message: loadError.value })
    } finally {
        loadingProfile.value = false
    }
}

async function loadActivity() {
    if (!props.workerId) return
    loadingActivity.value = true
    try {
        const { data } = await CommissionsAPI.workerActivity(props.workerId, activityParams())
        activityData.value = data || null
    } catch (err) {
        console.error('Error refreshing commission activity:', err)
        emit('error', { title: 'Could not update stats', message: err.response?.data?.message || 'Please try again.' })
    } finally {
        loadingActivity.value = false
    }
}

function resetDateRange() {
    dateFrom.value = null
    dateTo.value = null
}

async function openAssignRate() {
    await ensureCatalog()
    if (!worker.value) return
    rateModal.value?.open({
        workerId: worker.value.id,
        workerName: worker.value.name,
        jobTitle: worker.value.job_title || '',
        productId: '',
        assigned: false,
    })
}

async function openEditServiceRate(s) {
    await ensureCatalog()
    if (!worker.value) return
    const match = catalogServices.value.find((c) => c.id === s.product_id)
    rateModal.value?.open({
        workerId: worker.value.id,
        workerName: worker.value.name,
        jobTitle: worker.value.job_title || '',
        productId: s.product_id,
        productName: s.name || match?.name || 'Service',
        sellingPrice: s.selling_price ?? match?.selling_price ?? null,
        vatType: s.vat_type || match?.vat_type || 'standard_16',
        assigned: true,
        source: s.commission?.source || 'default',
        type: s.commission?.type || null,
        value: s.commission?.value ?? null,
        basis: s.commission?.basis || 'incl_vat',
        defaultRule: match?.default_rule || null,
        currentRule: formatRuleLabel(s.commission),
    })
}

async function onRateUpdated() {
    await loadAll()
    emit('toast', {
        title: 'Commission rate saved',
        message: 'Updated agreed rate and logged to change history.',
    })
}

let dateTimer = null
watch([dateFrom, dateTo], () => {
    if (loadingProfile.value) return
    clearTimeout(dateTimer)
    dateTimer = setTimeout(loadActivity, 60)
})

watch(() => props.workerId, loadAll)
onMounted(loadAll)
onBeforeUnmount(() => clearTimeout(dateTimer))

defineExpose({ openAssignRate, reload: loadAll })
</script>

<style scoped>
.commission-profile-shell {
    max-width: 780px;
    width: 100%;
}
</style>
