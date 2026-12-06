<template>
    <div
        :class="embedded ? 'staff-dash-section' : 'card flat-card mb-0'"
        @dragenter.prevent="onSectionDragEnter"
        @dragover.prevent="onSectionDragOver"
        @dragleave.prevent="onSectionDragLeave"
        @drop.prevent="onFilesDropped"
    >
        <div :class="embedded ? '' : 'card-body p-3 p-md-4'">
            <!-- ===================================================== -->
            <!-- VAULT HEADER & MATCHED-HEIGHT TOOLBAR                 -->
            <!-- ===================================================== -->
            <div class="mb-3">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                    <div class="d-flex flex-wrap align-items-center gap-2 min-w-0">
                        <h5 class="fw-semibold text-black mb-0 font-size-16">Documents vault</h5>
                        <span v-if="documents.length" class="vault-pill">
                            {{ documents.length }} {{ documents.length === 1 ? 'file' : 'files' }}
                            <template v-if="totalVaultBytes"> · {{ formatSize(totalVaultBytes) }}</template>
                        </span>
                    </div>
                </div>
                <p class="text-muted font-size-13 mb-0">
                    Private identity copies, certificates, and agreements stored securely for owners and managers only.
                </p>
            </div>

            <div v-if="documents.length" class="d-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar vault-toolbar mb-3">
                <div class="search-box vault-search-box mb-0 me-0 flex-grow-1">
                    <div class="position-relative">
                        <input
                            v-model="searchQuery"
                            type="text"
                            class="form-control rounded"
                            style="padding-right: 34px;"
                            placeholder="Search files or notes..."
                            spellcheck="false"
                            aria-label="Search uploaded documents"
                        />
                        <i class="bx bx-search-alt search-icon fs-4"></i>
                        <i
                            v-if="searchQuery"
                            title="Clear search"
                            style="right: 12px; left: unset;"
                            class="mdi mdi-close search-icon cursor-pointer fs-4"
                            @click="searchQuery = ''"
                        ></i>
                    </div>
                </div>

                <div class="position-relative d-flex flex-shrink-0">
                    <button
                        type="button"
                        class="d-flex align-items-center fw-semibold btn vault-outline-btn waves-effect gap-2 text-nowrap"
                        :class="{ 'is-filtered': filterType !== 'all' }"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                            <Icon icon="ri:folder-line" class="fs-5" :class="{ 'text-primary': filterType !== 'all' }" />
                            <span :class="{ 'text-primary': filterType !== 'all' }">
                                {{ filterType === 'all' ? 'Category' : docTypeLabel(filterType) }}
                            </span>
                            <i class="mdi mdi-chevron-down fs-5"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 215px;">
                            <h6 class="dropdown-header">Document Category</h6>
                            <a
                                href="javascript:void(0);"
                                class="dropdown-item d-flex justify-content-between align-items-center"
                                :class="{ active: filterType === 'all' }"
                                @click="filterType = 'all'"
                            >
                                <span>All types</span>
                                <span class="text-muted font-size-12">{{ documents.length }}</span>
                            </a>
                            <a
                                v-for="t in DOC_TYPE_OPTIONS"
                                :key="`flt-${t.value}`"
                                href="javascript:void(0);"
                                class="dropdown-item d-flex justify-content-between align-items-center"
                                :class="{ active: filterType === t.value }"
                                @click="filterType = t.value"
                            >
                                <span>{{ t.label }}</span>
                                <span class="text-muted font-size-12">{{ countByType(t.value) }}</span>
                            </a>
                        </div>
                    </div>

                    <div class="btn-group flex-shrink-0" role="group" aria-label="Switch documents layout">
                        <button
                            type="button"
                            class="btn"
                            :class="viewMode === 'grid' ? 'btn-primary' : 'vault-outline-btn'"
                            title="Grid view"
                            @click="viewMode = 'grid'"
                        >
                            <Icon :icon="viewMode === 'grid' ? 'ri:layout-grid-fill' : 'ri:layout-grid-line'" class="font-size-16" />
                        </button>
                        <button
                            type="button"
                            class="btn"
                            :class="viewMode === 'list' ? 'btn-primary' : 'vault-outline-btn'"
                            title="List view"
                            @click="viewMode = 'list'"
                        >
                            <Icon icon="ri:list-check-2" class="font-size-16" />
                        </button>
                    </div>

                    <button
                        v-if="canManage"
                        type="button"
                        class="btn d-inline-flex align-items-center gap-1 text-nowrap flex-shrink-0"
                        :class="showDropzone ? 'vault-outline-btn' : 'btn-primary'"
                        @click="toggleUploadZone"
                    >
                        <Icon :icon="showDropzone ? 'ri:close-line' : 'ri:upload-cloud-2-line'" class="font-size-16" />
                        <span>{{ showDropzone ? 'Close' : 'Upload files' }}</span>
                    </button>
                </div>

            <!-- Hidden Multi-File Input -->
            <input
                v-if="canManage"
                ref="fileInput"
                :id="vaultInputId"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                multiple
                class="d-none"
                @change="onFilesPicked"
            />

            <!-- ===================================================== -->
            <!-- DRAG & DROP UPLOADER + STAGED MULTI-FILE QUEUE        -->
            <!-- ===================================================== -->
            <div v-if="canManage && (showDropzone || !documents.length || isDragging || pendingQueue.length)" class="mb-4">
                <label
                    :for="vaultInputId"
                    class="vault-dropzone w-100 mb-0"
                    :class="{ 'is-dragging': isDragging }"
                >
                    <span class="vault-dropzone-icon">
                        <Icon icon="ri:upload-cloud-2-line" />
                    </span>
                    <div class="fw-semibold text-dark font-size-14">
                        Drop files here or <span class="text-primary">click to browse</span>
                    </div>
                    <div class="text-muted font-size-12">
                        PDF, PNG, JPG or WebP · Max 5 MB per file · Select one or multiple documents
                    </div>
                </label>

                <!-- Staged Upload Queue -->
                <div v-if="pendingQueue.length" class="border rounded-3 bg-light p-3 mt-3">
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                        <span class="fw-semibold text-dark font-size-13">
                            Ready to upload ({{ pendingQueue.length }} {{ pendingQueue.length === 1 ? 'file' : 'files' }} · {{ formatSize(queueBytes) }})
                        </span>
                        <button
                            type="button"
                            class="btn btn-link btn-sm text-danger p-0 text-decoration-none font-size-12"
                            :disabled="uploading"
                            @click="clearQueue"
                        >
                            Clear queue
                        </button>
                    </div>

                    <div class="d-flex flex-column gap-2 mb-3">
                        <div v-for="(item, idx) in pendingQueue" :key="item.key" class="vault-queue-item">
                            <div class="row g-2 align-items-center">
                                <div class="col-md-5 d-flex align-items-center gap-2 min-w-0">
                                    <span class="vault-file-thumb" :class="item.isPdf ? 'is-pdf' : 'is-img'">
                                        <img
                                            v-if="item.thumbUrl"
                                            :src="item.thumbUrl"
                                            :alt="item.file.name"
                                            class="w-100 h-100 object-fit-cover"
                                        />
                                        <Icon v-else :icon="item.isPdf ? 'ri:file-pdf-2-fill' : 'ri:image-2-fill'" />
                                    </span>
                                    <div class="min-w-0 flex-grow-1">
                                        <div class="fw-semibold text-dark font-size-13 text-truncate">{{ item.file.name }}</div>
                                        <div class="text-muted font-size-12">{{ formatSize(item.file.size) }}</div>
                                    </div>
                                </div>

                                <div class="col-sm-6 col-md-3">
                                    <select
                                        v-model="item.docType"
                                        class="form-select form-select-sm font-size-12"
                                        :disabled="uploading"
                                        aria-label="Document type"
                                    >
                                        <option v-for="t in DOC_TYPE_OPTIONS" :key="t.value" :value="t.value">
                                            {{ t.label }}
                                        </option>
                                    </select>
                                </div>

                                <div class="col-sm-6 col-md-3">
                                    <input
                                        v-model.trim="item.label"
                                        type="text"
                                        maxlength="120"
                                        class="form-control form-control-sm font-size-12"
                                        :disabled="uploading"
                                        placeholder="Note (optional, e.g. Front of ID)"
                                        aria-label="Document label"
                                    />
                                </div>

                                <div class="col-md-1 text-end">
                                    <span v-if="item.status === 'uploading'" class="spinner-border spinner-border-sm text-primary"></span>
                                    <Icon v-else-if="item.status === 'done'" icon="ri:check-line" class="text-success fs-5" />
                                    <button
                                        v-else
                                        type="button"
                                        class="btn btn-sm btn-soft-danger"
                                        title="Remove from queue"
                                        :disabled="uploading"
                                        @click="removeQueuedFile(idx)"
                                    >
                                        <Icon icon="ri:close-line" />
                                    </button>
                                </div>
                            </div>
                            <div v-if="item.error" class="text-danger font-size-12 mt-1">
                                {{ item.error }}
                            </div>
                        </div>
                    </div>

                    <div class="d-flex justify-content-end gap-2">
                        <button type="button" class="btn vault-outline-btn" :disabled="uploading" @click="clearQueue">
                            Cancel
                        </button>
                        <button type="button" class="btn btn-primary" :disabled="uploading || !pendingQueue.length" @click="uploadQueue">
                            <span v-if="uploading" class="spinner-border spinner-border-sm me-1"></span>
                            <Icon v-else icon="ri:upload-2-line" class="me-1" />
                            <span>{{ uploading ? 'Uploading…' : `Upload ${pendingQueue.length} ${pendingQueue.length === 1 ? 'file' : 'files'}` }}</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- ===================================================== -->
            <!-- READ-ONLY EMPTY STATE                                 -->
            <!-- ===================================================== -->
            <div v-if="!documents.length && !canManage" class="border border-dashed rounded-3 p-4 text-center text-muted">
                <Icon icon="ri:folder-shield-2-line" class="fs-2 opacity-50 d-block mx-auto mb-2" />
                <div class="fw-semibold text-dark font-size-14 mb-1">No documents uploaded yet</div>
                <p class="font-size-13 mb-0">
                    No identity copies or agreements have been uploaded for this profile yet.
                </p>
            </div>

            <!-- Filtered Empty State -->
            <div v-else-if="documents.length && !filteredDocuments.length" class="border border-dashed rounded-3 p-4 text-center text-muted">
                <div class="fw-semibold text-dark font-size-14 mb-1">
                    {{ searchQuery.trim() ? 'No matching documents' : `No ${docTypeLabel(filterType)} files` }}
                </div>
                <p v-if="searchQuery.trim()" class="font-size-13 mb-2">
                    Nothing matches “{{ searchQuery.trim() }}”.
                </p>
                <button
                    type="button"
                    class="btn btn-sm vault-outline-btn mt-2"
                    @click="filterType = 'all'; searchQuery = ''"
                >
                    Show all documents
                </button>
            </div>

            <!-- ===================================================== -->
            <!-- GRID VIEW (FILE MANAGER CARDS)                        -->
            <!-- ===================================================== -->
            <div v-else-if="filteredDocuments.length && viewMode === 'grid'" class="row g-3">
                <div v-for="doc in filteredDocuments" :key="doc.id" class="col-sm-6 col-xl-4">
                    <div class="vault-file-card">
                        <!-- Clickable Visual File Header -->
                        <button
                            type="button"
                            class="vault-file-preview"
                            :class="fileKindClass(doc)"
                            title="Preview document"
                            @click="openPreview(doc)"
                        >
                            <span class="vault-file-preview-badge text-truncate">
                                {{ docTypeLabel(doc.doc_type) }}
                            </span>
                            <span class="vault-file-ext-pill">{{ fileExt(doc) }}</span>
                            <Icon :icon="fileIcon(doc)" style="font-size: 40px;" />
                        </button>

                        <!-- File Metadata -->
                        <div class="p-3 flex-grow-1 d-flex flex-column justify-content-between gap-2">
                            <div class="min-w-0">
                                <button
                                    type="button"
                                    class="btn btn-link p-0 text-start fw-semibold text-black font-size-14 text-decoration-none text-truncate d-block w-100"
                                    :title="doc.label || doc.original_name || 'Document'"
                                    @click="openPreview(doc)"
                                >
                                    {{ doc.label || doc.original_name || 'Document' }}
                                </button>
                                <div v-if="doc.original_name" class="text-muted font-size-12 text-truncate mt-1">
                                    {{ doc.original_name }}
                                </div>
                            </div>

                            <div class="d-flex align-items-center justify-content-between gap-2 text-muted font-size-12 pt-1">
                                <span>{{ docSizeBytes(doc) ? formatSize(docSizeBytes(doc)) : `${fileExt(doc)} file` }}</span>
                                <span>{{ doc.created_at ? formatDate(doc.created_at) : '—' }}</span>
                            </div>
                        </div>

                        <!-- Actions Footer -->
                        <div class="px-3 py-2 vault-card-footer d-flex align-items-center justify-content-between gap-2">
                            <div v-if="confirmDeleteId === doc.id" class="d-flex align-items-center justify-content-between gap-2 w-100">
                                <span class="font-size-12 fw-medium text-danger">Remove file?</span>
                                <div class="d-flex gap-1">
                                    <button
                                        type="button"
                                        class="btn btn-sm vault-outline-btn"
                                        :disabled="deletingId === doc.id"
                                        @click="confirmDeleteId = ''"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        class="btn btn-sm btn-danger"
                                        :disabled="deletingId === doc.id"
                                        @click="remove(doc)"
                                    >
                                        <span v-if="deletingId === doc.id" class="spinner-border spinner-border-sm"></span>
                                        <span v-else>Delete</span>
                                    </button>
                                </div>
                            </div>

                            <template v-else>
                                <button
                                    type="button"
                                    class="btn btn-sm vault-outline-btn d-inline-flex align-items-center gap-1"
                                    @click="openPreview(doc)"
                                >
                                    <Icon icon="ri:eye-line" />
                                    <span>Preview</span>
                                </button>

                                <div class="d-flex align-items-center gap-1">
                                    <button
                                        type="button"
                                        class="btn btn-sm vault-outline-btn"
                                        :disabled="downloadingId === doc.id"
                                        title="Download file"
                                        @click="download(doc)"
                                    >
                                        <span v-if="downloadingId === doc.id" class="spinner-border spinner-border-sm"></span>
                                        <Icon v-else icon="ri:download-2-line" />
                                    </button>
                                    <button
                                        v-if="canManage"
                                        type="button"
                                        class="btn btn-sm btn-soft-danger"
                                        style="border: 1px solid rgba(220, 38, 38, 0.28);"
                                        :disabled="deletingId === doc.id"
                                        title="Remove document"
                                        @click="confirmDeleteId = doc.id"
                                    >
                                        <Icon icon="ri:delete-bin-line" />
                                    </button>
                                </div>
                            </template>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ===================================================== -->
            <!-- LIST VIEW (SIMPLE LOGS TABLE)                         -->
            <!-- ===================================================== -->
            <div v-else-if="filteredDocuments.length" class="table-responsive vault-table-wrap">
                <table class="table table-hover verticle-middle mb-0 simple-log-table">
                    <thead class="table-light text-nowrap">
                        <tr>
                            <th>Document</th>
                            <th>Category</th>
                            <th>Size</th>
                            <th>Uploaded</th>
                            <th class="text-end">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="doc in filteredDocuments" :key="doc.id">
                            <td>
                                <div class="d-flex align-items-center gap-2 min-w-0">
                                    <span class="vault-file-thumb" :class="fileKindClass(doc)">
                                        <Icon :icon="fileIcon(doc)" />
                                    </span>
                                    <div class="min-w-0">
                                        <button
                                            type="button"
                                            class="btn btn-link p-0 text-start fw-semibold text-black font-size-14 text-decoration-none d-block text-truncate"
                                            @click="openPreview(doc)"
                                        >
                                            {{ doc.label || doc.original_name || 'Document' }}
                                        </button>
                                        <small v-if="doc.original_name" class="text-muted text-truncate d-block">
                                            {{ doc.original_name }}
                                        </small>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <span class="vault-pill">
                                    {{ docTypeLabel(doc.doc_type) }}
                                </span>
                            </td>
                            <td class="text-muted text-nowrap">{{ formatSize(docSizeBytes(doc)) }}</td>
                            <td class="text-muted text-nowrap">{{ doc.created_at ? formatDate(doc.created_at) : '—' }}</td>
                            <td class="text-end text-nowrap">
                                <div v-if="confirmDeleteId === doc.id" class="d-inline-flex align-items-center gap-1">
                                    <button
                                        type="button"
                                        class="btn btn-sm vault-outline-btn"
                                        :disabled="deletingId === doc.id"
                                        @click="confirmDeleteId = ''"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        class="btn btn-sm btn-danger"
                                        :disabled="deletingId === doc.id"
                                        @click="remove(doc)"
                                    >
                                        <span v-if="deletingId === doc.id" class="spinner-border spinner-border-sm"></span>
                                        <span v-else>Confirm</span>
                                    </button>
                                </div>

                                <div v-else class="d-inline-flex align-items-center gap-1">
                                    <button
                                        type="button"
                                        class="btn btn-sm vault-outline-btn"
                                        title="Preview document"
                                        @click="openPreview(doc)"
                                    >
                                        <Icon icon="ri:eye-line" />
                                        <span class="ms-1 d-none d-md-inline">Preview</span>
                                    </button>
                                    <button
                                        type="button"
                                        class="btn btn-sm vault-outline-btn"
                                        :disabled="downloadingId === doc.id"
                                        title="Download file"
                                        @click="download(doc)"
                                    >
                                        <span v-if="downloadingId === doc.id" class="spinner-border spinner-border-sm"></span>
                                        <Icon v-else icon="ri:download-2-line" />
                                    </button>
                                    <button
                                        v-if="canManage"
                                        type="button"
                                        class="btn btn-sm btn-soft-danger"
                                        style="border: 1px solid rgba(220, 38, 38, 0.28);"
                                        :disabled="deletingId === doc.id"
                                        title="Remove document"
                                        @click="confirmDeleteId = doc.id"
                                    >
                                        <Icon icon="ri:delete-bin-line" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- ========================================================= -->
    <!-- SECURE IN-APP FILE PREVIEW MODAL                          -->
    <!-- ========================================================= -->
    <Teleport to="body">
        <div
            ref="previewModalEl"
            class="modal fade"
            tabindex="-1"
            aria-labelledby="vaultPreviewTitle"
            aria-hidden="true"
        >
            <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <div class="modal-content">
                    <div class="modal-header">
                        <div class="d-flex align-items-center gap-2 min-w-0">
                            <span v-if="previewDoc" class="vault-file-thumb" :class="fileKindClass(previewDoc)">
                                <Icon :icon="fileIcon(previewDoc)" />
                            </span>
                            <div class="min-w-0">
                                <h5 id="vaultPreviewTitle" class="modal-title fw-semibold text-black text-truncate mb-0">
                                    {{ previewDoc?.label || previewDoc?.original_name || 'Document preview' }}
                                </h5>
                                <div v-if="previewDoc" class="font-size-12 text-muted">
                                    {{ docTypeLabel(previewDoc.doc_type) }}
                                    <template v-if="docSizeBytes(previewDoc)"> · {{ formatSize(docSizeBytes(previewDoc)) }}</template>
                                    <template v-if="previewDoc.created_at"> · {{ formatDate(previewDoc.created_at) }}</template>
                                </div>
                            </div>
                        </div>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>

                    <div class="modal-body bg-light p-3 d-flex align-items-center justify-content-center" style="min-height: 380px;">
                        <div v-if="previewLoading" class="text-center py-5">
                            <span class="spinner-border text-primary mb-2"></span>
                            <div class="text-muted font-size-13">Loading secure document preview…</div>
                        </div>

                        <div v-else-if="previewError" class="text-center py-5">
                            <Icon icon="ri:error-warning-line" class="fs-1 text-warning d-block mx-auto mb-2" />
                            <div class="fw-semibold text-dark mb-1">Could not preview this file inline</div>
                            <p class="text-muted font-size-13 mb-3">{{ previewError }}</p>
                            <button
                                v-if="previewDoc"
                                type="button"
                                class="btn btn-primary"
                                @click="download(previewDoc)"
                            >
                                <Icon icon="ri:download-2-line" class="me-1" /> Download file instead
                            </button>
                        </div>

                        <iframe
                            v-else-if="previewBlobUrl && previewIsPdf"
                            :src="previewBlobUrl"
                            title="PDF document preview"
                            class="w-100 border rounded bg-white"
                            style="min-height: 66vh;"
                        ></iframe>

                        <img
                            v-else-if="previewBlobUrl"
                            :src="previewBlobUrl"
                            :alt="previewDoc?.original_name || 'Document preview'"
                            class="img-fluid rounded shadow-sm bg-white"
                            style="max-height: 68vh; object-fit: contain;"
                        />
                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn vault-outline-btn" data-bs-dismiss="modal">Close</button>
                        <button
                            v-if="previewDoc"
                            type="button"
                            class="btn btn-primary d-inline-flex align-items-center gap-1"
                            :disabled="downloadingId === previewDoc.id"
                            @click="download(previewDoc)"
                        >
                            <span v-if="downloadingId === previewDoc.id" class="spinner-border spinner-border-sm"></span>
                            <Icon v-else icon="ri:download-2-line" />
                            <span>Download</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffDocumentsCard — File-manager-grade document vault for staff
