<template>
    <div class="commission-history-feed">
        <div
            class="d-flex flex-wrap align-items-center justify-content-between gap-2"
            :class="variant === 'table' ? 'card-body border-bottom py-3' : 'mb-3'"
        >
            <div>
                <h6 class="fw-semibold text-dark mb-0">Commission rate history</h6>
                <small class="text-muted">
                    Audit log of agreed rate assignments, overrides, reverts to service default, and default updates.
                </small>
            </div>
            <button type="button" class="btn btn-sm btn-white border" :disabled="loading" @click="load(1)">
                <Icon icon="ri:refresh-line" class="me-1" />Refresh
            </button>
        </div>

        <div v-if="loading && !items.length && variant === 'table'" class="table-responsive">
            <table class="table verticle-middle mb-0 simple-log-table">
                <thead class="table-light text-nowrap">
                    <tr>
                        <th>When</th>
                        <th>Action</th>
                        <th>Service</th>
                        <th>Rate change</th>
                        <th>Changed by &amp; reason</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="n in 4" :key="`chsk-${n}`">
                        <td><SkeletonLoader width="104px" height="12px" custom-radius="4px" /></td>
                        <td><SkeletonLoader width="92px" height="20px" custom-radius="4px" /></td>
                        <td>
                            <SkeletonLoader width="112px" height="13px" custom-radius="4px" class="mb-1" />
                            <SkeletonLoader v-if="!workerId" width="76px" height="10px" custom-radius="4px" />
                        </td>
                        <td><SkeletonLoader width="138px" height="13px" custom-radius="4px" /></td>
                        <td>
                            <SkeletonLoader width="96px" height="12px" custom-radius="4px" class="mb-1" />
                            <SkeletonLoader width="145px" height="10px" custom-radius="4px" />
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div v-else-if="loading && !items.length" class="d-flex flex-column gap-2">
            <div v-for="n in 3" :key="`chtsk-${n}`" class="border rounded-2 p-3 bg-white">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <SkeletonLoader width="90px" height="20px" custom-radius="4px" />
                    <SkeletonLoader width="102px" height="11px" custom-radius="4px" />
                </div>
                <SkeletonLoader width="150px" height="14px" custom-radius="4px" class="mb-2" />
                <div class="d-flex align-items-center gap-2">
                    <SkeletonLoader width="72px" height="18px" custom-radius="4px" />
                    <SkeletonLoader width="82px" height="18px" custom-radius="4px" />
                </div>
            </div>
        </div>

        <div v-else-if="error" class="text-center py-4">
            <p class="text-danger mb-2">{{ error }}</p>
            <button type="button" class="btn btn-sm btn-white border" @click="load(1)">Retry</button>
        </div>

        <div
            v-else-if="!items.length"
            class="text-center text-muted"
            :class="variant === 'table' ? 'card-body p-5' : 'border rounded-2 p-4'"
        >
            <Icon icon="ri:history-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
            <div class="fw-semibold text-dark mb-1">No commission rate changes recorded yet</div>
            <p class="small mb-0">Future rate changes, custom overrides, and service default updates appear here with who changed them and why.</p>
        </div>

        <template v-else-if="variant === 'table'">
            <div class="table-responsive">
                <table class="table table-hover verticle-middle mb-0 simple-log-table">
                    <thead class="table-light text-nowrap">
                        <tr>
                            <th>When</th>
                            <th>Action</th>
                            <th>Service</th>
                            <th>Rate change</th>
                            <th>Changed by &amp; reason</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="c in items" :key="c.id">
                            <td class="text-nowrap">
                                <span class="text-muted small">{{ c.created_at ? formatDateTime(c.created_at) : '—' }}</span>
                            </td>
                            <td>
                                <span
                                    class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                    :style="productTagStyle(actionMeta(c.action).tone)"
                                >
                                    <Icon :icon="actionMeta(c.action).icon" class="font-size-12" />
                                    <span>{{ c.action_label || actionMeta(c.action).label }}</span>
                                </span>
                            </td>
                            <td>
                                <span class="fw-semibold text-dark">{{ c.product_name }}</span>
                                <small v-if="!workerId && c.worker_name" class="text-muted d-block">{{ c.worker_name }}</small>
                            </td>
                            <td class="font-size-13">
                                <template v-if="c.action === 'rate_updated'">
                                    <span class="text-muted text-decoration-line-through">{{ ruleLabel(c.old_rule) }}</span>
                                    <Icon icon="ri:arrow-right-line" class="text-muted mx-1" />
                                    <span class="fw-semibold text-primary">{{ ruleLabel(c.new_rule) }}</span>
                                </template>
                                <template v-else-if="c.action === 'assigned'">
                                    <span class="fw-semibold text-dark">{{ c.new_rule ? ruleLabel(c.new_rule) : 'Service default' }}</span>
                                </template>
                                <template v-else-if="c.action === 'override_removed'">
                                    <span class="text-muted text-decoration-line-through">{{ ruleLabel(c.old_rule) }}</span>
                                    <Icon icon="ri:arrow-right-line" class="text-muted mx-1" />
                                    <span class="fw-semibold text-dark">Service default</span>
                                </template>
                                <template v-else-if="c.action === 'default_updated'">
                                    <span v-if="c.old_rule" class="text-muted text-decoration-line-through">{{ ruleLabel(c.old_rule) }}</span>
                                    <Icon v-if="c.old_rule" icon="ri:arrow-right-line" class="text-muted mx-1" />
                                    <span class="fw-semibold text-dark">{{ c.new_rule ? ruleLabel(c.new_rule) : 'Cleared default' }}</span>
                                </template>
                                <template v-else-if="c.action === 'unassigned'">
                                    <span class="text-muted">Removed<template v-if="c.old_rule"> ({{ ruleLabel(c.old_rule) }})</template></span>
                                </template>
                            </td>
                            <td class="font-size-12 text-muted">
                                <span v-if="c.changed_by" class="text-dark fw-medium">{{ c.changed_by.name }}</span>
                                <span v-if="c.note" class="d-block">“{{ c.note }}”</span>
                                <span v-if="!c.changed_by && !c.note">—</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                <small class="text-muted">Showing {{ items.length }} {{ items.length === 1 ? 'rate change' : 'rate changes' }}</small>
                <button v-if="page < lastPage" type="button" class="btn btn-sm btn-white border" :disabled="loading" @click="load(page + 1)">
                    Load older changes
                </button>
            </div>
        </template>

        <template v-else>
            <div class="border rounded-2 divide-y bg-white">
                <div v-for="(c, idx) in items" :key="c.id" class="p-3" :class="{ 'border-top': idx > 0 }">
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                        <div class="d-flex align-items-center gap-2 flex-wrap">
                            <span
                                class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                :style="productTagStyle(actionMeta(c.action).tone)"
                            >
                                <Icon :icon="actionMeta(c.action).icon" class="font-size-12" />
                                <span>{{ c.action_label || actionMeta(c.action).label }}</span>
                            </span>
                            <span class="fw-semibold text-dark">{{ c.product_name }}</span>
                            <span v-if="!workerId && c.worker_name" class="text-muted font-size-12">· {{ c.worker_name }}</span>
                        </div>
                        <small class="text-muted">{{ c.created_at ? formatDateTime(c.created_at) : '—' }}</small>
                    </div>

                    <div class="font-size-13 text-dark d-flex flex-wrap align-items-center gap-2 mt-1">
                        <template v-if="c.action === 'rate_updated'">
                            <span class="text-muted text-decoration-line-through">{{ ruleLabel(c.old_rule) }}</span>
                            <Icon icon="ri:arrow-right-line" class="text-muted" />
                            <span class="fw-semibold text-primary">{{ ruleLabel(c.new_rule) }}</span>
                        </template>
                        <template v-else-if="c.action === 'assigned'">
                            <span>Starting rate:</span>
                            <span class="fw-semibold text-dark">{{ c.new_rule ? ruleLabel(c.new_rule) : 'Service default' }}</span>
                        </template>
                        <template v-else-if="c.action === 'override_removed'">
                            <span class="text-muted text-decoration-line-through">{{ ruleLabel(c.old_rule) }}</span>
                            <Icon icon="ri:arrow-right-line" class="text-muted" />
                            <span class="fw-semibold text-dark">Service default</span>
                        </template>
                        <template v-else-if="c.action === 'default_updated'">
                            <span v-if="c.old_rule" class="text-muted text-decoration-line-through">{{ ruleLabel(c.old_rule) }}</span>
                            <Icon v-if="c.old_rule" icon="ri:arrow-right-line" class="text-muted" />
                            <span class="fw-semibold text-dark">{{ c.new_rule ? ruleLabel(c.new_rule) : 'Cleared default' }}</span>
                        </template>
                        <template v-else-if="c.action === 'unassigned'">
                            <span class="text-muted">Removed assignment<template v-if="c.old_rule"> (was {{ ruleLabel(c.old_rule) }})</template></span>
                        </template>
                    </div>

                    <div v-if="c.note || c.changed_by" class="font-size-12 text-muted mt-1 d-flex flex-wrap gap-2">
                        <span v-if="c.changed_by"><Icon icon="ri:user-line" class="me-1" />{{ c.changed_by.name }}</span>
                        <span v-if="c.note">· “{{ c.note }}”</span>
                    </div>
                </div>
            </div>

            <div v-if="page < lastPage" class="text-center mt-3">
                <button type="button" class="btn btn-sm btn-white border" :disabled="loading" @click="load(page + 1)">
                    Load older changes
                </button>
            </div>
        </template>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// CommissionHistoryFeed — immutable audit timeline of commission rate changes.
