<template>
    <!-- ========================================================= -->
    <!-- REPRESENTATIVE LOADING SKELETON                           -->
    <!-- ========================================================= -->
    <div v-if="loading && !record" class="card flat-card mb-0 overflow-hidden" aria-busy="true" aria-label="Loading personal information">
        <!-- Hero skeleton -->
        <div class="google-info-hero d-flex flex-column align-items-center">
            <SkeletonLoader width="68px" height="68px" custom-radius="50%" class="mb-3" />
            <SkeletonLoader width="142px" height="22px" custom-radius="6px" class="mb-2" />
            <SkeletonLoader width="320px" height="14px" custom-radius="4px" />
        </div>

        <!-- Basic info skeleton -->
        <div class="google-info-section">
            <div class="google-info-card-head">
                <SkeletonLoader width="92px" height="16px" custom-radius="4px" class="mb-2" />
                <SkeletonLoader width="240px" height="13px" custom-radius="4px" />
            </div>
            <div class="google-info-list">
                <div class="google-info-row">
                    <SkeletonLoader width="110px" height="13px" custom-radius="4px" />
                    <div class="google-info-value-wrap">
                        <SkeletonLoader width="140px" height="14px" custom-radius="4px" class="mb-2" />
                        <SkeletonLoader width="260px" height="12px" custom-radius="4px" />
                    </div>
                    <div class="google-info-action">
                        <SkeletonLoader width="48px" height="48px" custom-radius="50%" />
                        <SkeletonLoader width="18px" height="18px" custom-radius="4px" />
                    </div>
                </div>
                <div v-for="n in 3" :key="`bsk-${n}`" class="google-info-row">
                    <SkeletonLoader width="136px" height="13px" custom-radius="4px" />
                    <div class="google-info-value-wrap">
                        <SkeletonLoader width="176px" height="14px" custom-radius="4px" class="mb-2" />
                        <SkeletonLoader width="230px" height="12px" custom-radius="4px" />
                    </div>
                    <div class="google-info-action">
                        <SkeletonLoader width="16px" height="16px" custom-radius="4px" />
                    </div>
                </div>
            </div>
        </div>

        <!-- Contact & work info skeleton -->
        <div class="google-info-section">
            <div class="google-info-card-head">
                <SkeletonLoader width="148px" height="16px" custom-radius="4px" class="mb-2" />
                <SkeletonLoader width="220px" height="13px" custom-radius="4px" />
            </div>
            <div class="google-info-list">
                <div v-for="n in 3" :key="`csk-${n}`" class="google-info-row">
                    <SkeletonLoader width="124px" height="13px" custom-radius="4px" />
                    <div class="google-info-value-wrap">
                        <SkeletonLoader width="168px" height="14px" custom-radius="4px" class="mb-2" />
                        <SkeletonLoader width="220px" height="12px" custom-radius="4px" />
                    </div>
                    <div class="google-info-action">
                        <SkeletonLoader width="16px" height="16px" custom-radius="4px" />
                    </div>
                </div>
            </div>
        </div>

        <!-- Embedded documents vault skeleton -->
        <div class="staff-dash-section">
            <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
                <div>
                    <SkeletonLoader width="150px" height="16px" custom-radius="4px" class="mb-2" />
                    <SkeletonLoader width="300px" height="13px" custom-radius="4px" />
                </div>
                <SkeletonLoader width="132px" height="32px" custom-radius="6px" />
            </div>
            <div class="border rounded-3 overflow-hidden">
                <div class="bg-light px-3 py-2 d-flex justify-content-between gap-3">
                    <SkeletonLoader width="96px" height="12px" custom-radius="4px" />
                    <SkeletonLoader width="72px" height="12px" custom-radius="4px" />
                    <SkeletonLoader width="52px" height="12px" custom-radius="4px" />
                    <SkeletonLoader width="78px" height="12px" custom-radius="4px" />
                    <SkeletonLoader width="64px" height="12px" custom-radius="4px" />
                </div>
                <div v-for="n in 2" :key="`dsk-${n}`" class="px-3 py-3 border-top d-flex align-items-center justify-content-between gap-3">
                    <SkeletonLoader width="160px" height="14px" custom-radius="4px" />
                    <SkeletonLoader width="96px" height="13px" custom-radius="4px" />
                    <SkeletonLoader width="52px" height="13px" custom-radius="4px" />
                    <SkeletonLoader width="80px" height="13px" custom-radius="4px" />
                    <SkeletonLoader width="84px" height="28px" custom-radius="6px" />
                </div>
            </div>
        </div>
    </div>

    <div v-else class="card flat-card mb-0 overflow-hidden">
        <!-- ===================================================== -->
        <!-- CENTERED GOOGLE-STYLE HEADER (Icon + Title + Subtitle) -->
        <!-- ===================================================== -->
        <div class="google-info-hero">
            <div class="google-info-hero-icon" aria-hidden="true">
                <Icon icon="ri:id-card-line" />
            </div>
            <h4 class="fw-bold text-black mb-1">Personal info</h4>
            <p class="google-info-hero-subtitle">
                Identity and contact details for {{ firstName }}, used on receipts, shift logs, and team records.
            </p>
        </div>

        <!-- ===================================================== -->
        <!-- BASIC INFO GROUP                                      -->
        <!-- ===================================================== -->
        <div class="google-info-section">
            <div class="google-info-card-head">
                <h5 class="fw-semibold text-black mb-1 font-size-16">Basic info</h5>
                <p class="text-muted font-size-13 mb-0">
                    Click any field to update how {{ firstName }} appears across PaySol.
                </p>
            </div>

            <div class="google-info-list">
                <!-- Profile picture -->
                <button
                    v-if="canUploadPhoto && uploadInputId"
                    type="button"
                    class="google-info-row is-clickable"
                    :disabled="uploadingPhoto"
                    @click="triggerPhotoUpload"
                >
                    <span class="google-info-label">Profile picture</span>
                    <div class="google-info-value-wrap">
                        <div class="google-info-value">
                            {{ record?.profile_photo_url ? 'Photo set' : 'Add a profile picture' }}
                        </div>
                        <div class="google-info-hint">
                            Helps your team recognize {{ firstName }} on the till and reports.
                        </div>
                    </div>
                    <span class="google-info-action">
                        <img
                            v-if="record?.profile_photo_url"
                            :src="record.profile_photo_url"
                            :alt="record?.name || 'Profile picture'"
                            class="google-info-avatar"
                        />
                        <span v-else class="google-info-avatar-fallback" :class="tintClass">
                            {{ initialsOf(record?.name) }}
                        </span>
                        <span v-if="uploadingPhoto" class="spinner-border spinner-border-sm text-primary"></span>
                        <Icon v-else icon="ri:camera-line" class="font-size-18" />
                    </span>
                </button>
                <div v-else class="google-info-row">
                    <span class="google-info-label">Profile picture</span>
                    <div class="google-info-value-wrap">
                        <div class="google-info-value">
                            {{ record?.profile_photo_url ? 'Photo set' : 'No photo uploaded' }}
                        </div>
                        <div class="google-info-hint">
                            Shown on staff lists and shift summaries.
                        </div>
                    </div>
                    <span class="google-info-action">
                        <img
                            v-if="record?.profile_photo_url"
                            :src="record.profile_photo_url"
                            :alt="record?.name || 'Profile picture'"
                            class="google-info-avatar"
                        />
                        <span v-else class="google-info-avatar-fallback" :class="tintClass">
                            {{ initialsOf(record?.name) }}
                        </span>
                    </span>
                </div>

                <!-- Dynamic basic fields -->
                <template v-for="row in basicRows" :key="row.key">
                    <button
                        v-if="canEdit && row.editable"
                        type="button"
                        class="google-info-row is-clickable"
                        @click="openEditor(row)"
                    >
                        <span class="google-info-label">{{ row.label }}</span>
                        <div class="google-info-value-wrap">
                            <div class="google-info-value" :class="{ 'text-muted': !row.value }">
                                {{ row.value || row.emptyText || 'Not set' }}
                            </div>
                            <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                        </div>
                        <span class="google-info-action">
                            <Icon icon="ri:arrow-right-s-line" class="font-size-20" />
                        </span>
                    </button>
                    <div v-else class="google-info-row">
                        <span class="google-info-label">{{ row.label }}</span>
                        <div class="google-info-value-wrap">
                            <div class="google-info-value" :class="{ 'text-muted': !row.value }">
                                {{ row.value || row.emptyText || 'Not set' }}
                            </div>
                            <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                        </div>
                        <span class="google-info-action">
                            <Icon v-if="!canEdit && row.editable" icon="ri:lock-line" class="font-size-16 text-muted" />
                        </span>
                    </div>
                </template>
            </div>
        </div>

        <!-- ===================================================== -->
        <!-- CONTACT & WORK INFO GROUP                             -->
        <!-- ===================================================== -->
        <div class="google-info-section">
            <div class="google-info-card-head">
                <h5 class="fw-semibold text-black mb-1 font-size-16">Contact &amp; work info</h5>
                <p class="text-muted font-size-13 mb-0">
                    Phone, email, and branch assignments for this profile.
                </p>
            </div>

            <div class="google-info-list">
                <template v-for="row in contactRows" :key="row.key">
                    <button
                        v-if="canEdit && row.editable"
                        type="button"
                        class="google-info-row is-clickable"
                        @click="openEditor(row)"
                    >
                        <span class="google-info-label">{{ row.label }}</span>
                        <div class="google-info-value-wrap">
                            <div class="google-info-value" :class="{ 'text-muted': !row.value }">
                                {{ row.value || row.emptyText || 'Not set' }}
                            </div>
                            <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                        </div>
                        <span class="google-info-action">
                            <Icon icon="ri:arrow-right-s-line" class="font-size-20" />
                        </span>
                    </button>
                    <div v-else class="google-info-row">
                        <span class="google-info-label">{{ row.label }}</span>
                        <div class="google-info-value-wrap">
                            <div class="google-info-value" :class="{ 'text-muted': !row.value }">
                                {{ row.value || row.emptyText || 'Not set' }}
                            </div>
                            <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                        </div>
                        <span class="google-info-action">
                            <Icon v-if="row.locked" icon="ri:lock-line" class="font-size-16 text-muted" />
                        </span>
                    </div>
                </template>
            </div>
        </div>

        <!-- ===================================================== -->
        <!-- DOCUMENTS & FILES                                     -->
        <!-- ===================================================== -->
        <StaffDocumentsCard
            embedded
            :owner-type="mode === 'worker' ? 'worker' : 'staff'"
            :owner-id="record?.id"
            :documents="record?.documents || []"
            :can-manage="canManageDocuments"
            @changed="emit('changed')"
            @toast="(payload) => emit('toast', payload)"
            @error="(payload) => emit('error', payload)"
        />
    </div>

    <!-- ========================================================= -->
    <!-- FOCUSED SINGLE-FIELD EDIT MODAL                           -->
    <!-- ========================================================= -->
    <Teleport to="body">
        <div
            ref="modalEl"
            class="modal fade"
            tabindex="-1"
            aria-labelledby="googleInfoModalTitle"
            aria-hidden="true"
        >
            <div class="modal-dialog modal-dialog-centered">
                <form class="modal-content" @submit.prevent="saveActiveField" novalidate>
                    <div class="modal-header">
                        <h5 id="googleInfoModalTitle" class="modal-title fw-semibold text-black">
                            {{ activeField?.modalTitle || 'Edit detail' }}
                        </h5>
                        <button
                            type="button"
                            class="btn-close"
                            :disabled="saving"
                            data-bs-dismiss="modal"
                            aria-label="Close"
                        ></button>
                    </div>

                    <div class="modal-body" v-if="activeField">
                        <p v-if="activeField.modalHelp" class="text-muted font-size-13 mb-3">
                            {{ activeField.modalHelp }}
                        </p>

                        <label
                            for="googleInfoFieldInput"
                            class="form-label d-inline-flex align-items-center gap-1"
                        >
                            <span>{{ activeField.label }}</span>
                            <FieldHelpTip
                                v-if="activeField.key === 'id_number'"
                                text="Only business owners and managers can view or update National ID and passport numbers. Cashiers never see this field."
                            />
                        </label>

                        <input
                            id="googleInfoFieldInput"
                            ref="fieldInput"
                            v-model.trim="draftValue"
                            :type="activeField.inputType || 'text'"
                            :maxlength="activeField.maxLength || 100"
                            :list="activeField.key === 'job_title' ? 'googleInfoJobTitleList' : undefined"
                            :placeholder="activeField.placeholder || ''"
                            :autocomplete="activeField.key === 'job_title' ? 'off' : undefined"
                            class="form-control"
                            :class="{ 'is-invalid': !!fieldError }"
                            :disabled="saving"
                        />
                        <datalist v-if="activeField.key === 'job_title'" id="googleInfoJobTitleList">
                            <option v-for="t in JOB_TITLES" :key="t" :value="t" />
                        </datalist>
                        <div class="invalid-feedback">{{ fieldError }}</div>
                    </div>

                    <div class="modal-footer">
                        <button
                            type="button"
                            class="btn btn-white border"
                            :disabled="saving"
                            data-bs-dismiss="modal"
                        >
                            Cancel
                        </button>
                        <button type="submit" class="btn btn-primary" :disabled="saving">
                            <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
                            <span>Save</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </Teleport>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffPersonalInfoSection — Google Account Personal Info–style