// memberships (ownerType: 'staff') and service providers ('worker'):
// multi-file drag-and-drop upload queue, Grid/List toggle, category
// filter, in-app PDF/Image blob preview, download, and safe delete.
// ---------------------------------------------------------------
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { Icon } from '@iconify/vue'

// API
import ServiceWorkersAPI from '@/api/serviceWorkers'

// Utils
import { formatDate } from '@/utils/dates'

const DOC_TYPE_OPTIONS = [
    { value: 'id_card', label: 'National ID / Passport' },
    { value: 'kra_pin', label: 'KRA PIN Certificate' },
    { value: 'contract', label: 'Contract / Agreement' },
    { value: 'certificate', label: 'Certificate / Permit' },
    { value: 'other', label: 'Other' },
]

const ALLOWED_EXTS = new Set(['pdf', 'png', 'jpg', 'jpeg', 'webp'])
const MAX_BYTES = 5 * 1024 * 1024

const props = defineProps({
    ownerType: { type: String, default: 'staff' }, // 'staff' | 'worker'
    ownerId: { type: [String, Number], required: true },
    documents: { type: Array, default: () => [] },
    canManage: { type: Boolean, default: false },
    embedded: { type: Boolean, default: false },
})

const emit = defineEmits(['changed', 'toast', 'error'])

