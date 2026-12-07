<template>
    <Teleport to="body">
        <Transition name="ps-kyc-modal-fade">
            <div v-if="visible" class="ps-kyc-root">
                <div class="modal-backdrop show ps-kyc-backdrop" @click="close"></div>
                <div
                    class="modal d-block ps-kyc-modal"
                    tabindex="-1"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="psPhoneIdModalTitle"
                    @keydown.esc.prevent="close"
                    @click="close"
                >
                    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" @click.stop>
                        <div class="modal-content ps-kyc-dialog border-0 shadow-lg rounded-3 overflow-hidden">
                            <div class="modal-header bg-white border-bottom px-4 py-3">
                                <div class="d-flex align-items-center gap-2 min-w-0">
                                    <Icon icon="ri:shield-check-line" class="fs-4 flex-shrink-0" style="color: #000000;" />
                                    <div class="min-w-0">
                                        <h5 id="psPhoneIdModalTitle" class="modal-title fw-bold text-dark mb-0 font-size-15 ps-kyc-title">
                                            Verify phone against National ID
                                        </h5>
                                        <div v-if="personName" class="text-muted font-size-12 text-truncate">
                                            {{ personName }}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    class="btn-close ps-kyc-close"
                                    aria-label="Close"
                                    :disabled="modalChecking"
                                    @click="close"
                                ></button>
                            </div>

                            <div class="modal-body ps-kyc-body p-4 d-flex flex-column gap-3">
                                <div class="rounded-2 border p-3" style="background-color: #f8fafc; border-color: #dfe5ee !important;">
                                    <div class="d-flex align-items-start gap-2">
                                        <Icon icon="ri:information-line" class="fs-5 text-primary flex-shrink-0 mt-0.5" />
                                        <div class="font-size-12 text-muted lh-base">
                                            <div class="fw-semibold text-dark font-size-13 mb-1">How the check works</div>
                                            <ul class="mb-0 ps-3 d-flex flex-column gap-1">
                                                <li>
                                                    Confirms with <strong>Safaricom</strong> whether this phone number is registered to the {{ personLabel }}'s National ID.
                                                </li>
                                                <li>
                                                    PaySol stores only the result (<em>Verified</em> or <em>Mismatch</em>), time checked, and Safaricom reference.
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <div class="row g-3">
                                    <div class="col-12 col-sm-6">
                                        <label class="form-label fw-semibold font-size-12 text-dark mb-1" :for="phoneInputId">
                                            Phone number
                                        </label>
                                        <input
                                            :id="phoneInputId"
                                            v-model.trim="draftPhone"
                                            type="tel"
                                            inputmode="tel"
                                            autocomplete="tel"
                                            enterkeyhint="next"
                                            class="form-control ps-kyc-input"
                                            placeholder="0712 345 678"
                                            maxlength="40"
                                            :readonly="!allowPhoneEdit"
                                            :class="{ 'bg-light text-muted': !allowPhoneEdit }"
                                        />
                                    </div>
                                    <div class="col-12 col-sm-6">
                                        <label class="form-label fw-semibold font-size-12 text-dark mb-1 d-inline-flex align-items-center gap-1" :for="idInputId">
                                            <span>National ID</span>
                                            <FieldHelpTip
                                                title="National ID check"
                                                align="right"
                                                text="Sent once to Safaricom to verify phone ownership. Visible to owners and managers only."
                                            />
                                        </label>
                                        <input
                                            :id="idInputId"
                                            v-model.trim="draftIdNumber"
                                            type="text"
                                            inputmode="numeric"
                                            autocomplete="off"
                                            enterkeyhint="done"
                                            class="form-control ps-kyc-input"
                                            placeholder="Enter National ID"
                                            maxlength="40"
                                            :readonly="!allowIdEdit"
                                            :class="{ 'bg-light text-muted': !allowIdEdit }"
                                        />
                                    </div>
                                </div>

                                <PhoneIdVerifyBox
                                    ref="verifyBoxRef"
                                    :phone="draftPhone"
                                    :id-number="draftIdNumber"
                                    :verification="activeVerification"
                                    :subject-type="canWriteToSubject ? subjectType : ''"
                                    :subject-id="canWriteToSubject ? subjectId : ''"
                                    :person-label="personLabel"
                                    :disabled="!canEdit || demoMode"
                                    hide-trigger-button
                                    @verified="onVerified"
                                />
                            </div>

                            <div class="modal-footer bg-white border-top px-4 py-3 d-flex align-items-center justify-content-end gap-2">
                                <button
                                    type="button"
                                    class="btn btn-white ps-kyc-btn"
                                    :disabled="modalChecking"
                                    @click="close"
                                >
                                    Close
                                </button>
                                <button
                                    v-if="canEdit && !demoMode"
                                    type="button"
                                    class="btn ps-kyc-btn d-inline-flex align-items-center justify-content-center gap-1"
                                    :class="modalCanTrigger ? 'btn-primary' : 'btn-outline-secondary'"
                                    :disabled="!modalCanTrigger || modalChecking"
                                    @click="triggerVerifyFromFooter"
                                >
                                    <span v-if="modalChecking" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                    <Icon v-else icon="ri:shield-check-line" />
                                    <span>{{ modalButtonText }}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import FieldHelpTip from '@/components/Guidance/FieldHelpTip.vue'