// summary cards for both staff memberships (mode="staff") and
// service providers (mode="worker"), opening a focused modal for
// single-field updates while keeping documents directly below.
// ---------------------------------------------------------------
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { Icon } from '@iconify/vue'

// API
import StaffAPI from '@/api/staff'
import ServiceWorkersAPI from '@/api/serviceWorkers'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import FieldHelpTip from '@/components/Guidance/FieldHelpTip.vue'
import StaffDocumentsCard from './StaffDocumentsCard.vue'

// Utils
import { JOB_TITLES, initialsOf, branchNames } from '../helpers/staffMeta'

const props = defineProps({
    mode: { type: String, default: 'staff' }, // 'staff' | 'worker'
    record: { type: Object, default: null },
    loading: { type: Boolean, default: false },
    branches: { type: Array, default: () => [] },
    canEdit: { type: Boolean, default: false },
    canManageDocuments: { type: Boolean, default: false },
    canUploadPhoto: { type: Boolean, default: false },
    uploadingPhoto: { type: Boolean, default: false },
    uploadInputId: { type: String, default: '' },
    tintClass: { type: String, default: 'bg-primary bg-soft text-primary' },
})

const emit = defineEmits(['updated', 'changed', 'toast', 'error'])

const modalEl = ref(null)
const fieldInput = ref(null)
const activeField = ref(null)
const draftValue = ref('')
const fieldError = ref('')
const saving = ref(false)
let bsModal = null