const vaultInputId = computed(() => `vaultFiles-${props.ownerType}-${props.ownerId || 'new'}`)
const fileInput = ref(null)
const showDropzone = ref(false)
const isDragging = ref(false)
let dragDepth = 0

const viewMode = ref('grid')
const filterType = ref('all')
const searchQuery = ref('')
const pendingQueue = ref([])
const uploading = ref(false)
const downloadingId = ref('')
const deletingId = ref('')
const confirmDeleteId = ref('')

// In-app preview state
const previewModalEl = ref(null)
const previewDoc = ref(null)
const previewBlobUrl = ref('')
const previewIsPdf = ref(false)
const previewLoading = ref(false)
const previewError = ref('')
let previewBsModal = null

const filteredDocuments = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return props.documents.filter((d) => {
        if (filterType.value !== 'all' && d.doc_type !== filterType.value) return false
        if (!q) return true
        return [d.label, d.original_name, docTypeLabel(d.doc_type)]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q))
    })
})

function docSizeBytes(doc) {
    return Number(doc?.size ?? doc?.file_size_bytes ?? doc?.size_bytes ?? 0)
}

function docMimeType(doc) {
    return String(doc?.mime ?? doc?.mime_type ?? '')
}

const totalVaultBytes = computed(() =>
    props.documents.reduce((sum, d) => sum + docSizeBytes(d), 0),
)

