<!--
  CreditNotes.List.vue — Return & Credit Notes (/sell/credit-notes)
  Owner & Manager only (enforced both in route meta and TenantRole backend middleware).
  Mirrors Receipts.List.vue & Tables.List.vue Manage layout.
-->
<template>
    <div class="container-fluid">
        <!-- Page Title & Primary Action -->
        <div class="row">
            <div class="col-12">
                <div class="page-title-box d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3">
                    <div>
                        <h4 class="mb-0 font-size-18 fw-bold text-dark">Credit Notes</h4>
                        <p class="text-muted font-size-12 mb-0 mt-1">
                            Whole or partial receipt returns, refunds, and damaged or expired stock disposals.
                        </p>
                    </div>
                    <button
                        type="button"
                        class="btn btn-primary d-inline-flex align-items-center gap-2 fw-semibold"
                        @click="showIssueModal = true"
                    >
                        <Icon icon="ri:refund-2-line" class="fs-5" />
                        <span>Issue Credit Note</span>
                    </button>
                </div>
            </div>
        </div>

        <!-- KPI Strip -->
        <div class="row mb-3">
            <div v-for="card in kpiCards" :key="card.key" class="col-6 col-xl-3 mb-2">
                <div
                    class="card mini-stats-wid flat-card mb-0 h-100"
                    :class="{ 'cursor-pointer': card.clickable }"
                    @click="card.onClick && card.onClick()"
                >
                    <div class="card-body p-3">
                        <div v-if="isLoading" class="d-flex flex-column gap-2">
                            <SkeletonLoader variant="text" width="55%" height="12px" />
                            <SkeletonLoader variant="text" width="70%" height="22px" />
                            <SkeletonLoader variant="text" width="60%" height="11px" />
                        </div>
                        <div v-else class="d-flex align-items-start justify-content-between gap-2">
                            <div class="min-w-0">
                                <p class="text-muted fw-medium font-size-12 mb-1 text-truncate">{{ card.label }}</p>
                                <h4 class="mb-1 fw-bold text-dark font-size-18 rcp-num">{{ card.value }}</h4>
                                <p class="text-muted font-size-11 mb-0 text-truncate">{{ card.note }}</p>
                            </div>
                            <span
                                class="tone-chip flex-shrink-0"
                                :style="{ backgroundColor: card.bg, color: card.color }"
                            >
                                <Icon :icon="card.icon" class="fs-5" />
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Filter & Table Card -->
        <div class="card flat-card overflow-hidden">
            <div class="card-body border-bottom p-3">
                <div class="staff-dash-toolbar d-flex flex-wrap align-items-center gap-2">
                    <button
                        type="button"
                        class="btn btn-light avatar-sm rounded-circle p-0 d-inline-flex align-items-center justify-content-center flex-shrink-0"
                        title="Refresh credit notes"
                        aria-label="Refresh credit notes"
                        @click="fetchCreditNotes(page)"
                    >
                        <Icon icon="ri:refresh-line" class="fs-5" :class="{ 'spin-anim': isLoading }" />
                    </button>

                    <!-- Search -->
                    <div class="flex-grow-1" style="min-width: 210px;">
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0 text-muted">
                                <Icon icon="ri:search-line" />
                            </span>
                            <input
                                v-model="searchQuery"
                                type="search"
                                class="form-control bg-light border-start-0"
                                placeholder="Search CRN-#, receipt #, item, customer, staff..."
                                @input="debouncedSearch"
                            />
                        </div>
                    </div>

                    <!-- Desktop Filters -->
                    <select v-model="reasonFilter" class="form-select w-auto d-none d-lg-block" @change="fetchCreditNotes(1)">
                        <option value="all">All reasons</option>
                        <option v-for="r in REASON_OPTIONS" :key="r.key" :value="r.key">{{ r.label }}</option>
                    </select>

                    <select v-model="dispositionFilter" class="form-select w-auto d-none d-lg-block" @change="fetchCreditNotes(1)">
                        <option value="all">All stock actions</option>
                        <option v-for="d in DISPOSITION_OPTIONS" :key="d.key" :value="d.key">{{ d.short }}</option>
                    </select>

                    <select v-model="processorFilter" class="form-select w-auto d-none d-xl-block" @change="fetchCreditNotes(1)">
                        <option value="all">Processed by: Anyone</option>
                        <option v-for="u in processorOptions" :key="u.id" :value="u.id">{{ u.name }}</option>
                    </select>

                    <button
                        v-if="hasActiveFilters"
                        type="button"
                        class="btn btn-white btn-sm"
                        @click="resetFilters"
                    >
                        Reset
                    </button>
                </div>
            </div>

            <!-- Error Banner -->
            <div v-if="loadError" class="p-4 text-center">
                <p class="text-danger mb-2">{{ loadError }}</p>
                <button type="button" class="btn btn-white btn-sm" @click="fetchCreditNotes(page)">Retry</button>
            </div>

            <!-- Table Skeleton -->
            <div v-else-if="isLoading" class="p-3 d-flex flex-column gap-2">
                <SkeletonLoader v-for="n in 6" :key="n" variant="text" height="46px" />
            </div>

            <!-- Empty State -->
            <div v-else-if="creditNotes.length === 0" class="text-center py-5 px-3">
                <div class="avatar-md mx-auto mb-3 rounded-circle bg-light d-flex align-items-center justify-content-center">
                    <Icon icon="ri:refund-2-line" class="fs-2 text-muted" />
                </div>
                <h5 class="fw-bold text-dark mb-1">No credit notes found</h5>
                <p class="text-muted font-size-13 mb-3">
                    {{ hasActiveFilters ? 'Try clearing or widening your filters.' : 'Issue a return note from any receipt or click below.' }}
                </p>
                <button type="button" class="btn btn-primary btn-sm" @click="showIssueModal = true">
                    Issue Credit Note
                </button>
            </div>

            <!-- Desktop Table -->
            <template v-else>
                <div class="table-responsive d-none d-md-block">
                    <table class="table table-hover align-middle doc-table mb-0 font-size-13">
                        <thead class="table-light text-nowrap">
                            <tr>
                                <th>Credit Note</th>
                                <th>Original Receipt</th>
                                <th>Returned Items &amp; Stock</th>
                                <th>Reason</th>
                                <th>Processed By</th>
                                <th class="text-end">Refunded</th>
                                <th class="text-end">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="cn in creditNotes"
                                :key="cn.id"
                                class="rcp-row"
                                @click="openCreditNote(cn)"
                            >
                                <td>
                                    <div class="fw-bold font-monospace text-dark">{{ cn.credit_note_number }}</div>
                                    <span class="badge bg-light text-muted border font-size-10 text-capitalize">
                                        {{ cn.return_type === 'partial' ? 'Partial return' : 'Full return' }}
                                    </span>
                                </td>
                                <td @click.stop>
                                    <button
                                        v-if="cn.order?.id"
                                        type="button"
                                        class="btn btn-link btn-sm p-0 font-monospace fw-semibold"
                                        @click="openLinkedReceipt(cn.order.id)"
                                    >
                                        {{ cn.order.order_number }}
                                    </button>
                                    <div class="font-size-11 text-muted">{{ cn.customer?.name || 'Walk-in' }}</div>
                                </td>
                                <td>
                                    <div class="font-size-12 text-dark text-truncate" style="max-width: 240px;">
                                        {{ itemSummaryText(cn.items) }}
                                    </div>
                                    <div class="d-flex flex-wrap gap-1 mt-1">
                                        <span
                                            v-if="cn.restocked_count > 0"
                                            class="badge font-size-10"
                                            :style="getDispositionMeta('restock').style"
                                        >
                                            Restocked ({{ cn.restocked_count }})
                                        </span>
                                        <span
                                            v-if="cn.disposed_count > 0"
                                            class="badge font-size-10"
                                            :style="getDispositionMeta('damage').style"
                                        >
                                            Disposed ({{ cn.disposed_count }})
                                        </span>
                                    </div>
                                </td>
                                <td>
                                    <span class="badge font-size-11" :style="getReasonMeta(cn.reason_code).style">
                                        {{ getReasonMeta(cn.reason_code).label }}
                                    </span>
                                    <div v-if="cn.reason_notes" class="font-size-11 text-muted text-truncate mt-1" style="max-width: 190px;">
                                        {{ cn.reason_notes }}
                                    </div>
                                </td>
                                <td>
                                    <div class="fw-medium text-dark">{{ cn.processed_by?.name || 'Manager' }}</div>
                                    <div class="font-size-11 text-muted">{{ formatDateTime(cn.processed_at) }}</div>
                                </td>
                                <td class="text-end rcp-num text-nowrap">
                                    <div class="fw-bold text-danger">−{{ formatKES(cn.total_refunded) }}</div>
                                    <div class="font-size-11 text-muted">{{ getRefundMethodLabel(cn.refund_method, true) }}</div>
                                </td>
                                <td class="text-end text-nowrap" @click.stop>
                                    <button
                                        type="button"
                                        class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                                        @click="openCreditNote(cn)"
                                    >
                                        <Icon icon="ri:eye-line" class="font-size-14 text-primary" />
                                        <span>View</span>
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Mobile Cards -->
                <div class="d-md-none p-3 d-flex flex-column gap-2">
                    <div
                        v-for="cn in creditNotes"
                        :key="cn.id"
                        class="p-3 rounded-2 bg-white border rcp-mobile-card"
                        @click="openCreditNote(cn)"
                    >
                        <div class="d-flex justify-content-between align-items-start gap-2">
                            <div class="min-w-0">
                                <div class="font-monospace fw-bold text-dark font-size-13">{{ cn.credit_note_number }}</div>
                                <div class="font-size-12 text-muted">
                                    {{ cn.order?.order_number }} · {{ cn.customer?.name || 'Walk-in' }}
                                </div>
                            </div>
                            <div class="text-end rcp-num flex-shrink-0">
                                <div class="fw-bold text-danger font-size-14">−{{ formatKES(cn.total_refunded) }}</div>
                                <span class="badge font-size-10" :style="getReasonMeta(cn.reason_code).style">
                                    {{ getReasonMeta(cn.reason_code).label }}
                                </span>
                            </div>
                        </div>
                        <div class="font-size-12 text-dark mt-2">{{ itemSummaryText(cn.items) }}</div>
                        <div class="d-flex justify-content-between align-items-center mt-2 pt-2 border-top font-size-11 text-muted">
                            <span>By {{ cn.processed_by?.name || 'Manager' }}</span>
                            <span>{{ formatDateTime(cn.processed_at) }}</span>
                        </div>
                    </div>
                </div>

                <!-- Pagination -->
                <div v-if="lastPage > 1" class="card-footer bg-white d-flex justify-content-between align-items-center">
                    <small class="text-muted">Page {{ page }} of {{ lastPage }} · {{ total }} total</small>
                    <div class="d-flex gap-2">
                        <button type="button" class="btn btn-sm btn-white" :disabled="page <= 1" @click="fetchCreditNotes(page - 1)">Prev</button>
                        <button type="button" class="btn btn-sm btn-white" :disabled="page >= lastPage" @click="fetchCreditNotes(page + 1)">Next</button>
                    </div>
                </div>
            </template>
        </div>

        <!-- Issue New Credit Note Modal (with Receipt Search) -->
        <CreateReturnNoteModal
            :open="showIssueModal"
            @close="showIssueModal = false"
            @created="onCreditNoteCreated"
            @open-receipt="onOpenReceiptFromReturn"
        />

        <!-- View / Print Credit Note Modal -->
        <CreditNoteDetailsModal
            :open="showDetailModal"
            :credit-note="selectedCreditNote"
            :loading="loadingDetail"
            @close="showDetailModal = false"
            @open-receipt="openLinkedReceipt"
        />

        <!-- Linked Receipt Modal -->
        <ReceiptDetailsModal
            :open="showReceiptModal"
            :order="selectedReceipt"
            :loading="loadingReceipt"
            :is-reprint="true"
            :auto-print-mode="receiptAutoPrintMode"
            @close="closeLinkedReceipt"
            @returned="onReceiptReturned"
        />

        <ImageToast
            :status="toastStatus"
            :title="toastTitle"
            :message="toastMessage"
            :image="toastImage"
            :image-height="64"
            @hide="toastStatus = null"
        />
    </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { Icon } from "@iconify/vue";