const firstName = computed(() => props.record?.name?.split(/\s+/)[0] || 'this person')

const basicRows = computed(() => {
    const r = props.record || {}
    return [
        {
            key: 'name',
            label: 'Name',
            value: r.name || '',
            emptyText: 'Not set',
            editable: true,
            inputType: 'text',
            maxLength: 100,
            modalTitle: 'Edit full name',
            modalHelp: 'Shown on customer receipts, shift reports, and staff lists.',
            placeholder: 'e.g. Jane Wanjiku',
        },
        {
            key: 'job_title',
            label: 'Job role / Title',
            value: r.job_title || '',
            emptyText: 'Optional · Not set',
            hint: 'Displayed under their name to identify their specialty.',
            editable: true,
            inputType: 'text',
            maxLength: 60,
            modalTitle: 'Edit job role',
            modalHelp: 'Optional specialty or desk title (e.g. Barber, Hairstylist, Cashier).',
            placeholder: 'e.g. Barber, Hairstylist, Chef',
        },
        {
            key: 'id_number',
            label: 'National ID / Passport no.',
            value: r.id_number || '',
            emptyText: 'Optional · Not provided',
            hint: 'Private · Visible to owners & managers only.',
            editable: true,
            inputType: 'text',
            maxLength: 40,
            modalTitle: 'Edit National ID / Passport no.',
            modalHelp: 'Kept private for HR and payroll verification.',
            placeholder: 'e.g. 12345678',
        },
    ]
})

