<template>
    <div :class="embedded ? 'staff-dash-section' : 'card flat-card mb-0'">
        <div :class="embedded ? '' : 'card-body p-3 p-md-4'">
            <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
                <div>
                    <h6 class="fw-semibold text-dark mb-1">Staff documents vault</h6>
                    <p class="text-muted font-size-13 mb-0">
                        Private identity copies and agreements stored securely for owners and managers only.
                    </p>
                </div>
                <button
                    v-if="canManage"
                    type="button"
                    class="btn btn-sm btn-white border d-inline-flex align-items-center gap-1"
                    @click="showForm = !showForm"
                >
                    <Icon :icon="showForm ? 'ri:close-line' : 'ri:upload-2-line'" />
                    <span>{{ showForm ? 'Close' : 'Upload document' }}</span>
                </button>
            </div>

            <!-- Inline Upload Form -->
            <form
                v-if="showForm && canManage"
                class="border rounded-3 bg-light p-3 mb-3"
                @submit.prevent="upload"
            >
                <div class="row g-2 align-items-end">
                    <div class="col-sm-4">
                        <label class="form-label font-size-12 fw-semibold text-dark mb-1">Document type</label>
                        <select v-model="docType" class="form-select form-select-sm">
                            <option v-for="t in DOC_TYPE_OPTIONS" :key="t.value" :value="t.value">
                                {{ t.label }}
                            </option>
                        </select>
                    </div>
                    <div class="col-sm-4">
                        <label class="form-label font-size-12 fw-semibold text-dark mb-1">Note / label (optional)</label>
                        <input
                            v-model="docLabel"
                            type="text"
                            maxlength="120"
                            class="form-control form-control-sm"
                            placeholder="e.g. National ID front"
                        />
                    </div>
                    <div class="col-sm-4">
                        <label class="form-label font-size-12 fw-semibold text-dark mb-1">File (PDF, PNG, JPG, max 5 MB)</label>
                        <input
                            ref="fileInput"
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.webp"
                            class="form-control form-control-sm"
                            @change="onFileChange"
                        />
                    </div>
                </div>
                <div class="d-flex justify-content-end gap-2 mt-3">
                    <button type="button" class="btn btn-sm btn-white border" @click="resetUpload">Cancel</button>
                    <button type="submit" class="btn btn-sm btn-primary" :disabled="!selectedFile || uploading">
                        <span v-if="uploading" class="spinner-border spinner-border-sm me-1"></span>
                        <span>Save document</span>
                    </button>
                </div>
            </form>

            <!-- Documents List (simple clean table matching logs style) -->
            <div v-if="!documents.length" class="border border-dashed rounded-3 p-4 text-center text-muted">
                <Icon icon="ri:folder-shield-2-line" class="fs-2 opacity-50 d-block mx-auto mb-2" />
                <div class="fw-semibold text-dark font-size-13 mb-1">No documents uploaded yet</div>
                <p class="font-size-12 mb-0">
                    Keep copies of their National ID, KRA PIN, health certificate, or commission contract in one private place.
                </p>
            </div>

            <div v-else class="table-responsive border rounded-3">
                <table class="table table-hover verticle-middle mb-0 simple-log-table">
                    <thead class="table-light text-nowrap">
                        <tr>
                            <th>Document</th>
                            <th>Type</th>
                            <th>Size</th>
                            <th>Uploaded</th>
                            <th class="text-end">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="doc in documents" :key="doc.id">
                            <td>
                                <span class="d-block fw-semibold text-dark">{{ doc.label || doc.original_name || 'Document' }}</span>
                                <small v-if="doc.label && doc.original_name" class="text-muted">{{ doc.original_name }}</small>
                            </td>
                            <td>
                                <span class="badge bg-light border text-dark font-size-11">{{ docTypeLabel(doc.doc_type) }}</span>
                            </td>
                            <td class="text-muted text-nowrap font-size-12">{{ formatSize(doc.size) }}</td>
                            <td class="text-muted text-nowrap font-size-12">{{ doc.created_at ? formatDate(doc.created_at) : '—' }}</td>
                            <td class="text-end text-nowrap">
                                <button
                                    type="button"
                                    class="btn btn-sm btn-white border me-1"
                                    :disabled="downloadingId === doc.id"
                                    @click="download(doc)"
                                >
                                    <span v-if="downloadingId === doc.id" class="spinner-border spinner-border-sm"></span>
                                    <Icon v-else icon="ri:download-2-line" />
                                    <span class="ms-1 d-none d-md-inline">Download</span>
                                </button>
                                <button
                                    v-if="canManage"
                                    type="button"
                                    class="btn btn-sm btn-soft-danger border border-danger-subtle"
                                    :disabled="deletingId === doc.id"
                                    title="Remove document"
                                    @click="remove(doc)"
                                >
                                    <span v-if="deletingId === doc.id" class="spinner-border spinner-border-sm"></span>
                                    <Icon v-else icon="ri:delete-bin-line" />
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffDocumentsCard — owner/manager private document vault for
// either a login staff member (ownerType: 'staff') or a service
// provider (ownerType: 'worker').
// ---------------------------------------------------------------
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import ServiceWorkersAPI from '@/api/serviceWorkers'
import { formatDate } from '@/utils/dates'