import PhoneIdVerifyBox from './PhoneIdVerifyBox.vue'

let modalUid = 0

const props = defineProps({
    visible: { type: Boolean, default: false },
    personName: { type: String, default: '' },
    personLabel: { type: String, default: 'person' },
    phone: { type: String, default: '' },
    idNumber: { type: String, default: '' },
    verification: { type: Object, default: null },
    subjectType: { type: String, default: '' },
    subjectId: { type: [String, Number], default: '' },
    canEdit: { type: Boolean, default: true },
    demoMode: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'verified'])

const uid = ++modalUid
const phoneInputId = `ps-kyc-modal-phone-${uid}`
const idInputId = `ps-kyc-modal-id-${uid}`

const draftPhone = ref('')
const draftIdNumber = ref('')
const localVerification = ref(null)
const verifyBoxRef = ref(null)

const modalChecking = computed(() => !!verifyBoxRef.value?.checking)
const modalCanTrigger = computed(() => !!verifyBoxRef.value?.canTrigger)
const modalButtonText = computed(() => {
    if (modalChecking.value) return 'Checking...'
    return verifyBoxRef.value?.resolvedStatus === 'verified' ? 'Re-verify with Safaricom' : 'Verify with Safaricom'
})

function triggerVerifyFromFooter() {
    verifyBoxRef.value?.runVerify?.()
}

watch(
    () => [props.visible, props.phone, props.idNumber],
    ([vis]) => {
        if (vis) {
            draftPhone.value = String(props.phone || '')
            draftIdNumber.value = String(props.idNumber || '')
            localVerification.value = null
        }
    },
    { immediate: true }
)

const activeVerification = computed(() => localVerification.value || props.verification || null)
const allowPhoneEdit = computed(() => props.canEdit && !props.demoMode && (!props.subjectId || !String(props.phone || '').trim()))
const allowIdEdit = computed(() => props.canEdit && !props.demoMode && (!props.subjectId || !String(props.idNumber || '').trim()))

const canWriteToSubject = computed(() => {
    if (!props.subjectType || !props.subjectId) return false
    const origPhone = String(props.phone || '').trim()
    return !origPhone || draftPhone.value.trim() === origPhone
})

function onVerified(payload) {
    localVerification.value = payload.verification || null
    emit('verified', {
        ...payload,
        phone: draftPhone.value.trim(),
        idNumber: draftIdNumber.value.trim(),
    })
}

function close() {
    if (modalChecking.value) return
    emit('close')
}
</script>

<style scoped>
.ps-kyc-root {
    position: relative;
    z-index: 1065;
}

.ps-kyc-backdrop {
    z-index: 1065;
}

.ps-kyc-modal {
    z-index: 1068;
}

.ps-kyc-title {
    letter-spacing: -0.015em;
}

.ps-kyc-body {
    overscroll-behavior: contain;
}

.ps-kyc-input {
    font-size: 0.875rem;
}

.ps-kyc-close {
    touch-action: manipulation;
    transition: transform 120ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-kyc-close:active:not(:disabled) {
    transform: scale(0.92);
}

.ps-kyc-btn {
    touch-action: manipulation;
    transition: transform 120ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms ease;
}

.ps-kyc-btn:active:not(:disabled) {
    transform: scale(0.97);
}

@media (pointer: coarse) {
    .ps-kyc-input {
        font-size: 16px;
        min-height: 44px;
    }
    .ps-kyc-btn {
        min-height: 44px;
        padding-inline: 1rem;
    }
    .ps-kyc-close {
        min-width: 44px;
        min-height: 44px;
    }
}

.ps-kyc-modal-fade-enter-active .ps-kyc-backdrop {
    transition: opacity 200ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-kyc-modal-fade-leave-active .ps-kyc-backdrop {
    transition: opacity 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-kyc-modal-fade-enter-active .ps-kyc-dialog {
    transition: opacity 220ms cubic-bezier(0.23, 1, 0.32, 1),
        transform 220ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-kyc-modal-fade-leave-active .ps-kyc-dialog {
    transition: opacity 150ms cubic-bezier(0.23, 1, 0.32, 1),
        transform 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-kyc-modal-fade-enter-active,
.ps-kyc-modal-fade-leave-active {
    transition: opacity 220ms linear;
}

.ps-kyc-modal-fade-enter-from .ps-kyc-backdrop,
.ps-kyc-modal-fade-leave-to .ps-kyc-backdrop {
    opacity: 0;
}

.ps-kyc-modal-fade-enter-from .ps-kyc-dialog,
.ps-kyc-modal-fade-leave-to .ps-kyc-dialog {
    opacity: 0;
    transform: translateY(10px) scale(0.96);
}

@media (prefers-reduced-motion: reduce) {
    .ps-kyc-modal-fade-enter-active .ps-kyc-dialog,
    .ps-kyc-modal-fade-leave-active .ps-kyc-dialog,
    .ps-kyc-close,
    .ps-kyc-btn {
        transition-property: opacity;
        transform: none !important;
    }
    .ps-kyc-modal-fade-enter-from .ps-kyc-dialog,
    .ps-kyc-modal-fade-leave-to .ps-kyc-dialog {
        transform: none;
    }
}
</style>