const contactRows = computed(() => {
    const r = props.record || {}
    if (props.mode === 'worker') {
        return [
            {
                key: 'phone',
                label: 'Phone',
                value: r.phone || '',
                emptyText: 'Optional · Not set',
                hint: 'Contact number for shift scheduling and commission payouts.',
                editable: true,
                inputType: 'text',
                maxLength: 20,
                modalTitle: 'Edit phone number',
                modalHelp: 'Used to contact this service provider or match them with a PaySol login.',
                placeholder: 'e.g. 0712 345 678',
            },
            {
                key: 'branch',
                label: 'Assigned branch',
                value: r.branch?.name || 'All branches',
                emptyText: 'Not assigned',
                editable: false,
                locked: true,
                hint: 'Primary branch where this provider offers services.',
            },
        ]
    }

    return [
        {
            key: 'phone',
            label: 'Phone (sign-in)',
            value: r.phone || '',
            emptyText: 'Not set',
            hint: 'Primary PaySol login phone · cannot be changed here.',
            editable: false,
            locked: true,
        },
        {
            key: 'email',
            label: 'Email',
            value: r.email || '',
            emptyText: 'Optional · Not set',
            hint: 'Used for notifications and account recovery.',
            editable: true,
            inputType: 'email',
            maxLength: 255,
            modalTitle: 'Edit email address',
            modalHelp: 'Optional email address for notifications and statements.',
            placeholder: 'e.g. jane@business.co.ke',
        },
        {
            key: 'branches',
            label: 'Works at',
            value: branchNames(r.branch_scope, props.branches),
            emptyText: 'All branches',
            editable: false,
            locked: true,
            hint: 'Change branch permissions in the Roles & security tab.',
        },
    ]
})

