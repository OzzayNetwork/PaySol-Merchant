<template>
    <!-- Confirm suspend/deactivate, reactivate, or remove for a login account or service provider -->
    <div ref="modalEl" class="modal fade" :id="id" tabindex="-1" aria-hidden="true" :aria-labelledby="`${id}Title`">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content flat-card border" v-if="target && copy">
                <div class="modal-header border-bottom">
                    <h5 class="modal-title fw-semibold text-dark" :id="`${id}Title`">{{ copy.title }}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" :disabled="saving"></button>
                </div>
                <div class="modal-body">
                    <!-- Who -->
                    <div class="d-flex align-items-center gap-3 p-3 rounded border bg-light mb-3">
                        <div class="avatar-sm flex-shrink-0">
                            <img
                                v-if="target.profile_photo_url"
                                :src="target.profile_photo_url"
                                :alt="target.name"
                                class="rounded-circle object-fit-cover w-100 h-100"
                            >
                            <span v-else class="avatar-title rounded-circle fw-semibold" :class="avatarTint">{{ initialsOf(target.name) }}</span>
                        </div>
                        <div class="min-w-0 flex-grow-1">
                            <div class="fw-semibold text-dark text-truncate">{{ target.name }}</div>
                            <small class="text-muted d-block text-truncate">{{ subtitleText }}</small>
                        </div>
                    </div>
                    <p class="mb-0 text-muted font-size-13">{{ copy.body }}</p>
                    <p v-if="error" class="text-danger font-size-13 mt-2 mb-0">{{ error }}</p>
                </div>
                <div class="modal-footer border-top">
                    <button type="button" class="btn btn-white border" data-bs-dismiss="modal" :disabled="saving">Cancel</button>
                    <button type="button" class="btn fw-semibold" :class="copy.btn" :disabled="saving" @click="confirm">
                        <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span> {{ copy.action }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffAction.modal — confirms account or service-provider lifecycle changes:
//   - suspend / reactivate / remove (StaffAPI -> tenant_membership)
//   - deactivate-worker / reactivate-worker (ServiceWorkersAPI -> service_worker)
// Emits done({ person, action, data }) and error(title, message).
// ---------------------------------------------------------------
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import StaffAPI from '@/api/staff'
import ServiceWorkersAPI from '@/api/serviceWorkers'
import { ROLE_META, roleLabel, initialsOf } from '../helpers/staffMeta'

const props = defineProps({
    id: { type: String, default: 'staffActionModal' },
})
const emit = defineEmits(['done', 'error'])

const modalEl = ref(null)
const target = ref(null)
const action = ref('')       // suspend | reactivate | remove | deactivate-worker | reactivate-worker
const saving = ref(false)
const error = ref('')

const avatarTint = computed(() => ROLE_META[target.value?.role]?.tint || 'bg-secondary bg-soft text-dark')

const subtitleText = computed(() => {
    const p = target.value
    if (!p) return ''
    const parts = []
    if (p.role) parts.push(p.role_label || roleLabel(p.role))
    else if (p.job_title) parts.push(p.job_title)
    else parts.push('Service provider (no login)')
    if (p.phone) parts.push(p.phone)
    return parts.join(' · ')
})

const copy = computed(() => {
    const first = target.value?.name?.split(/\s+/)[0] || 'They'
    return {
        suspend: {
            title: 'Deactivate this account?',
            action: 'Deactivate account',
            btn: 'btn-danger',
            body: `${first} won't be able to sign in to this business or sell at the counter until you reactivate their account. Past sales and history stay intact.`,
        },
        reactivate: {
            title: 'Reactivate this account?',
            action: 'Reactivate account',
            btn: 'btn-primary',
            body: `${first} can sign in to this business again with their previous role and branch access.`,
        },
        remove: {
            title: 'Remove from this business?',
            action: 'Remove',
            btn: 'btn-danger',
            body: `${first} loses login access to this business for good. Past sales and activity stay in records.`,
        },
        'deactivate-worker': {
            title: 'Deactivate service provider?',
            action: 'Deactivate provider',
            btn: 'btn-danger',
            body: `${first} will stop appearing as an available service provider on Counter POS sales. Past jobs, commissions, and any separate login account remain untouched.`,
        },
        'reactivate-worker': {
            title: 'Reactivate service provider?',
            action: 'Reactivate provider',
            btn: 'btn-primary',
            body: `${first} will appear on the Counter POS service provider list again for new services.`,
        },
    }[action.value]
})

function cleanupOrphanBackdrops() {
    if (document.querySelector('.modal.show')) return
    document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove())
    document.body.classList.remove('modal-open')
    document.body.style.removeProperty('overflow')
    document.body.style.removeProperty('padding-right')
}

function modal() {
    const el = modalEl.value || document.getElementById(props.id)
    return el ? window.bootstrap?.Modal?.getOrCreateInstance(el) : null
}

async function open(p, a) {
    target.value = p
    action.value = a
    error.value = ''
    await nextTick()
    modal()?.show()
}

function hideModal() {
    const el = modalEl.value || document.getElementById(props.id)
    const inst = el ? window.bootstrap?.Modal?.getInstance(el) || modal() : null
    inst?.hide()
    // Bootstrap 5 can leave a faded backdrop behind if hide() fires near a transition; clear safely once closed
    setTimeout(cleanupOrphanBackdrops, 350)
}

function onHidden() {
    cleanupOrphanBackdrops()
}

onMounted(() => {
    modalEl.value?.addEventListener('hidden.bs.modal', onHidden)
})

onBeforeUnmount(() => {
    modalEl.value?.removeEventListener('hidden.bs.modal', onHidden)
    cleanupOrphanBackdrops()
})

async function confirm() {
    if (!target.value || saving.value) return
    saving.value = true
    error.value = ''
    try {
        const item = target.value
        let resData = null
        if (action.value === 'deactivate-worker' || action.value === 'reactivate-worker') {
            const nextActive = action.value === 'reactivate-worker'
            const workerId = item.worker_id || item.id
            const { data } = await ServiceWorkersAPI.update(workerId, { is_active: nextActive })
            resData = data?.data || { ...item, is_active: nextActive }
        } else {
            const call = { suspend: StaffAPI.suspend, reactivate: StaffAPI.reactivate, remove: StaffAPI.remove }[action.value]
            const { data } = await call(item.id)
            resData = data?.data || null
        }
        hideModal()
        emit('done', { person: item, action: action.value, data: resData })
    } catch (e) {
        console.error(`Error trying to ${action.value} staff/provider:`, e)
        const first = e.response?.data?.errors ? Object.values(e.response.data.errors)[0]?.[0] : null
        error.value = first || e.response?.data?.message || 'That did not work. Please try again.'
    } finally {
        saving.value = false
    }
}

defineExpose({ open })
</script>
