<template>
    <!-- Reusable Safaricom Phone <-> National ID KYC verification panel -->
    <div
        class="ps-kyc-panel rounded-2 border"
        :class="compact ? 'p-2 p-sm-3' : 'p-3'"
        style="border-color: #dbe2ea !important; background-color: #f8fafc;"
    >
        <div class="d-flex align-items-center justify-content-between gap-2 flex-wrap">
            <div class="d-flex align-items-center gap-2 min-w-0">
                <span
                    class="d-inline-flex align-items-center justify-content-center rounded-2 bg-white border flex-shrink-0"
                    style="width: 30px; height: 30px; border-color: #dfe5ee !important;"
                >
                    <Icon :icon="statusUi.icon" class="fs-5" :class="statusUi.iconClass" />
                </span>
                <div class="min-w-0">
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <span class="fw-semibold font-size-13 text-dark">Safaricom check status</span>
                        <span class="badge font-size-11" :class="statusUi.badgeClass">{{ statusUi.label }}</span>
                    </div>
                    <div v-if="statusLine" class="text-muted font-size-12 lh-sm mt-0.5">
                        {{ statusLine }}
                    </div>
                </div>
            </div>

            <button
                v-if="!disabled && !hideTriggerButton"
                type="button"
                class="btn btn-sm ps-kyc-press d-inline-flex align-items-center gap-1 flex-shrink-0"
                :class="canTrigger ? 'btn-primary' : 'btn-outline-secondary'"
                :disabled="!canTrigger || checking"
                @click="runVerify"
            >
                <span v-if="checking" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <Icon v-else icon="ri:shield-check-line" class="font-size-14" />
                <span>{{ checking ? 'Checking...' : (resolvedStatus === 'verified' ? 'Re-verify' : 'Verify with Safaricom') }}</span>
            </button>
        </div>

        <div v-if="!disabled" class="mt-2 pt-2 border-top d-flex flex-column gap-2" style="border-color: #e2e8f0 !important;">
            <label
                :for="consentId"
                class="ps-kyc-consent-card rounded-2 border p-2 px-3 mb-0 d-flex align-items-start gap-2"
                :class="{
                    'is-checked': consent,
                    'is-disabled': checking,
                }"
            >
                <input
                    :id="consentId"
                    v-model="consent"
                    class="form-check-input flex-shrink-0 mt-1"
                    type="checkbox"
                    :disabled="checking"
                />
                <span class="font-size-12 lh-base text-dark">
                    I confirm the {{ personLabel }} agreed to let PaySol check this phone number against their National ID with Safaricom.
                </span>
            </label>

            <div v-if="nextStepHint" class="font-size-12 text-muted d-flex align-items-center gap-1 px-1">
                <Icon icon="ri:arrow-right-circle-line" class="font-size-14 text-primary flex-shrink-0" />
                <span>{{ nextStepHint }}</span>
            </div>
        </div>

        <Transition name="ps-kyc-banner">
            <div
                v-if="feedback"
                class="mt-2 px-3 py-2 rounded-2 font-size-12 d-flex align-items-start gap-2"
                :class="feedbackClass"
                role="status"
            >
                <Icon :icon="feedbackIcon" class="fs-5 flex-shrink-0 mt-0.5" />
                <span>{{ feedback.text }}</span>
            </div>
        </Transition>
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import IdentityAPI, { getPhoneIdStatusMeta } from '@/api/identity'
import { smartDate } from '@/utils/dates'

let uidCounter = 0

const props = defineProps({
    phone: { type: String, default: '' },
    idNumber: { type: String, default: '' },
    verification: { type: Object, default: null },
    subjectType: { type: String, default: '' },
    subjectId: { type: [String, Number], default: '' },
    personLabel: { type: String, default: 'person' },
    disabled: { type: Boolean, default: false },
    compact: { type: Boolean, default: false },
    hideTriggerButton: { type: Boolean, default: false },
})

const emit = defineEmits(['verified'])

const consentId = `ps-kyc-consent-${++uidCounter}`
const consent = ref(false)
const checking = ref(false)
const localVerification = ref(null)
const feedback = ref(null)

watch(() => [props.phone, props.idNumber], () => {
    feedback.value = null
    if (!props.subjectId) {
        localVerification.value = null
    }
})

watch(() => props.verification, (next) => {
    if (next) localVerification.value = null
})

const effectiveVerification = computed(() => localVerification.value || props.verification || null)
const resolvedStatus = computed(() => effectiveVerification.value?.status || 'unverified')

const hasPhone = computed(() => String(props.phone || '').replace(/\s+/g, '').length >= 9)
const hasIdNumber = computed(() => String(props.idNumber || '').trim().length >= 4)
const hasInputs = computed(() => hasPhone.value && hasIdNumber.value)