function triggerPhotoUpload() {
    if (!props.uploadInputId) return
    document.getElementById(props.uploadInputId)?.click()
}

function getModal() {
    if (!modalEl.value || !window.bootstrap?.Modal) return null
    bsModal = window.bootstrap.Modal.getOrCreateInstance(modalEl.value)
    return bsModal
}

async function openEditor(row) {
    if (!props.canEdit || !row.editable) return
    activeField.value = row
    draftValue.value = row.value || ''
    fieldError.value = ''
    await nextTick()
    getModal()?.show()
}

function validateDraft() {
    if (!activeField.value) return false
    const key = activeField.value.key
    const val = draftValue.value

    if (key === 'name' && !val) {
        fieldError.value = 'Enter their full name.'
        return false
    }
    if (key === 'email' && val && !/^\S+@\S+\.\S+$/.test(val)) {
        fieldError.value = 'That email doesn\'t look right.'
        return false
    }
    fieldError.value = ''
    return true
}

async function saveActiveField() {
    if (!validateDraft() || !props.record?.id || !activeField.value) return

    const key = activeField.value.key
    const cleanVal = draftValue.value ? draftValue.value : null
    saving.value = true

    try {
        let response
        if (props.mode === 'worker') {
            const body = {
                name: key === 'name' ? draftValue.value : (props.record.name || ''),
                phone: key === 'phone' ? cleanVal : (props.record.phone || null),
                job_title: key === 'job_title' ? cleanVal : (props.record.job_title || null),
                id_number: key === 'id_number' ? cleanVal : (props.record.id_number || null),
            }
            response = await ServiceWorkersAPI.update(props.record.id, body)
        } else {
            const body = {
                name: key === 'name' ? draftValue.value : (props.record.name || ''),
                email: key === 'email' ? cleanVal : (props.record.email || null),
                job_title: key === 'job_title' ? cleanVal : (props.record.job_title || null),
                id_number: key === 'id_number' ? cleanVal : (props.record.id_number || null),
            }
            response = await StaffAPI.update(props.record.id, body)
        }

        const updated = response?.data?.data || { ...props.record, [key]: cleanVal }
        getModal()?.hide()
        emit('updated', updated)
        emit('toast', {
            title: 'Saved',
            message: `${activeField.value.label} updated for ${updated.name || firstName.value}.`,
        })
    } catch (err) {
        console.error('Error saving personal info field:', err)
        if (err.response?.status === 422) {
            const serverErrors = err.response.data?.errors || {}
            fieldError.value = serverErrors[key]?.[0]
                || Object.values(serverErrors)[0]?.[0]
                || err.response.data?.message
                || 'Please check this value.'
        } else {
            emit('error', {
                title: 'Could not save',
                message: err.response?.data?.message || 'Please try again.',
            })
        }
    } finally {
        saving.value = false
    }
}

function handleModalShown() {
    fieldInput.value?.focus()
    fieldInput.value?.select?.()
}

onMounted(() => {
    modalEl.value?.addEventListener('shown.bs.modal', handleModalShown)
})

onBeforeUnmount(() => {
    modalEl.value?.removeEventListener('shown.bs.modal', handleModalShown)
    bsModal?.dispose?.()
    bsModal = null
})
</script>