const queueBytes = computed(() =>
    pendingQueue.value.reduce((sum, item) => sum + Number(item.file?.size || 0), 0),
)

function countByType(type) {
    return props.documents.filter((d) => d.doc_type === type).length
}

function docTypeLabel(type) {
    return DOC_TYPE_OPTIONS.find((o) => o.value === type)?.label || 'Document'
}

function fileExt(doc) {
    const raw = String(doc?.original_name || '').split('.').pop()?.toUpperCase()
    if (raw && raw.length <= 5 && doc?.original_name?.includes('.')) return raw
    return docMimeType(doc).includes('pdf') ? 'PDF' : 'FILE'
}

function isPdfDoc(doc) {
    return docMimeType(doc).includes('pdf')
        || String(doc?.original_name || '').toLowerCase().endsWith('.pdf')
}

function isImageDoc(doc) {
    if (docMimeType(doc).startsWith('image/')) return true
    return /\.(png|jpe?g|webp)$/i.test(String(doc?.original_name || ''))
}

function fileKindClass(doc) {
    if (isPdfDoc(doc)) return 'is-pdf'
    if (isImageDoc(doc)) return 'is-img'
    return 'is-doc'
}

function fileIcon(doc) {
    if (isPdfDoc(doc)) return 'ri:file-pdf-2-fill'
    if (isImageDoc(doc)) return 'ri:image-2-fill'
    return 'ri:file-text-line'
}