import creditNotesApi from "@/api/creditNotes";
import salesApi from "@/api/sales";

import SkeletonLoader from "@/components/Loaders/SkeletonLoader.vue";
import ImageToast from "@/components/ImageToast.vue";
import CreateReturnNoteModal from "./components/CreateReturnNoteModal.vue";
import CreditNoteDetailsModal from "./components/CreditNoteDetailsModal.vue";
import ReceiptDetailsModal from "./components/ReceiptDetailsModal.vue";

import { formatKES } from "@/utils/currency";
import {
    DISPOSITION_OPTIONS,
    REASON_OPTIONS,
    formatReturnQty,
    getDispositionMeta,
    getReasonMeta,
    getRefundMethodLabel,
} from "./helpers/creditNoteMeta";
import successImage from "@/assets/images/icons/check.png";
import errorImage from "@/assets/images/icons/error.png";

const route = useRoute();

const creditNotes = ref([]);
const isLoading = ref(false);
const loadError = ref("");
const page = ref(1);
const lastPage = ref(1);
const total = ref(0);
const processorOptions = ref([]);

const searchQuery = ref("");
const reasonFilter = ref("all");
const dispositionFilter = ref("all");
const processorFilter = ref("all");

const summary = ref({
    total_credit_notes: 0,
    total_refunded: 0,
    cash_refunded: 0,
    total_items_returned: 0,
    restocked_qty: 0,
    disposed_qty: 0,
});

