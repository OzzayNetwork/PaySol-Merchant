<template>
    <div class="modal fade" :id="id" tabindex="-1" aria-hidden="true" :aria-labelledby="`${id}Title`">
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down">
            <div class="modal-content">
                <div class="modal-header border-bottom-0 pb-2">
                    <div class="d-flex align-items-center gap-2 min-w-0">
                        <span
                            class="upgrade-crown-badge"
                            :style="seatUsage?.plan?.color ? { color: seatUsage.plan.color, backgroundColor: `${seatUsage.plan.color}1A`, borderColor: `${seatUsage.plan.color}66` } : undefined"
                        >
                            <Icon :icon="planIcon(seatUsage?.plan, true)" />
                        </span>
                        <div class="min-w-0">
                            <h5 class="modal-title mb-0" :id="`${id}Title`">Unlock more staff logins</h5>
                            <small class="text-muted d-block text-truncate" v-if="seatSummaryText">{{ seatSummaryText }}</small>
                        </div>
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>

                <div class="modal-body pt-2">
                    <div class="upgrade-why-strip mb-3">
                        <div class="fw-semibold text-dark mb-1">
                            Grow {{ businessName }} without sharing logins
                        </div>
                        <div class="row g-2 font-size-13 text-muted">
                            <div class="col-sm-6 d-flex align-items-start gap-2">
                                <Icon icon="ri:shield-user-line" class="text-primary flex-shrink-0 mt-1" />
                                <span>Give each cashier, waiter, or manager their own PIN and login</span>
                            </div>
                            <div class="col-sm-6 d-flex align-items-start gap-2">
                                <Icon icon="ri:store-2-line" class="text-primary flex-shrink-0 mt-1" />
                                <span>Track every sale, void, and shift cleanly by branch</span>
                            </div>
                        </div>
                    </div>

                    <div v-if="upgradePlans.length" class="row g-2 g-md-3 mb-3">
                        <div v-for="plan in upgradePlans" :key="plan.key" class="col-md-4">
                            <button
                                type="button"
                                class="upgrade-plan-card w-100 text-start"
                                :class="{
                                    'is-selected': selectedPlanKey === plan.key,
                                    'is-recommended': plan.key === recommendedKey,
                                }"
                                @click="selectedPlanKey = plan.key"
                            >
                                <div class="d-flex align-items-start gap-3 mb-2">
                                    <span
                                        class="plan-icon"
                                        :style="plan.color ? { color: plan.color, backgroundColor: `${plan.color}1F` } : undefined"
                                    >
                                        <Icon :icon="planIcon(plan, selectedPlanKey === plan.key)" />
                                    </span>
                                    <div class="flex-grow-1 min-w-0">
                                        <div class="fw-semibold text-dark">{{ plan.name }}</div>
                                        <span v-if="plan.key === recommendedKey" class="upgrade-rec-tag mt-1">Recommended</span>
                                    </div>
                                </div>
                                <div class="font-size-16 fw-bold text-primary mb-2">
                                    {{ plan.price_label || 'Custom pricing' }}
                                </div>
                                <ul class="list-unstyled mb-0 font-size-12 text-muted d-flex flex-column gap-1">
                                    <li class="d-flex align-items-center gap-1">
                                        <Icon icon="ri:check-line" class="text-success flex-shrink-0" />
                                        <span>{{ plan.user_limit == null ? 'Unlimited staff logins' : `Up to ${plan.user_limit} staff logins` }}</span>
                                    </li>
                                    <li class="d-flex align-items-center gap-1">
                                        <Icon icon="ri:check-line" class="text-success flex-shrink-0" />
                                        <span>{{ plan.branch_limit == null ? 'Unlimited branches' : `Up to ${plan.branch_limit} ${plan.branch_limit === 1 ? 'branch' : 'branches'}` }}</span>
                                    </li>
                                    <li class="d-flex align-items-center gap-1">
                                        <Icon icon="ri:check-line" class="text-success flex-shrink-0" />
                                        <span>Unlimited commission workers</span>
                                    </li>
                                </ul>
                            </button>
                        </div>
                    </div>

                    <div v-if="canFallbackToWorker" class="worker-fallback-box">
                        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                            <div class="min-w-0">
                                <div class="fw-semibold text-dark font-size-13">
                                    Does {{ pendingName || 'this person' }} only perform services?
                                </div>
                                <div class="font-size-12 text-muted">
                                    Add them as a service provider without a login — <strong>free and unlimited</strong> on every plan.
                                </div>
                            </div>
                            <button type="button" class="btn btn-sm btn-soft-secondary flex-shrink-0" @click="chooseWorkerFallback">
                                <Icon icon="ri:tools-line" class="me-1" /> Add without login
                            </button>
                        </div>
                    </div>
                </div>

                <div class="modal-footer border-top d-flex flex-wrap justify-content-between gap-2">
                    <button type="button" class="btn btn-white waves-effect" data-bs-dismiss="modal">Not now</button>
                    <div class="d-flex flex-wrap gap-2">
                        <button type="button" class="btn btn-soft-primary waves-effect" @click="copyRequest">
                            <Icon :icon="copied ? 'ri:check-line' : 'ri:file-copy-line'" class="me-1" />
                            {{ copied ? 'Request copied' : 'Copy upgrade details' }}
                        </button>
                        <a :href="mailtoHref" class="btn btn-primary waves-effect waves-light">
                            <Icon icon="ri:mail-send-line" class="me-1" /> Request {{ selectedPlan?.name || 'Plan' }} upgrade
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { Icon } from '@iconify/vue'
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { planIcon } from '../helpers/staffMeta'