function formatSize(bytes) {
    const num = Number(bytes || 0)
    if (!num) return '—'
    if (num < 1024) return `${num} B`
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`
    return `${(num / (1024 * 1024)).toFixed(1)} MB`
}

function guessDocType(filename = '') {
    const lower = filename.toLowerCase()
    if (lower.includes('kra') || lower.includes('pin') || lower.includes('tax')) return 'kra_pin'
    if (lower.includes('contract') || lower.includes('agreement') || lower.includes('offer')) return 'contract'
    if (lower.includes('cert') || lower.includes('license') || lower.includes('permit')) return 'certificate'
    return 'id_card'
}

function stageFiles(fileList) {
    const files = Array.from(fileList || [])
    if (!files.length) return
    showDropzone.value = true

    for (const file of files) {
        const ext = file.name.split('.').pop()?.toLowerCase() || ''
        if (!ALLOWED_EXTS.has(ext) && !file.type.startsWith('image/') && file.type !== 'application/pdf') {
            emit('error', { title: 'Unsupported file', message: `${file.name} must be PDF, PNG, JPG, or WebP.` })
            continue
        }
        if (file.size > MAX_BYTES) {
            emit('error', { title: 'File too large', message: `${file.name} exceeds the 5 MB limit.` })
            continue
        }
        const isPdf = file.type === 'application/pdf' || ext === 'pdf'
        pendingQueue.value.push({
            key: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            file,
            docType: guessDocType(file.name),
            label: '',
            isPdf,
            thumbUrl: !isPdf && file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
            status: 'ready',
            error: '',
        })
    }
}

function toggleUploadZone() {
    showDropzone.value = !showDropzone.value
    if (!showDropzone.value) clearQueue()
}

function onFilesPicked(e) {
    stageFiles(e.target.files)
    if (fileInput.value) fileInput.value.value = ''
}

function onSectionDragEnter() {
    if (!props.canManage) return
    dragDepth += 1
    isDragging.value = true
}

function onSectionDragOver() {
    if (!props.canManage) return
    isDragging.value = true
}

function onSectionDragLeave() {
    if (!props.canManage) return
    dragDepth = Math.max(0, dragDepth - 1)
    if (dragDepth === 0) isDragging.value = false
}

function onFilesDropped(e) {
    if (!props.canManage) return
    dragDepth = 0
    isDragging.value = false
    if (e.dataTransfer?.files?.length) {
        stageFiles(e.dataTransfer.files)
    }
}

function removeQueuedFile(index) {
    const removed = pendingQueue.value.splice(index, 1)[0]
    if (removed?.thumbUrl) URL.revokeObjectURL(removed.thumbUrl)
}

function clearQueue() {
    for (const item of pendingQueue.value) {
        if (item.thumbUrl) URL.revokeObjectURL(item.thumbUrl)
    }
    pendingQueue.value = []
    if (fileInput.value) fileInput.value.value = ''
}

async function uploadQueue() {
    if (!pendingQueue.value.length || !props.ownerId) return
    uploading.value = true
    let uploadedCount = 0

    for (const item of pendingQueue.value) {
        if (item.status === 'done') continue
        item.status = 'uploading'
        item.error = ''
        try {
            const payload = {
                file: item.file,
                doc_type: item.docType,
                label: item.label || undefined,
            }
            if (props.ownerType === 'worker') {
                await ServiceWorkersAPI.uploadWorkerDocument(props.ownerId, payload)
            } else {
                await ServiceWorkersAPI.uploadStaffDocument(props.ownerId, payload)
            }
            item.status = 'done'
            uploadedCount += 1
        } catch (err) {
            console.error('Error uploading staff document:', err)
            item.status = 'error'
            item.error = err.response?.data?.message || 'Upload failed. Try again.'
        }
    }

    uploading.value = false
    const remaining = pendingQueue.value.filter((i) => i.status !== 'done')
    for (const doneItem of pendingQueue.value.filter((i) => i.status === 'done')) {
        if (doneItem.thumbUrl) URL.revokeObjectURL(doneItem.thumbUrl)
    }
    pendingQueue.value = remaining

    if (uploadedCount > 0) {
        if (!remaining.length) showDropzone.value = false
        emit('toast', {
            title: uploadedCount === 1 ? 'Document uploaded' : `${uploadedCount} documents uploaded`,
            message: 'Saved safely to the staff vault.',
        })
        emit('changed')
    }
    if (remaining.length) {
        emit('error', { title: 'Some uploads failed', message: 'Check the highlighted file errors and retry.' })
    }
}

function releasePreviewBlob() {
    if (previewBlobUrl.value) {
        URL.revokeObjectURL(previewBlobUrl.value)
        previewBlobUrl.value = ''
    }
}

async function openPreview(doc) {
    if (!doc?.id) return
    previewDoc.value = doc
    previewIsPdf.value = isPdfDoc(doc)
    previewError.value = ''
    releasePreviewBlob()
    previewLoading.value = true

    if (previewModalEl.value && window.bootstrap?.Modal) {
        previewBsModal = window.bootstrap.Modal.getOrCreateInstance(previewModalEl.value)
        previewBsModal.show()
    }

    try {
        const { data } = await ServiceWorkersAPI.downloadDocument(doc.id)
        const mime = data?.type || (previewIsPdf.value ? 'application/pdf' : docMimeType(doc) || 'application/octet-stream')
        const typedBlob = data instanceof Blob && data.type ? data : new Blob([data], { type: mime })
        previewIsPdf.value = mime.includes('pdf') || isPdfDoc(doc)
        previewBlobUrl.value = URL.createObjectURL(typedBlob)
    } catch (err) {
        console.error('Error loading preview:', err)
        previewError.value = err.response?.data?.message || 'Could not load document preview.'
    } finally {
        previewLoading.value = false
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
        confirmDeleteId.value = ''
        if (previewDoc.value?.id === doc.id) {
            previewBsModal?.hide()
        }
        emit('toast', { title: 'Document removed', message: `${doc.label || doc.original_name || 'Document'} was deleted.` })
        emit('changed')
    } catch (err) {
        console.error('Error removing document:', err)
        emit('error', { title: 'Could not delete', message: err.response?.data?.message || 'Please try again.' })
    } finally {
        deletingId.value = ''
    }
}

function handlePreviewHidden() {
    releasePreviewBlob()
    previewDoc.value = null
    previewError.value = ''
}

onMounted(() => {
    previewModalEl.value?.addEventListener('hidden.bs.modal', handlePreviewHidden)
})

onBeforeUnmount(() => {
    clearQueue()
    releasePreviewBlob()
    previewModalEl.value?.removeEventListener('hidden.bs.modal', handlePreviewHidden)
    previewBsModal?.dispose?.()
    previewBsModal = null
})
</script>
