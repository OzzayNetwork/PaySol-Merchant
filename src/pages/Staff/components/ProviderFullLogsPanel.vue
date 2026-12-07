<template>
    <div class="card flat-card mb-0">
        <div class="card-body p-3 p-md-4">
            <div class="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
                <div class="min-w-0">
                    <h5 class="fw-semibold text-black mb-1">Full activity logs</h5>
                    <p class="text-muted font-size-13 mb-0">
                        Plain-English timeline of {{ firstName }}'s completed service jobs, earnings, and any commission rate changes.
                    </p>
                </div>
                <button
                    v-if="!demoItems"
                    type="button"
                    class="btn btn-outline-soft-secondary waves-effect text-nowrap d-inline-flex align-items-center gap-1"
                    :disabled="loading"
                    @click="loadAll"
                >
                    <Icon icon="ri:refresh-line" />
                    <span>Refresh</span>
                </button>
            </div>

            <!-- Plain-English summary chips -->
            <div v-if="!loading && allEvents.length" class="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span class="badge bg-light border text-dark font-size-12 fw-medium px-2 py-1">
                    {{ jobCount }} {{ jobCount === 1 ? 'completed job' : 'completed jobs' }}
                </span>
                <span class="badge bg-success-subtle text-success font-size-12 fw-semibold px-2 py-1">
                    Earned {{ formatKES(totalEarnedKes) }}
                </span>
                <span class="badge bg-light border text-dark font-size-12 fw-medium px-2 py-1">
                    {{ rateCount }} {{ rateCount === 1 ? 'rate update' : 'rate updates' }}
                </span>
            </div>

            <!-- Search + readable category switcher -->
            <div class="d-flex flex-wrap align-items-stretch gap-2 mb-3 staff-dash-toolbar">
                <div class="search-box mb-0 me-0 flex-grow-1" style="min-width: 210px;">
                    <div class="position-relative">
                        <input
                            v-model="searchQuery"
                            type="text"
                            class="form-control bg-light rounded"
                            style="padding-right: 34px;"
                            placeholder="Search service, receipt number, manager, or note..."
                            spellcheck="false"
                            aria-label="Search full logs"
                        />
                        <i class="bx bx-search-alt search-icon fs-4"></i>
                        <i
                            v-if="searchQuery"
                            title="Clear search"
                            style="right: 12px; left: unset;"
                            class="mdi mdi-close search-icon cursor-pointer fs-4"
                            @click="searchQuery = ''"
                        ></i>
                    </div>
                </div>

                <div class="ps-segmented" role="group" aria-label="Filter logs">
                    <button
                        v-for="tab in FILTER_TABS"
                        :key="tab.key"
                        type="button"
                        class="ps-segmented-btn"
                        :class="{ 'is-active': categoryFilter === tab.key }"
                        @click="categoryFilter = tab.key"
                    >
                        <span>{{ tab.label }}</span>
                    </button>
                </div>
            </div>

            <div v-if="error" class="text-center py-4">
                <p class="text-danger mb-2">{{ error }}</p>
                <button type="button" class="btn btn-sm btn-outline-soft-secondary" @click="loadAll">Try again</button>
            </div>

            <ActivityDays
                v-else
                :items="visibleActivityItems"
                :loading="loading"
                :skeleton-rows="5"
                :end-note="visibleActivityItems.length ? `Showing ${visibleActivityItems.length} ${visibleActivityItems.length === 1 ? 'log entry' : 'log entries'}` : ''"
            >
                <template #empty>
                    <Icon icon="ri:history-line" class="text-black opacity-25" style="font-size: 92px;" />
                    <h5 class="fw-bold text-dark mt-3 mb-2">{{ searchQuery || categoryFilter !== 'all' ? 'No matching logs' : 'No activity recorded yet' }}</h5>
                    <p class="text-muted mb-3">
                        {{ searchQuery || categoryFilter !== 'all'
                            ? 'Clear your search or switch to All logs to see everything recorded for this provider.'
                            : `Completed service jobs, commissions earned, and rate updates for ${firstName} will show up here as plain-English entries.` }}
                    </p>
                    <button
                        v-if="searchQuery || categoryFilter !== 'all'"
                        type="button"
                        class="btn btn-sm btn-outline-soft-secondary"
                        @click="searchQuery = ''; categoryFilter = 'all'"
                    >
                        Show all logs
                    </button>
                </template>
            </ActivityDays>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { format, subDays } from 'date-fns'
import CommissionsAPI from '@/api/commissions'
import ActivityDays from '@/components/Data-tools/Activity.Days.vue'
import { formatKES } from '@/utils/currency'
import { formatRuleLabel, HISTORY_ACTION_META } from '../helpers/commissionMeta'
import { initialsOf } from '../helpers/staffMeta'

const props = defineProps({
    workerId: { type: [String, Number], default: '' },
    workerName: { type: String, default: '' },
    demoItems: { type: Array, default: null },
})

const FILTER_TABS = [
    { key: 'all', label: 'All logs' },
    { key: 'jobs', label: 'Jobs & earnings' },
    { key: 'rates', label: 'Rate changes' },
]

const loading = ref(false)
const error = ref('')
const jobs = ref([])
const history = ref([])
const searchQuery = ref('')
const categoryFilter = ref('all')

const firstName = computed(() => String(props.workerName || 'this provider').trim().split(/\s+/)[0] || 'this provider')