const showIssueModal = ref(false);
const showDetailModal = ref(false);
const selectedCreditNote = ref(null);
const loadingDetail = ref(false);

const showReceiptModal = ref(false);
const selectedReceipt = ref(null);
const loadingReceipt = ref(false);

const toastStatus = ref(null);
const toastTitle = ref("");
const toastMessage = ref("");
const toastImage = ref(null);
let searchTimer = null;

function showToast(status, title, message) {
    toastStatus.value = status;
    toastTitle.value = title;
    toastMessage.value = message;
    toastImage.value = status === "success" ? successImage : status === "error" ? errorImage : null;
}

const kpiCards = computed(() => [
    {
        key: "total",
        label: "Credit Notes Issued",
        value: Number(summary.value.total_credit_notes || 0).toLocaleString(),
        note: `${formatReturnQty(summary.value.total_items_returned)} items returned`,
        icon: "ri:refund-2-line",
        bg: "#eff6ff",
        color: "#2563eb",
        clickable: false,
    },
    {
        key: "refunded",
        label: "Total Refunded",
        value: formatKES(summary.value.total_refunded),
        note: `Cash payout: ${formatKES(summary.value.cash_refunded)}`,
        icon: "ri:money-dollar-circle-line",
        bg: "#fef2f2",
        color: "#dc2626",
        clickable: false,
    },
    {
        key: "restocked",
        label: "Returned to Shelf",
        value: formatReturnQty(summary.value.restocked_qty),
        note: "Click to filter restocked",
        icon: "ri:inbox-archive-line",
        bg: "#ecfdf5",
        color: "#059669",
        clickable: true,
        onClick: () => {
            dispositionFilter.value = dispositionFilter.value === "restock" ? "all" : "restock";
            fetchCreditNotes(1);
        },
    },
    {
        key: "disposed",
        label: "Damaged / Expired",
        value: formatReturnQty(summary.value.disposed_qty),
        note: "Disposed — kept off shelf",
        icon: "ri:delete-bin-6-line",
        bg: "#fffbeb",
        color: "#d97706",
        clickable: true,
        onClick: () => {
            dispositionFilter.value = dispositionFilter.value === "damage" ? "all" : "damage";
            fetchCreditNotes(1);
        },
    },
]);