const DOC_TYPE_OPTIONS = [
    { value: 'id_card', label: 'National ID / Passport' },
    { value: 'kra_pin', label: 'KRA PIN Certificate' },
    { value: 'contract', label: 'Contract / Agreement' },
    { value: 'certificate', label: 'Certificate / Permit' },
    { value: 'other', label: 'Other' },
]

const props = defineProps({
    ownerType: { type: String, default: 'staff' }, // 'staff' | 'worker'
    ownerId: { type: [String, Number], required: true },
    documents: { type: Array, default: () => [] },
    canManage: { type: Boolean, default: false },
    embedded: { type: Boolean, default: false },
})

const emit = defineEmits(['changed', 'toast', 'error'])

const showForm = ref(false)
const docType = ref('id_card')
const docLabel = ref('')
const selectedFile = ref(null)
const fileInput = ref(null)
const uploading = ref(false)
const downloadingId = ref('')
const deletingId = ref('')

function docTypeLabel(type) {
    return DOC_TYPE_OPTIONS.find((o) => o.value === type)?.label || 'Document'
}

function formatSize(bytes) {
    const num = Number(bytes || 0)
    if (!num) return '—'
    if (num < 1024) return `${num} B`
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`
    return `${(num / (1024 * 1024)).toFixed(1)} MB`
}

function onFileChange(e) {
    selectedFile.value = e.target.files?.[0] || null
}

function resetUpload() {
    docType.value = 'id_card'
    docLabel.value = ''
    selectedFile.value = null
    if (fileInput.value) fileInput.value.value = ''
    showForm.value = false
}

async function upload() {
    if (!selectedFile.value || !props.ownerId) return
    if (selectedFile.value.size > 5 * 1024 * 1024) {
        emit('error', { title: 'File too large', message: 'Documents must be 5 MB or smaller.' })
        return
    }
    uploading.value = true
    try {
        const payload = {
            file: selectedFile.value,
            doc_type: docType.value,
            label: docLabel.value.trim() || undefined,
        }
        if (props.ownerType === 'worker') {
            await ServiceWorkersAPI.uploadWorkerDocument(props.ownerId, payload)
        } else {
            await ServiceWorkersAPI.uploadStaffDocument(props.ownerId, payload)
        }
        resetUpload()
        emit('toast', { title: 'Document uploaded', message: 'Saved safely to the staff vault.' })
        emit('changed')
    } catch (err) {
        console.error('Error uploading staff document:', err)
        emit('error', { title: 'Upload failed', message: err.response?.data?.message || 'Please check the file and try again.' })
    } finally {
        uploading.value = false
    }
}

async function download(doc) {
    downloadingId.value = doc.id
    try {
        const { data } = await ServiceWorkersAPI.downloadDocument(doc.id)
        const blobUrl = URL.createObjectURL(data)
        const a = document.createElement('a')
        a.href = blobUrl
        a.download = doc.original_name || `${doc.doc_type || 'document'}.pdf`
        document.body.appendChild(a)
        a.click()
        a.remove()
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000)
    } catch (err) {
        console.error('Error downloading document:', err)
        emit('error', { title: 'Could not download', message: err.response?.data?.message || 'Please try again.' })
    } finally {
        downloadingId.value = ''
    }
}

async function remove(doc) {
    deletingId.value = doc.id
    try {
        await ServiceWorkersAPI.removeDocument(doc.id)
        emit('toast', { title: 'Document removed', message: `${doc.label || doc.original_name || 'Document'} was deleted.` })
        emit('changed')
    } catch (err) {
        console.error('Error removing document:', err)
        emit('error', { title: 'Could not delete', message: err.response?.data?.message || 'Please try again.' })
    } finally {
        deletingId.value = ''
    }
}
</script>