const props = defineProps({
    id: { type: String, default: 'staffPlanUpgradeModal' },
    seatUsage: { type: Object, default: null },
    pendingName: { type: String, default: '' },
    canFallbackToWorker: { type: Boolean, default: false },
})

const emit = defineEmits(['switch-to-worker', 'copied'])

const authStore = useAuthStore()
const selectedPlanKey = ref('')
const copied = ref(false)
let copyTimer = null

const businessName = computed(() => authStore.tenant?.name || 'your business')
const businessCode = computed(() => authStore.tenant?.human_code || '')

const seatSummaryText = computed(() => {
    const s = props.seatUsage
    if (!s || s.unlimited || s.limit == null) return ''
    const planName = s.plan?.name ? `${s.plan.name} plan` : 'current plan'
    return `${s.used} of ${s.limit} login ${s.limit === 1 ? 'seat' : 'seats'} used on ${planName}`
})

const upgradePlans = computed(() => {
    const plans = props.seatUsage?.plans || []
    const currentLimit = props.seatUsage?.limit
    const higher = plans.filter((p) => !p.is_current && (currentLimit == null || p.user_limit == null || p.user_limit > currentLimit))
    return higher.length ? higher : plans.filter((p) => !p.is_current)
})

const recommendedKey = computed(() => props.seatUsage?.next_plan?.key || upgradePlans.value[0]?.key || '')

const selectedPlan = computed(() => upgradePlans.value.find((p) => p.key === selectedPlanKey.value) || upgradePlans.value[0] || null)

watch(
    () => [props.seatUsage, upgradePlans.value],
    () => {
        if (!selectedPlanKey.value || !upgradePlans.value.some((p) => p.key === selectedPlanKey.value)) {
            selectedPlanKey.value = recommendedKey.value
        }
    },
    { immediate: true }
)

const requestSummaryText = computed(() => {
    const planLabel = selectedPlan.value ? `${selectedPlan.value.name} (${selectedPlan.value.price_label || 'custom'})` : 'Higher team plan'
    const currentLabel = props.seatUsage?.plan?.name || 'Current plan'
    const codePart = businessCode.value ? ` (${businessCode.value})` : ''
    return `Hello PaySol Support, please upgrade ${businessName.value}${codePart} from ${currentLabel} to ${planLabel} so we can add more staff logins.`
})

const mailtoHref = computed(() => {
    const subject = encodeURIComponent(`Plan upgrade request — ${businessName.value}`)
    const body = encodeURIComponent(requestSummaryText.value)
    return `mailto:support@paysol.co.ke?subject=${subject}&body=${body}`
})

function modal() {
    const el = document.getElementById(props.id)
    return el ? window.bootstrap?.Modal.getOrCreateInstance(el) : null
}

function open() {
    copied.value = false
    if (!selectedPlanKey.value) selectedPlanKey.value = recommendedKey.value
    modal()?.show()
}

function close() {
    modal()?.hide()
}

function chooseWorkerFallback() {
    close()
    emit('switch-to-worker')
}

async function copyRequest() {
    try {
        await navigator.clipboard.writeText(requestSummaryText.value)
        copied.value = true
        if (copyTimer) clearTimeout(copyTimer)
        copyTimer = setTimeout(() => { copied.value = false }, 2500)
        emit('copied', 'Upgrade request copied — send it to support@paysol.co.ke or PaySol support.')
    } catch {
        emit('copied', requestSummaryText.value)
    }
}

defineExpose({ open, close })
</script>

<style scoped>
:deep(.modal-content),
.modal-content {
    box-shadow: none !important;
    border: 1px solid #cbd5e1;
}

.upgrade-crown-badge {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #fef3c7;
    color: #92400e;
    border: 1px solid #f59e0b;
    font-size: 18px;
    flex-shrink: 0;
}

.upgrade-why-strip {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 0.85rem 1rem;
}

.upgrade-plan-card {
    background: #fff;
    border: 1.5px solid var(--bs-border-color, #dee2e6);
    border-radius: 10px;
    padding: 0.9rem;
    height: 100%;
    box-shadow: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
}

.upgrade-plan-card:hover {
    border-color: #93c5fd;
    background: #f8fbff;
}

.upgrade-plan-card.is-selected {
    border: 2px solid #2164f3;
    background: rgba(33, 100, 243, 0.04);
}

.plan-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    background: rgba(33, 100, 243, 0.12);
    color: #2164f3;
    flex-shrink: 0;
}

.upgrade-rec-tag {
    display: inline-flex;
    align-items: center;
    padding: 2px 7px;
    font-size: 10.5px;
    font-weight: 600;
    border-radius: 4px;
    background: #eff6ff;
    color: #1d4ed8;
    border: 1px solid #93c5fd;
}

.worker-fallback-box {
    background: #f8f9fa;
    border: 1px dashed #cbd5e1;
    border-radius: 8px;
    padding: 0.75rem 0.9rem;
}
</style>