const hasActiveFilters = computed(() =>
    Boolean(searchQuery.value.trim()) ||
    reasonFilter.value !== "all" ||
    dispositionFilter.value !== "all" ||
    processorFilter.value !== "all"
);

function resetFilters() {
    searchQuery.value = "";
    reasonFilter.value = "all";
    dispositionFilter.value = "all";
    processorFilter.value = "all";
    fetchCreditNotes(1);
}

function debouncedSearch() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => fetchCreditNotes(1), 280);
}

async function fetchCreditNotes(targetPage = 1) {
    isLoading.value = true;
    loadError.value = "";
    page.value = targetPage;

    try {
        const res = await creditNotesApi.list({
            page: targetPage,
            per_page: 20,
            search: searchQuery.value.trim() || undefined,
            reason_code: reasonFilter.value !== "all" ? reasonFilter.value : undefined,
            disposition: dispositionFilter.value !== "all" ? dispositionFilter.value : undefined,
            processed_by: processorFilter.value !== "all" ? processorFilter.value : undefined,
        });
        creditNotes.value = res.data?.data || [];
        const meta = res.data?.meta || {};
        lastPage.value = meta.last_page || 1;
        total.value = meta.total || creditNotes.value.length;
        if (meta.summary) summary.value = { ...summary.value, ...meta.summary };
        if (Array.isArray(meta.processors)) processorOptions.value = meta.processors;
    } catch (err) {
        loadError.value = err?.response?.data?.message || "Could not load credit notes.";
    } finally {
        isLoading.value = false;
    }
}