const canTrigger = computed(() => hasInputs.value && consent.value && !props.disabled)
const statusUi = computed(() => getPhoneIdStatusMeta(effectiveVerification.value))

const nextStepHint = computed(() => {
    if (checking.value) return ''
    if (!hasPhone.value && !hasIdNumber.value) return 'Enter a Kenyan phone number and National ID above to continue.'
    if (!hasPhone.value) return 'Enter a valid Kenyan phone number (07XX or 01XX) above.'
    if (!hasIdNumber.value) return 'Enter their National ID number above.'
    if (!consent.value) return 'Tick the consent box above to enable verification.'
    return ''
})

const statusLine = computed(() => {
    const v = effectiveVerification.value
    if (!v || v.status === 'unverified') return 'Optional check confirming this phone belongs to their National ID.'
    const parts = []
    if (v.verified_at) parts.push(`Checked ${smartDate(v.verified_at)}`)
    if (v.reference) parts.push(`Ref: ${v.reference}`)
    if (!parts.length && v.message) parts.push(v.message)
    return parts.join(' · ')
})

const feedbackClass = computed(() => {
    if (!feedback.value) return ''
    if (feedback.value.tone === 'success') return 'bg-success-subtle text-success border border-success-subtle'
    if (feedback.value.tone === 'danger') return 'bg-danger-subtle text-danger border border-danger-subtle'
    return 'bg-warning-subtle text-warning border border-warning-subtle'
})

const feedbackIcon = computed(() => {
    if (!feedback.value) return 'ri:information-line'
    if (feedback.value.tone === 'success') return 'ri:checkbox-circle-fill'
    if (feedback.value.tone === 'danger') return 'ri:close-circle-fill'
    return 'ri:error-warning-line'
})

async function runVerify() {
    if (!canTrigger.value || checking.value) return
    checking.value = true
    feedback.value = null

    try {
        const body = {
            phone: String(props.phone || '').trim(),
            id_number: String(props.idNumber || '').trim(),
            consent: true,
        }
        if (props.subjectType && props.subjectId) {
            body.subject_type = props.subjectType
            body.subject_id = String(props.subjectId)
        }

        const { data } = await IdentityAPI.verifyPhoneId(body)
        const result = data?.data || {}
        const verification = data?.verification || {
            status: result.status || 'unverified',
            verified_at: result.checked_at || new Date().toISOString(),
            reference: result.reference_id || null,
            message: result.message || null,
        }

        localVerification.value = verification
        feedback.value = {
            tone: result.matched ? 'success' : (result.status === 'mismatch' ? 'danger' : 'warning'),
            text: result.message || (result.matched ? 'Phone number matches National ID.' : 'Details did not match.'),
        }

        emit('verified', {
            verification,
            verificationToken: result.verification_token || null,
            result,
        })
    } catch (err) {
        const msg = err.response?.data?.message || 'Could not complete Safaricom verification right now.'
        feedback.value = {
            tone: err.response?.status === 422 ? 'warning' : 'danger',
            text: msg,
        }
    } finally {
        checking.value = false
    }
}

defineExpose({
    runVerify,
    checking,
    canTrigger,
    resolvedStatus,
})
</script>

<style scoped>
.ps-kyc-consent-card {
    background-color: #ffffff;
    border-color: #dbe2ea !important;
    min-height: 44px;
    cursor: pointer;
    touch-action: manipulation;
    transition: border-color 150ms cubic-bezier(0.23, 1, 0.32, 1),
        background-color 150ms cubic-bezier(0.23, 1, 0.32, 1),
        transform 120ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-kyc-consent-card.is-checked {
    border-color: rgba(85, 110, 230, 0.45) !important;
    background-color: rgba(85, 110, 230, 0.05);
}

.ps-kyc-consent-card.is-disabled {
    opacity: 0.65;
    cursor: not-allowed;
}

.ps-kyc-consent-card:not(.is-disabled):active {
    transform: scale(0.99);
}

.ps-kyc-press {
    touch-action: manipulation;
    transition: transform 120ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms ease;
}

.ps-kyc-press:not(:disabled):active {
    transform: scale(0.97);
}

.ps-kyc-banner-enter-active,
.ps-kyc-banner-leave-active {
    transition: opacity 180ms cubic-bezier(0.23, 1, 0.32, 1),
        transform 180ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-kyc-banner-enter-from,
.ps-kyc-banner-leave-to {
    opacity: 0;
    transform: translateY(-4px);
}

@media (prefers-reduced-motion: reduce) {
    .ps-kyc-consent-card,
    .ps-kyc-press,
    .ps-kyc-banner-enter-active,
    .ps-kyc-banner-leave-active {
        transition-property: opacity;
        transform: none !important;
    }
    .ps-kyc-banner-enter-from,
    .ps-kyc-banner-leave-to {
        transform: none;
    }
}
</style>
