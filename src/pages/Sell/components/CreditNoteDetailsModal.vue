<!--
  CreditNoteDetailsModal (8 Dec 2026)

  Inspect & print a Credit / Return Note (`CRN-YYYYMMDD-XXXX`) in clean PaySol paper layout,
  showing who processed it, returned items, Restock vs. Disposal dispositions, and receipt link.
-->
<template>
    <Teleport to="body">
        <div
            v-if="open"
            class="modal fade show d-block"
            tabindex="-1"
            role="dialog"
            aria-modal="true"
            style="background-color: rgba(15, 23, 42, 0.52); z-index: 1060;"
            @click.self="$emit('close')"
        >
            <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg modal-fullscreen-sm-down">
                <div class="modal-content border rounded-3 bg-white overflow-hidden">
                    <!-- Header -->
                    <div class="modal-header bg-white border-bottom py-3 px-4">
                        <div class="d-flex align-items-center gap-2 min-w-0">
                            <div
                                class="d-flex align-items-center justify-content-center rounded-2 bg-light text-dark border flex-shrink-0"
                                style="width: 38px; height: 38px;"
                            >
                                <Icon icon="ri:refund-2-line" class="fs-5 text-danger" />
                            </div>
                            <div class="min-w-0">
                                <h5 class="modal-title fw-bold text-dark mb-0 font-monospace font-size-15">
                                    {{ creditNote?.credit_note_number || "Credit Note" }}
                                </h5>
                                <small class="text-muted font-size-12 text-truncate d-block">
                                    {{ creditNote?.order?.order_number ? `Against ${creditNote.order.order_number}` : "Return & Refund Note" }}
                                    <template v-if="creditNote?.processed_by?.name"> · Processed by {{ creditNote.processed_by.name }}</template>
                                </small>
                            </div>
                        </div>
                        <button type="button" class="btn-close shadow-none" aria-label="Close" @click="$emit('close')"></button>
                    </div>

                    <!-- Body -->
                    <div class="modal-body p-3 p-md-4 bg-light d-flex flex-column gap-3" style="overscroll-behavior: contain;">
                        <div v-if="loading" class="card flat-card mb-0">
                            <div class="card-body p-3 d-flex flex-column gap-2">
                                <SkeletonLoader variant="text" height="44px" />
                                <SkeletonLoader variant="text" height="80px" />
                            </div>
                        </div>

                        <template v-else-if="creditNote">
                            <!-- Summary Cards -->
                            <div class="row g-2">
                                <div class="col-6 col-sm-3">
                                    <div class="bg-white border rounded-3 p-2 h-100">
                                        <div class="font-size-11 text-muted">Total Refunded</div>
                                        <div class="fw-bold font-size-14 text-danger">−{{ formatKES(creditNote.total_refunded) }}</div>
                                    </div>
                                </div>
                                <div class="col-6 col-sm-3">
                                    <div class="bg-white border rounded-3 p-2 h-100">
                                        <div class="font-size-11 text-muted">Refund Method</div>
                                        <div class="fw-semibold font-size-13 text-dark">
                                            {{ getRefundMethodLabel(creditNote.refund_method) }}
                                        </div>
                                        <div v-if="creditNote.refund_reference" class="font-size-11 font-monospace text-muted text-truncate">
                                            {{ creditNote.refund_reference }}
                                        </div>
                                    </div>
                                </div>
                                <div class="col-6 col-sm-3">
                                    <div class="bg-white border rounded-3 p-2 h-100">
                                        <div class="font-size-11 text-muted">Reason</div>
                                        <span class="badge font-size-11 mt-1" :style="getReasonMeta(creditNote.reason_code).style">
                                            {{ getReasonMeta(creditNote.reason_code).label }}
                                        </span>
                                    </div>
                                </div>
                                <div class="col-6 col-sm-3">
                                    <div class="bg-white border rounded-3 p-2 h-100">
                                        <div class="font-size-11 text-muted">Processed By</div>
                                        <div class="fw-semibold font-size-13 text-dark text-truncate">
                                            {{ creditNote.processed_by?.name || "Manager" }}
                                        </div>
                                        <div class="font-size-11 text-muted">{{ formatDateTime(creditNote.processed_at) }}</div>
                                    </div>
                                </div>
                            </div>

                            <!-- Metadata & Reason Notes -->
                            <div class="bg-white border rounded-3 p-3 d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-12">
                                <div>
                                    <span class="text-muted">Receipt:</span>
                                    <button
                                        v-if="creditNote.order?.id"
                                        type="button"
                                        class="btn btn-link btn-sm p-0 ms-1 fw-bold font-monospace align-baseline"
                                        @click="$emit('open-receipt', creditNote.order.id)"
                                    >
                                        {{ creditNote.order.order_number }}
                                    </button>
                                    <span class="mx-2 text-muted">·</span>
                                    <span class="text-muted">Customer:</span>
                                    <strong class="text-dark ms-1">{{ creditNote.customer?.name || "Walk-in" }}</strong>
                                    <span v-if="creditNote.branch?.name" class="text-muted ms-2">· {{ creditNote.branch.name }}</span>
                                </div>
                                <span v-if="creditNote.shift?.shift_number" class="badge bg-light text-muted border font-monospace">
                                    Shift {{ creditNote.shift.shift_number }}
                                </span>
                            </div>

                            <div v-if="creditNote.reason_notes" class="bg-white border rounded-3 px-3 py-2 font-size-12 text-dark">
                                <span class="text-muted fw-semibold me-1">Notes:</span>{{ creditNote.reason_notes }}
                            </div>

                            <!-- Line Items Table -->
                            <div class="bg-white border rounded-3 overflow-hidden">
                                <div class="px-3 py-2 bg-light border-bottom d-flex justify-content-between align-items-center">
                                    <span class="fw-bold font-size-12 text-dark text-uppercase">Returned Items &amp; Stock Action</span>
                                    <span class="font-size-12 text-muted">
                                        {{ (creditNote.items || []).length }} line{{ (creditNote.items || []).length === 1 ? '' : 's' }}
                                    </span>
                                </div>
                                <div class="table-responsive">
                                    <table class="table align-middle mb-0 font-size-13">
                                        <thead class="table-light">
                                            <tr>
                                                <th>Item</th>
                                                <th class="text-end">Qty</th>
                                                <th>Stock Disposition</th>
                                                <th class="text-end">Refund</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-for="item in creditNote.items || []" :key="item.id">
                                                <td>
                                                    <div class="fw-semibold text-dark">{{ item.product_name }}</div>
                                                    <div v-if="item.item_reason" class="font-size-11 text-muted">{{ item.item_reason }}</div>
                                                </td>
                                                <td class="text-end fw-semibold">
                                                    {{ formatReturnQty(item.returned_quantity) }}
                                                    <small class="text-muted d-block font-size-11">of {{ formatReturnQty(item.sold_quantity) }}</small>
                                                </td>
                                                <td>
                                                    <span
                                                        class="badge font-size-11 d-inline-flex align-items-center gap-1"
                                                        :style="getDispositionMeta(item.disposition).style"
                                                    >
                                                        <Icon :icon="getDispositionMeta(item.disposition).icon" class="font-size-12" />
                                                        <span>{{ getDispositionMeta(item.disposition).label }}</span>
                                                    </span>
                                                </td>
                                                <td class="text-end fw-bold text-danger">
                                                    −{{ formatKES(item.refund_amount) }}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </template>
                    </div>

                    <!-- Footer -->
                    <div class="modal-footer bg-white border-top py-3 px-4 d-flex justify-content-between align-items-center gap-2">
                        <button type="button" class="btn btn-white" @click="$emit('close')">Close</button>
                        <button
                            v-if="creditNote"
                            type="button"
                            class="btn btn-primary d-inline-flex align-items-center gap-2"
                            @click="printCreditNote"
                        >
                            <Icon icon="ri:printer-line" class="fs-5" />
                            <span>Print Credit Note</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<script setup>
import { Icon } from "@iconify/vue";
import SkeletonLoader from "@/components/Loaders/SkeletonLoader.vue";
import { formatKES } from "@/utils/currency";
import {
    formatReturnQty,
    getDispositionMeta,
    getReasonMeta,
    getRefundMethodLabel,
    printCreditNoteDocument,
} from "@/pages/Sell/helpers/creditNoteMeta";

const props = defineProps({
    open: { type: Boolean, default: false },
    creditNote: { type: Object, default: null },
    loading: { type: Boolean, default: false },
});

defineEmits(["close", "open-receipt"]);

function formatDateTime(ts) {
    if (!ts) return "—";
    const d = new Date(ts);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
}

function printCreditNote() {
    printCreditNoteDocument(props.creditNote);
}
</script>