async function openCreditNote(cn) {
    if (!cn?.id) return;
    selectedCreditNote.value = cn;
    showDetailModal.value = true;
    loadingDetail.value = true;
    try {
        const res = await creditNotesApi.get(cn.id);
        selectedCreditNote.value = res.data?.data || cn;
    } catch {
        // Keep stub visible if offline
    } finally {
        loadingDetail.value = false;
    }
}

async function openLinkedReceipt(orderId, printMode = null) {
    if (!orderId) return;
    showDetailModal.value = false;
    receiptAutoPrintMode.value = printMode;
    showReceiptModal.value = true;
    loadingReceipt.value = true;
    try {
        const res = await salesApi.get(orderId);
        selectedReceipt.value = res.data?.order || res.data?.data || null;
    } finally {
        loadingReceipt.value = false;
    }
}

function closeLinkedReceipt() {
    showReceiptModal.value = false;
    receiptAutoPrintMode.value = null;
}

const receiptAutoPrintMode = ref(null);

function onCreditNoteCreated(cn) {
    showToast("success", "Credit Note Issued", `${cn?.credit_note_number || "Return"} saved successfully.`);
    fetchCreditNotes(1);
}

async function onOpenReceiptFromReturn({ order, mode }) {
    showIssueModal.value = false;
    if (order?.id) {
        await openLinkedReceipt(order.id, mode || "preview");
    }
}

function onReceiptReturned(cn) {
    showToast("success", "Credit Note Issued", `${cn?.credit_note_number || "Return"} saved successfully.`);
    fetchCreditNotes(1);
    if (selectedReceipt.value?.id) openLinkedReceipt(selectedReceipt.value.id);
}

function itemSummaryText(items) {
    if (!Array.isArray(items) || items.length === 0) return "No items";
    return items.map((i) => `${formatReturnQty(i.returned_quantity)}× ${i.product_name}`).join(", ");
}

function formatDateTime(ts) {
    if (!ts) return "—";
    const d = new Date(ts);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
}

watch(
    () => route.query.search,
    (q) => {
        if (typeof q === "string" && q !== searchQuery.value) {
            searchQuery.value = q;
            fetchCreditNotes(1);
        }
    }
);

onMounted(() => {
    if (typeof route.query.search === "string") {
        searchQuery.value = route.query.search;
    }
    fetchCreditNotes(1);
});
</script>
