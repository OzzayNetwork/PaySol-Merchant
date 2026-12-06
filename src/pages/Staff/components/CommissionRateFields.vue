<template>
    <div class="commission-rate-fields">
        <!-- Rule source selector -->
        <label class="form-label fw-semibold text-dark mb-2">Commission arrangement</label>
        <div class="d-flex flex-column gap-2 mb-3">
            <label
                class="border rounded-2 p-3 d-flex align-items-start gap-2 cursor-pointer mb-0"
                :class="local.mode === 'custom' ? 'border-primary bg-primary bg-soft bg-opacity-10' : 'bg-white'"
            >
                <input
                    v-model="local.mode"
                    type="radio"
                    value="custom"
                    class="form-check-input mt-1 flex-shrink-0"
                    :disabled="disabled"
                    @change="emitUpdate"
                />
                <div class="min-w-0">
                    <div class="fw-semibold text-dark">Custom rate for this staff member</div>
                    <small class="text-muted">Sets a specific agreed cut (flat KES or %) that overrides the service default.</small>
                </div>
            </label>

            <label
                class="border rounded-2 p-3 d-flex align-items-start gap-2 cursor-pointer mb-0"
                :class="local.mode === 'default' ? 'border-primary bg-primary bg-soft bg-opacity-10' : 'bg-white'"
            >
                <input
                    v-model="local.mode"
                    type="radio"
                    value="default"
                    class="form-check-input mt-1 flex-shrink-0"
                    :disabled="disabled"
                    @change="emitUpdate"
                />
                <div class="min-w-0">
                    <div class="fw-semibold text-dark">Use service default rate</div>
                    <small class="text-muted">
                        Tracks the standard rate configured on the service
                        <template v-if="defaultRule?.type">({{ formatRuleLabel(defaultRule) }})</template>.
                    </small>
                </div>
            </label>

            <label
                v-if="allowUnassign"
                class="border rounded-2 p-2 px-3 d-flex align-items-center gap-2 cursor-pointer mb-0"
                :class="local.mode === 'unassign' ? 'border-danger bg-danger-subtle' : 'bg-white'"
            >
                <input
                    v-model="local.mode"
                    type="radio"
                    value="unassign"
                    class="form-check-input mt-0 flex-shrink-0"
                    :disabled="disabled"
                    @change="emitUpdate"
                />
                <span class="fw-medium text-danger font-size-13">Remove this service from their assigned list</span>
            </label>
        </div>

        <!-- Custom rate controls -->
        <div v-if="local.mode === 'custom'" class="border rounded-2 p-3 bg-light bg-opacity-50 mb-3">
            <div class="row g-2 align-items-end">
                <div class="col-12 col-sm-4">
                    <label class="form-label font-size-12 fw-medium">Cut type</label>
                    <div class="btn-group w-100" role="group" aria-label="Commission type">
                        <button
                            type="button"
                            class="btn btn-sm"
                            :class="local.type === 'fixed_kes' ? 'btn-primary' : 'btn-white border text-muted'"
                            :disabled="disabled"
                            @click="setType('fixed_kes')"
                        >KSh</button>
                        <button
                            type="button"
                            class="btn btn-sm"
                            :class="local.type === 'percent' ? 'btn-primary' : 'btn-white border text-muted'"
                            :disabled="disabled"
                            @click="setType('percent')"
                        >%</button>
                    </div>
                </div>

                <div class="col-6 col-sm-4">
                    <label class="form-label font-size-12 fw-medium" for="crfValueInput">
                        {{ local.type === 'fixed_kes' ? 'Amount (KES)' : 'Percent (%)' }}
                    </label>
                    <input
                        id="crfValueInput"
                        v-model="local.value"
                        type="number"
                        min="0"
                        :max="local.type === 'percent' ? 100 : 9999999"
                        step="0.01"
                        class="form-control form-control-sm"
                        :class="{ 'is-invalid': Boolean(valueError) }"
                        :placeholder="local.type === 'percent' ? 'e.g. 40' : 'e.g. 250'"
                        :disabled="disabled"
                        @input="emitUpdate"
                    />
                </div>

                <div class="col-6 col-sm-4">
                    <label class="form-label font-size-12 fw-medium" for="crfBasisSelect">Calculated on</label>
                    <select
                        v-if="local.type === 'percent'"
                        id="crfBasisSelect"
                        v-model="local.basis"
                        class="form-select form-select-sm"
                        :disabled="disabled"
                        @change="emitUpdate"
                    >
                        <option value="excl_vat">Without VAT</option>
                        <option value="incl_vat">With VAT</option>
                    </select>
                    <div v-else class="form-control form-control-sm bg-light text-muted">Fixed per job</div>
                </div>
            </div>

            <div v-if="valueError" class="text-danger font-size-12 mt-1">{{ valueError }}</div>

            <div v-if="estimatedKes !== null" class="d-flex align-items-center gap-1 font-size-12 text-success mt-2 pt-2 border-top">
                <Icon icon="ri:calculator-line" class="flex-shrink-0" />
                <span>
                    Estimated payout: <strong>{{ formatKES(estimatedKes) }}</strong> per service
                    <template v-if="servicePrice != null">(on {{ formatKES(servicePrice, { decimals: 0 }) }} price)</template>
                </span>
            </div>
        </div>

        <!-- Optional change note for audit trail -->
        <div v-if="showNote">
            <label class="form-label font-size-13 fw-medium" for="crfNoteInput">
                Reason for change <small class="text-muted fw-normal">(optional — saved in rate history)</small>
            </label>
            <input
                id="crfNoteInput"
                v-model.trim="local.note"
                type="text"
                maxlength="255"
                class="form-control"
                placeholder="e.g. Senior barber rate, Agreed trial commission"
                :disabled="disabled"
                @input="emitUpdate"
            />
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// CommissionRateFields — reusable controls for choosing Default vs
// Custom (flat KES / %) commission and an optional audit history note.
// ---------------------------------------------------------------
import { reactive, computed, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { formatKES } from '@/utils/currency'
import { formatRuleLabel, estimateRulePayout } from '../helpers/commissionMeta'

const props = defineProps({
    modelValue: {
        type: Object,
        default: () => ({ mode: 'custom', type: 'fixed_kes', value: '', basis: 'incl_vat', note: '' }),
    },
    defaultRule: { type: Object, default: null },
    servicePrice: { type: Number, default: null },
    vatType: { type: String, default: 'standard_16' },
    allowUnassign: { type: Boolean, default: false },
    showNote: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    valueError: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

const local = reactive({
    mode: props.modelValue?.mode || 'custom',
    type: props.modelValue?.type || 'fixed_kes',
    value: props.modelValue?.value ?? '',
    basis: props.modelValue?.basis || 'incl_vat',
    note: props.modelValue?.note || '',
})

watch(
    () => props.modelValue,
    (next) => {
        if (!next) return
        local.mode = next.mode || 'custom'
        local.type = next.type || 'fixed_kes'
        local.value = next.value ?? ''
        local.basis = next.basis || 'incl_vat'
        local.note = next.note || ''
    },
    { deep: true },
)

const estimatedKes = computed(() => {
    if (local.mode !== 'custom' || String(local.value).trim() === '') return null
    const val = Number(local.value)
    if (Number.isNaN(val) || val < 0) return null
    return estimateRulePayout({ type: local.type, value: val, basis: local.basis }, props.servicePrice, props.vatType)
})

function setType(type) {
    local.type = type
    emitUpdate()
}

function emitUpdate() {
    emit('update:modelValue', {
        mode: local.mode,
        type: local.type,
        value: local.value,
        basis: local.basis,
        note: local.note,
    })
}
</script>
