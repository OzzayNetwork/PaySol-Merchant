<template>
    <div
        id="providerServicesDrawer"
        ref="drawerEl"
        class="offcanvas offcanvas-end ps-services-drawer border-0 shadow"
        tabindex="-1"
        aria-labelledby="providerServicesDrawerLabel"
    >
        <!-- Header -->
        <div class="offcanvas-header bg-white ps-drawer-divider py-3 px-4 align-items-start gap-2">
            <div class="d-flex align-items-center gap-3 min-w-0">
                <div class="avatar-sm flex-shrink-0">
                    <img
                        v-if="target?.photoUrl"
                        :src="target.photoUrl"
                        :alt="target.name"
                        class="rounded-circle object-fit-cover w-100 h-100"
                    />
                    <span v-else class="avatar-title rounded-circle bg-secondary bg-soft text-dark fw-semibold font-size-13">
                        {{ initialsOf(target?.name || '') }}
                    </span>
                </div>
                <div class="min-w-0">
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <h5
                            id="providerServicesDrawerLabel"
                            class="offcanvas-title font-size-16 fw-bold mb-0 text-dark text-truncate"
                            style="max-width: 340px;"
                        >
                            {{ target?.name || 'Services & Commissions' }}
                        </h5>
                        <span
                            v-if="target?.jobTitle"
                            class="badge font-size-10 fw-semibold px-2 py-1 rounded-1"
                            :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
                        >
                            {{ target.jobTitle }}
                        </span>
                    </div>
                    <div class="font-size-12 text-muted mt-1 text-truncate">
                        {{ subtitleText }}
                    </div>
                </div>
            </div>
            <button
                type="button"
                class="btn-close shadow-none mt-1 flex-shrink-0"
                data-bs-dismiss="offcanvas"
                aria-label="Close"
            ></button>
        </div>

        <!-- Body -->
        <div class="offcanvas-body p-0 bg-white">
            <ProviderServicesPanel
                v-if="target"
                :key="`${target.workerId || 'u-' + target.userId}-${openCount}`"
                :worker-id="target.workerId || ''"
                :user-id="target.userId || null"
                :person-name="target.name || ''"
                :phone="target.phone || ''"
                :job-title="target.jobTitle || ''"
                :branch-id="target.branchId || null"
                :initial-tab="initialTab"
                :initial-date-from="initialDateFrom"
                :initial-date-to="initialDateTo"
                @updated="(w) => emit('updated', w)"
                @enabled="(w) => { if (target && w?.id) target.workerId = w.encrypted_id || w.id; emit('updated', w) }"
                @toast="(p) => emit('toast', p)"
                @error="(p) => emit('error', p)"
            />
        </div>

        <!-- Footer -->
        <div class="offcanvas-footer bg-white ps-drawer-footer-divider px-4 py-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div class="d-flex flex-wrap align-items-center gap-2">
                <router-link
                    v-if="profileRoute"
                    :to="profileRoute"
                    class="btn btn-outline-soft-secondary ps-footer-btn d-inline-flex align-items-center gap-1"
                    @click="close"
                >
                    <Icon icon="ri:user-line" />
                    <span>View profile</span>
                </router-link>
                <router-link
                    v-if="target?.membershipId && target?.workerId"
                    :to="`/staff/commissions/${target.workerId}`"
                    class="btn btn-outline-soft-secondary ps-footer-btn d-inline-flex align-items-center gap-1"
                    @click="close"
                >
                    <Icon icon="ri:bar-chart-2-line" />
                    <span>Commission profile</span>
                </router-link>
                <span v-if="!target?.workerId && !target?.membershipId" class="text-muted font-size-12">Service provider</span>
            </div>
            <button type="button" class="btn btn-primary" @click="close">Done</button>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// ProviderServicesDrawer — 660 px right-side offcanvas inspecting an
// individual team member's assigned services/rates + earned commissions.
// ---------------------------------------------------------------
import { ref, computed } from 'vue'
import { Icon } from '@iconify/vue'

// Components
import ProviderServicesPanel from './ProviderServicesPanel.vue'

// Utils
import { initialsOf } from '../helpers/staffMeta'
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta'

const emit = defineEmits(['updated', 'toast', 'error'])

const drawerEl = ref(null)
const target = ref(null)
const initialTab = ref('earnings')
const initialDateFrom = ref(null)
const initialDateTo = ref(null)
const openCount = ref(0)

const subtitleText = computed(() => {
    if (!target.value) return ''
    const parts = []
    if (target.value.phone) parts.push(target.value.phone)
    if (target.value.branchName) parts.push(target.value.branchName)
    return parts.length ? parts.join(' · ') : 'Earned commissions & agreed services'
})

const profileRoute = computed(() => {
    if (target.value?.membershipId) return `/staff/${target.value.membershipId}`
    if (target.value?.workerId) return `/staff/commissions/${target.value.workerId}`
    return null
})

function instance() {
    return drawerEl.value ? window.bootstrap?.Offcanvas?.getOrCreateInstance(drawerEl.value) : null
}

function open(person, options = {}) {
    target.value = { ...person }
    initialTab.value = ['earnings', 'rules', 'history'].includes(options.tab) ? options.tab : 'earnings'
    initialDateFrom.value = options.dateFrom || null
    initialDateTo.value = options.dateTo || null
    openCount.value += 1
    instance()?.show()
}

function close() {
    instance()?.hide()
}

defineExpose({ open, close })
</script>

<style scoped>
.ps-services-drawer {
    width: 660px;
    max-width: 100vw;
}
.ps-drawer-divider {
    border-bottom: 1px solid #edf0f5;
}
.ps-drawer-footer-divider {
    border-top: 1px solid #e6e9ef;
}
.ps-footer-btn {
    border: 1px solid #d1d5db;
    background-color: #ffffff;
    color: #334155;
    font-weight: 600;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, transform 100ms cubic-bezier(0.23, 1, 0.32, 1);
}
.ps-footer-btn:active {
    transform: scale(0.97);
}
@media (hover: hover) and (pointer: fine) {
    .ps-footer-btn:hover {
        background-color: #f8fafc;
        border-color: #94a3b8;
        color: #0f172a;
    }
}
@media (pointer: coarse) {
    .ps-footer-btn {
        min-height: 44px;
    }
}
@media (prefers-reduced-motion: reduce) {
    .ps-footer-btn {
        transition: none;
    }
    .ps-footer-btn:active {
        transform: none;
    }
}
</style>
