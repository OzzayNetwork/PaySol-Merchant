<template>
    <div
        id="commissionRateEditorModal"
        ref="modalEl"
        class="modal fade"
        tabindex="-1"
        aria-labelledby="commissionRateEditorLabel"
        aria-hidden="true"
    >
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 id="commissionRateEditorLabel" class="modal-title fw-bold text-dark mb-0">
                            {{ target?.productId ? 'Update commission rate' : 'Assign service & commission' }}
                        </h5>
                        <small v-if="target?.workerName" class="text-muted">
                            {{ target.workerName }}<template v-if="target.jobTitle"> · {{ target.jobTitle }}</template>
                        </small>
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>

                <form @submit.prevent="save">
                    <div class="modal-body">
                        <!-- Role-based lock message -->
                        <div v-if="!canManageRates" class="alert alert-warning d-flex align-items-center gap-2 mb-3">
                            <Icon icon="ri:lock-line" class="fs-5 flex-shrink-0" />
                            <span>Only owners and managers can change staff commission rates.</span>
                        </div>

                        <!-- Service picker (when assigning a service without pre-selecting one) -->
                        <div v-if="needsServicePicker" class="mb-3">
                            <label class="form-label fw-semibold">Service</label>
                            <SelectSearchBox
                                v-model="selectedProductId"
                                :options="servicePickerOptions"
                                placeholder="Pick a service…"
                                input-class="form-control form-select"
                            />
                        </div>
                        <div v-else-if="activeServiceName" class="border rounded-2 p-2 px-3 bg-light mb-3 d-flex align-items-center justify-content-between gap-2">
                            <div>
                                <div class="fw-semibold text-dark">{{ activeServiceName }}</div>
                                <small class="text-muted">
                                    Price: {{ activeServicePrice != null ? formatKES(activeServicePrice, { decimals: 0 }) : '—' }}
                                    <template v-if="target?.currentRule"> · Current: <strong>{{ target.currentRule }}</strong></template>
                                </small>
                            </div>
                        </div>

                        <CommissionRateFields
                            v-model="form"
                            :default-rule="activeDefaultRule"
                            :service-price="activeServicePrice"
                            :vat-type="activeVatType"
                            :allow-unassign="Boolean(target?.assigned && target?.productId)"
                            :disabled="!canManageRates || saving"
                            :value-error="fieldError"
                        />

                        <div v-if="serverError" class="text-danger font-size-13 mt-2">{{ serverError }}</div>
                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn btn-white border" :disabled="saving" @click="close">Cancel</button>
                        <button
                            type="submit"
                            class="btn btn-primary"
                            :disabled="!canManageRates || saving || (needsServicePicker && !selectedProductId)"
                        >
                            <i v-if="saving" class="bx bx-loader bx-spin me-1"></i>
                            <span>{{ form.mode === 'unassign' ? 'Remove service' : 'Save rate' }}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// CommissionRateEditorModal — reusable role-guarded modal for assigning
// or changing a staff member's commission cut (logs rate history).
// ---------------------------------------------------------------
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { Icon } from '@iconify/vue'
import CommissionsAPI from '@/api/commissions'
import SelectSearchBox from '@/components/SelectSearchBox.vue'
import CommissionRateFields from './CommissionRateFields.vue'
import { useAuthStore } from '@/stores/auth'
import { formatKES } from '@/utils/currency'

const props = defineProps({
    servicesCatalog: { type: Array, default: () => [] },
    demoMode: { type: Boolean, default: false },
})

const emit = defineEmits(['saved', 'demo-saved'])

const authStore = useAuthStore()
const modalEl = ref(null)
const target = ref(null)
const selectedProductId = ref('')
const saving = ref(false)
const fieldError = ref('')
const serverError = ref('')

const form = ref({
    mode: 'custom',
    type: 'fixed_kes',
    value: '',
    basis: 'incl_vat',
    note: '',
})

const canManageRates = computed(() => props.demoMode || authStore.hasRole(['owner', 'manager']))
const needsServicePicker = computed(() => Boolean(target.value && !target.value.productId))

const matchedService = computed(() => {
    const pid = target.value?.productId || selectedProductId.value
    return props.servicesCatalog.find((s) => s.id === pid) || null
})

const activeServiceName = computed(() => target.value?.productName || matchedService.value?.name || '')
const activeServicePrice = computed(() => target.value?.sellingPrice ?? matchedService.value?.selling_price ?? null)
const activeVatType = computed(() => target.value?.vatType || matchedService.value?.vat_type || 'standard_16')
const activeDefaultRule = computed(() => target.value?.defaultRule || matchedService.value?.default_rule || null)

const servicePickerOptions = computed(() =>
    props.servicesCatalog.map((s) => ({
        value: s.id,
        label: `${s.name} (${s.selling_price != null ? formatKES(s.selling_price, { decimals: 0 }) : '—'})`,
    })),
)

function modalInstance() {
    return modalEl.value ? window.bootstrap?.Modal?.getOrCreateInstance(modalEl.value) : null
}

function cleanupBackdrop() {
    document.body.classList.remove('modal-open')
    document.body.style.removeProperty('overflow')
    document.body.style.removeProperty('padding-right')
    document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove())
}

function open(row) {
    target.value = { ...row }
    selectedProductId.value = row.productId || ''
    fieldError.value = ''
    serverError.value = ''

    const hasCustom = row.source === 'override' && row.type && row.value != null
    form.value = {
        mode: hasCustom ? 'custom' : (row.assigned && row.source === 'default' ? 'default' : 'custom'),
        type: row.type || activeDefaultRule.value?.type || 'fixed_kes',
        value: hasCustom ? String(row.value) : '',
        basis: row.basis || activeDefaultRule.value?.basis || 'incl_vat',
        note: '',
    }

    modalInstance()?.show()
}

function close() {
    modalInstance()?.hide()
}

async function save() {
    if (!canManageRates.value) return
    fieldError.value = ''
    serverError.value = ''

    const productId = target.value?.productId || selectedProductId.value
    if (!productId) {
        serverError.value = 'Please choose a service first.'
        return
    }

    const payload = {
        worker_id: target.value.workerId,
        product_id: productId,
        mode: form.value.mode,
        note: form.value.note || null,
    }

    if (form.value.mode === 'custom') {
        const raw = String(form.value.value ?? '').trim()
        const num = Number(raw)
        if (raw === '' || Number.isNaN(num) || num < 0) {
            fieldError.value = 'Enter a valid commission amount.'
            return
        }
        if (form.value.type === 'percent' && num > 100) {
            fieldError.value = 'Percentage cannot exceed 100%.'
            return
        }
        payload.commission = {
            type: form.value.type,
            value: num,
            basis: form.value.type === 'percent' ? form.value.basis : 'incl_vat',
        }
    }

    if (props.demoMode) {
        emit('demo-saved', payload)
        close()
        return
    }

    saving.value = true
    try {
        const { data } = await CommissionsAPI.saveRate(payload)
        close()
        emit('saved', data.data || payload)
    } catch (err) {
        console.error('Error updating commission rate:', err)
        serverError.value = err.response?.data?.message || 'Could not update commission rate.'
    } finally {
        saving.value = false
    }
}

onMounted(() => {
    modalEl.value?.addEventListener('hidden.bs.modal', cleanupBackdrop)
})

onBeforeUnmount(() => {
    modalEl.value?.removeEventListener('hidden.bs.modal', cleanupBackdrop)
})

defineExpose({ open, close })
</script>