// ---------------------------------------------------------------
import { ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import CommissionsAPI from '@/api/commissions'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import { formatDateTime } from '@/utils/dates'
import { productTagStyle } from '@/pages/Products/helpers/productMeta'
import { formatRuleLabel, HISTORY_ACTION_META } from '../helpers/commissionMeta'

const props = defineProps({
    workerId: { type: String, default: '' },
    productId: { type: String, default: '' },
    variant: { type: String, default: 'timeline' },
})

const items = ref([])
const loading = ref(false)
const error = ref('')
const page = ref(1)
const lastPage = ref(1)

const actionMeta = (action) => HISTORY_ACTION_META[action] || HISTORY_ACTION_META.rate_updated
const ruleLabel = (rule) => formatRuleLabel(rule)

async function load(nextPage = 1) {
    loading.value = true
    error.value = ''
    try {
        const params = { page: nextPage, per_page: 20 }
        if (props.workerId) params.worker_id = props.workerId
        if (props.productId) params.product_id = props.productId
        const { data } = await CommissionsAPI.history(params)
        items.value = nextPage > 1 ? [...items.value, ...(data.data || [])] : (data.data || [])
        page.value = data.meta?.current_page || nextPage
        lastPage.value = data.meta?.last_page || 1
    } catch (err) {
        console.error('Error fetching commission rate history:', err)
        error.value = err.response?.data?.message || 'Could not load rate history.'
    } finally {
        loading.value = false
    }
}

watch(
    () => [props.workerId, props.productId],
    () => load(1),
    { immediate: true },
)

defineExpose({ reload: () => load(1) })
</script>