function buildJobActivityItem(line) {
    const qty = Number(line.quantity || 1)
    const servicePart = qty > 1 ? `${qty} x ${line.product_name || 'Service'}` : (line.product_name || 'Service')
    const orderPart = line.order_number ? ` (${line.order_number})` : ''
    const salesText = line.sales_value_kes != null ? ` from a ${formatKES(line.sales_value_kes, { decimals: 0 })} sale` : ''
    const branchText = line.branch ? ` at ${line.branch}` : ''
    const earnedText = formatKES(line.commission_kes || 0)

    return {
        id: `job-${line.id}`,
        kindGroup: 'jobs',
        at: line.at,
        initials: initialsOf(props.workerName || 'P'),
        tint: '#E3F5EC',
        fg: '#1E7F45',
        badgeIcon: 'ri:scissors-2-fill',
        badgeColor: '#1E7F45',
        who: firstName.value,
        whoClickable: false,
        verb: 'completed',
        what: `${servicePart}${orderPart}`,
        meta: `Earned ${earnedText}${salesText}${branchText}.`,
        reason: '',
        pill: `+${earnedText}`,
        pillBg: '#E3F5EC',
        pillFg: '#1E7F45',
        searchHaystack: `${line.product_name || ''} ${line.order_number || ''} ${line.branch || ''} ${earnedText}`,
        commissionKes: Number(line.commission_kes || 0),
    }
}

function buildRateActivityItem(entry) {
    const actor = entry.changed_by?.name || 'Manager'
    const meta = HISTORY_ACTION_META[entry.action] || { label: 'Rate updated', icon: 'ri:edit-line' }
    const oldTxt = entry.old_rule ? formatRuleLabel(entry.old_rule) : 'default rate'
    const newTxt = entry.new_rule ? formatRuleLabel(entry.new_rule) : 'default rate'
    const product = entry.product_name || 'service'

    let verb = 'updated'
    let what = `${product} rate to ${newTxt}`
    let summary = `Changed from ${oldTxt} to ${newTxt}.`

    if (entry.action === 'assigned') {
        verb = 'assigned'
        what = `${product} at ${entry.new_rule ? newTxt : 'the service default'}`
        summary = `${firstName.value} can now be picked for ${product} at Counter POS.`
    } else if (entry.action === 'override_removed') {
        verb = 'reset'
        what = `${product} back to the service default`
        summary = `Removed the custom ${oldTxt} override.`
    } else if (entry.action === 'unassigned') {
        verb = 'removed'
        what = `${product} from ${firstName.value}`
        summary = `Previously set at ${oldTxt}.`
    } else if (entry.action === 'default_updated') {
        verb = 'changed default rate for'
        what = `${product} to ${newTxt}`
        summary = `Business default moved from ${oldTxt} to ${newTxt}.`
    }

    const notePart = entry.note ? ` Note: "${entry.note}"` : ''

    return {
        id: `rate-${entry.id}`,
        kindGroup: 'rates',
        at: entry.created_at,
        initials: initialsOf(actor),
        tint: '#E8F0FE',
        fg: '#2164F3',
        badgeIcon: meta.icon || 'ri:history-line',
        badgeColor: '#2164F3',
        who: actor,
        whoClickable: false,
        verb,
        what,
        meta: `${summary}${notePart}`,
        reason: '',
        pill: entry.action_label || meta.label || 'Rate change',
        pillBg: '#E8F0FE',
        pillFg: '#1D4ED8',
        searchHaystack: `${actor} ${product} ${oldTxt} ${newTxt} ${entry.note || ''} ${meta.label || ''}`,
        commissionKes: 0,
    }
}

const allEvents = computed(() => {
    if (Array.isArray(props.demoItems)) return props.demoItems
    const mappedJobs = jobs.value.map(buildJobActivityItem)
    const mappedRates = history.value.map(buildRateActivityItem)
    return [...mappedJobs, ...mappedRates]
        .filter((e) => !!e.at)
        .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
})

const jobCount = computed(() => allEvents.value.filter((e) => e.kindGroup === 'jobs').length)
const rateCount = computed(() => allEvents.value.filter((e) => e.kindGroup === 'rates').length)
const totalEarnedKes = computed(() =>
    allEvents.value.reduce((sum, e) => sum + Number(e.commissionKes || 0), 0),
)

const visibleActivityItems = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return allEvents.value.filter((e) => {
        if (categoryFilter.value !== 'all' && e.kindGroup !== categoryFilter.value) return false
        if (!q) return true
        return `${e.who} ${e.verb} ${e.what} ${e.meta} ${e.searchHaystack || ''}`.toLowerCase().includes(q)
    })
})

async function loadAll() {
    if (Array.isArray(props.demoItems) || !props.workerId) return
    loading.value = true
    error.value = ''
    try {
        const today = new Date()
        const from = format(subDays(today, 365), 'yyyy-MM-dd')
        const to = format(today, 'yyyy-MM-dd')
        const [breakdownRes, historyRes] = await Promise.all([
            CommissionsAPI.workerBreakdown(props.workerId, { from, to }),
            CommissionsAPI.history({ worker_id: props.workerId, per_page: 100 }).catch(() => ({ data: { data: [] } })),
        ])
        jobs.value = Array.isArray(breakdownRes.data?.data) ? breakdownRes.data.data : []
        history.value = Array.isArray(historyRes.data?.data) ? historyRes.data.data : []
    } catch (err) {
        console.error('Error loading provider full logs:', err)
        error.value = err.response?.data?.message || 'Could not load full logs right now.'
    } finally {
        loading.value = false
    }
}

watch(() => props.workerId, loadAll, { immediate: true })
</script>
