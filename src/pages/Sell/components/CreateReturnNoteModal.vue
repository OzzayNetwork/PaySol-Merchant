<!--
  CreateReturnNoteModal (8 Dec 2026)

  Owner / Manager modal to issue whole or partial Credit / Return Notes (`CRN-...`)
  either directly from a receipt or by searching a receipt number inside Sales > Credit Notes.
  Supports per-line return quantities and Restock vs. Damaged / Expired disposal.
-->
<template>
    <Teleport to="body">
        <div
            v-if="open"
            class="modal fade show d-block"
            tabindex="-1"
            role="dialog"
            aria-modal="true"
            style="background-color: rgba(15, 23, 42, 0.56); z-index: 1068;"
            @click.self="handleClose"
        >
            <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg modal-fullscreen-sm-down">
                <div class="modal-content border rounded-3 bg-white overflow-hidden">
                    <!-- Header -->
                    <div class="modal-header bg-white border-bottom py-3 px-4">
                        <div class="d-flex align-items-center gap-2 min-w-0">
                            <div
                                class="d-flex align-items-center justify-content-center rounded-2 border flex-shrink-0"
                                :class="createdNote ? 'bg-success-subtle text-success border-success-subtle' : 'bg-danger-subtle text-danger border-danger-subtle'"
                                style="width: 38px; height: 38px;"
                            >
                                <Icon :icon="createdNote ? 'ri:checkbox-circle-line' : 'ri:refund-2-line'" class="fs-5" />
                            </div>
                            <div class="min-w-0">
                                <h5 class="modal-title fw-bold text-dark mb-0 font-size-15">
                                    {{ createdNote ? `Return Issued · ${createdNote.credit_note_number}` : "Issue Credit / Return Note" }}
                                </h5>
                                <small class="text-muted font-size-12 text-truncate d-block">
                                    <template v-if="createdNote">
                                        Against receipt {{ activeOrder?.order_number }} · {{ activeOrder?.customer?.name || "Walk-in" }}
                                    </template>
                                    <template v-else>
                                        {{ activeOrder ? `Receipt ${activeOrder.order_number} · ${activeOrder.customer?.name || 'Walk-in'}` : 'Search for a completed receipt to return' }}
                                    </template>
                                </small>
                            </div>
                        </div>
                        <button
                            type="button"
                            class="btn-close shadow-none"
                            :disabled="submitting"
                            aria-label="Close"
                            @click="handleClose"
                        ></button>
                    </div>

                    <!-- Body -->
                    <div class="modal-body p-3 p-md-4 bg-light d-flex flex-column gap-3" style="overscroll-behavior: contain;">
                        <!-- Success View after issuing credit note -->
                        <div v-if="createdNote" class="d-flex flex-column gap-3">
                            <div class="card flat-card mb-0 border-success-subtle">
                                <div class="card-body p-4 text-center">
                                    <div
                                        class="d-inline-flex align-items-center justify-content-center rounded-circle bg-success-subtle text-success mb-3"
                                        style="width: 56px; height: 56px;"
                                    >
                                        <Icon icon="ri:check-double-line" class="fs-2" />
                                    </div>
                                    <h5 class="fw-bold text-dark mb-1">
                                        Credit Note {{ createdNote.credit_note_number }} Saved
                                    </h5>
                                    <p class="text-muted font-size-13 mb-3">
                                        {{ createdNote.return_type === "full" ? "Full return recorded — stock & commissions adjusted." : "Partial return recorded — customer receipt shows adjusted net total." }}
                                    </p>

                                    <div class="row g-2 text-start">
                                        <div class="col-12 col-sm-4">
                                            <div class="bg-light border rounded-3 p-2 h-100">
                                                <div class="font-size-11 text-muted">Credited / Refunded</div>
                                                <div class="fw-bold font-size-15 text-danger">−{{ formatKES(createdNote.total_refunded) }}</div>
                                                <div class="font-size-11 text-muted">{{ getRefundMethodLabel(createdNote.refund_method) }}</div>
                                            </div>
                                        </div>
                                        <div class="col-6 col-sm-4">
                                            <div class="bg-light border rounded-3 p-2 h-100">
                                                <div class="font-size-11 text-muted">Items Returned</div>
                                                <div class="fw-bold font-size-15 text-dark">
                                                    {{ (createdNote.items || []).length }} line{{ (createdNote.items || []).length === 1 ? "" : "s" }}
                                                </div>
                                                <div class="font-size-11 text-muted">{{ getReasonMeta(createdNote.reason_code).label }}</div>
                                            </div>
                                        </div>
                                        <div class="col-6 col-sm-4">
                                            <div class="bg-light border rounded-3 p-2 h-100">
                                                <div class="font-size-11 text-muted">Updated Receipt Net</div>
                                                <div class="fw-bold font-size-15 text-dark">{{ formatKES(updatedReceiptNetTotal) }}</div>
                                                <div class="font-size-11 text-muted">
                                                    {{ updatedReceiptNetTotal <= 0.009 ? "Fully refunded" : `Of ${formatKES(activeOrder?.total_amount)} original` }}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Print Actions Card -->
                            <div class="card flat-card mb-0">
                                <div class="card-body p-3">
                                    <div class="fw-bold text-dark font-size-13 mb-2">Choose what to print or share</div>
                                    <div class="row g-2">
                                        <div class="col-12 col-sm-6">
                                            <button
                                                type="button"
                                                class="btn btn-white w-100 d-flex align-items-center justify-content-center gap-2 py-2 fw-semibold"
                                                @click="printCreditNote"
                                            >
                                                <Icon icon="ri:refund-2-line" class="fs-5 text-danger" />
                                                <span>Print Return Note</span>
                                            </button>
                                        </div>
                                        <div class="col-12 col-sm-6">
                                            <button
                                                type="button"
                                                class="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2 py-2 fw-semibold"
                                                :disabled="loadingUpdatedOrder"
                                                @click="handleOpenUpdatedReceipt('print')"
                                            >
                                                <span v-if="loadingUpdatedOrder" class="spinner-border spinner-border-sm" role="status"></span>
                                                <Icon v-else icon="ri:printer-line" class="fs-5" />
                                                <span>Print Updated Receipt</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div class="text-center mt-2">
                                        <button
                                            type="button"
                                            class="btn btn-link btn-sm text-muted font-size-12 text-decoration-none"
                                            :disabled="loadingUpdatedOrder"
                                            @click="handleOpenUpdatedReceipt('preview')"
                                        >
                                            <Icon icon="ri:eye-line" class="me-1 align-middle" />
                                            Preview updated receipt paper first (58mm / 80mm / A4)
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Step 0: Receipt Picker when opened standalone from Credit Notes -->
                        <div v-else-if="!order && !activeOrder" class="card flat-card mb-0">
                            <div class="card-body p-3">
                                <label for="crn-receipt-search" class="form-label fw-semibold font-size-13 text-dark mb-2">
                                    Find Receipt to Return
                                </label>
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0 text-muted">
                                        <Icon icon="ri:search-line" />
                                    </span>
                                    <input
                                        id="crn-receipt-search"
                                        v-model="receiptQuery"
                                        type="search"
                                        class="form-control border-start-0"
                                        placeholder="Type receipt # (e.g. ORD-2026...), customer name, or phone..."
                                        @input="debouncedSearchReceipts"
                                    />
                                </div>

                                <div v-if="searchingReceipts" class="mt-3 d-flex flex-column gap-2">
                                    <SkeletonLoader variant="text" height="44px" />
                                    <SkeletonLoader variant="text" height="44px" />
                                </div>
                                <div v-else-if="receiptResults.length" class="list-group mt-3">
                                    <button
                                        v-for="r in receiptResults"
                                        :key="r.id"
                                        type="button"
                                        class="list-group-item list-group-item-action d-flex align-items-center justify-content-between gap-2 py-2"
                                        @click="pickReceipt(r.id)"
                                    >
                                        <div class="min-w-0">
                                            <div class="fw-bold font-monospace font-size-13 text-dark">
                                                {{ r.order_number }}
                                            </div>
                                            <div class="font-size-12 text-muted text-truncate">
                                                {{ r.customer?.name || 'Walk-in' }} · {{ formatDateShort(r.created_at) }}
                                            </div>
                                        </div>
                                        <div class="text-end flex-shrink-0">
                                            <div class="fw-bold font-size-13 text-dark">{{ formatKES(r.total_amount) }}</div>
                                            <span
                                                v-if="r.return_policy && !r.return_policy.within_window"
                                                class="badge bg-warning-subtle text-warning border border-warning-subtle font-size-10"
                                            >
                                                {{ r.return_policy.can_override ? `Past ${r.return_policy.window_days}d · Owner override` : `Past ${r.return_policy.window_days}d limit` }}
                                            </span>
                                            <span v-else class="badge bg-light text-muted border font-size-10">
                                                {{ r.order_status === 'partially_refunded' ? 'Partly returned' : 'Returnable' }}
                                            </span>
                                        </div>
                                    </button>
                                </div>
                                <div v-else class="text-center text-muted font-size-12 py-4">
                                    No returnable receipts matched "{{ receiptQuery }}".
                                </div>
                            </div>
                        </div>

                        <!-- Loading full receipt details -->
                        <div v-else-if="loadingOrder" class="card flat-card mb-0">
                            <div class="card-body p-3 d-flex flex-column gap-2">
                                <SkeletonLoader variant="text" height="48px" />
                                <SkeletonLoader variant="text" height="72px" />
                                <SkeletonLoader variant="text" height="72px" />
                            </div>
                        </div>

                        <template v-else-if="activeOrder">
                            <!-- Order Summary Header -->
                            <div class="card flat-card mb-0">
                                <div class="card-body p-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
                                    <div class="d-flex align-items-center gap-2 flex-wrap">
                                        <span class="badge bg-primary-subtle text-primary font-monospace px-2 py-1 font-size-12">
                                            {{ activeOrder.order_number }}
                                        </span>
                                        <span class="font-size-12 text-muted">
                                            {{ activeOrder.customer?.name || 'Walk-in customer' }}
                                            <template v-if="activeOrder.branch?.name"> · {{ activeOrder.branch.name }}</template>
                                        </span>
                                        <button
                                            v-if="!order"
                                            type="button"
                                            class="btn btn-sm btn-white py-0 px-2 font-size-11"
                                            @click="activeOrder = null"
                                        >
                                            Change receipt
                                        </button>
                                    </div>

                                    <!-- Whole vs Partial Return Mode Switcher -->
                                    <div class="ps-segmented" role="tablist" aria-label="Return scope">
                                        <button
                                            type="button"
                                            class="ps-segmented-btn"
                                            :class="{ 'is-active': returnScope === 'partial' }"
                                            @click="setReturnScope('partial')"
                                        >
                                            Pick items &amp; qty
                                        </button>
                                        <button
                                            type="button"
                                            class="ps-segmented-btn"
                                            :class="{ 'is-active': returnScope === 'full' }"
                                            @click="setReturnScope('full')"
                                        >
                                            Whole receipt
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Return Window Policy Alert (8 Dec 2026) -->
                            <div
                                v-if="returnPolicy && !returnPolicy.within_window"
                                class="alert py-2 px-3 mb-0 font-size-12 d-flex flex-column gap-2"
                                :class="returnPolicy.can_override ? 'alert-warning border-warning-subtle' : 'alert-danger border-danger-subtle'"
                            >
                                <div class="d-flex align-items-start gap-2">
                                    <Icon
                                        :icon="returnPolicy.can_override ? 'ri:time-line' : 'ri:lock-2-line'"
                                        class="fs-5 flex-shrink-0 mt-0.5"
                                    />
                                    <div>
                                        <div class="fw-bold font-size-13">
                                            {{ returnPolicy.can_override ? `Receipt past ${returnPolicy.window_days}-day return limit (${returnPolicy.days_elapsed} days old)` : `Return window closed (${returnPolicy.days_elapsed} days old)` }}
                                        </div>
                                        <div>{{ returnPolicy.blocked_reason }}</div>
                                    </div>
                                </div>
                                <label
                                    v-if="returnPolicy.can_override"
                                    class="d-flex align-items-center gap-2 bg-white bg-opacity-75 rounded-2 px-2 py-2 border border-warning-subtle mb-0 cursor-pointer"
                                >
                                    <input
                                        v-model="overrideExpiredWindow"
                                        type="checkbox"
                                        class="form-check-input mt-0 flex-shrink-0"
                                        style="width: 18px; height: 18px;"
                                    />
                                    <span class="fw-semibold text-dark font-size-12">
                                        Owner exception: approve late return (requires explanation note below)
                                    </span>
                                </label>
                            </div>

                            <!-- Error alert -->
                            <div v-if="submitError" class="alert alert-danger py-2 px-3 mb-0 font-size-13 d-flex align-items-center gap-2">
                                <Icon icon="ri:error-warning-line" class="fs-5 flex-shrink-0" />
                                <span>{{ submitError }}</span>
                            </div>

                            <!-- Returnable Line Items -->
                            <div class="card flat-card mb-0">
                                <div class="card-body p-3 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2">
                                    <div class="d-flex align-items-center gap-2 flex-wrap">
                                        <span class="fw-bold text-dark font-size-13">Items to Return</span>
                                        <span
                                            class="badge font-size-11"
                                            :class="selectedReturnLines.length > 0 ? 'bg-danger-subtle text-danger' : 'bg-light text-muted border'"
                                        >
                                            {{ selectedReturnLines.length }} of {{ returnableRowsCount }} selected
                                        </span>
                                        <FieldHelpTip
                                            title="Restock vs. Dispose"
                                            clue="What happens to shelf stock"
                                            text="Tick each item being returned and adjust the qty. Pick Restock to put sealed goods back on the shelf for sale, or Dispose (Damaged / Expired) so bad goods never go back into sellable stock."
                                            example="1 broken soda bottle -> Dispose (Damaged). Unopened pack -> Restock."
                                        />
                                    </div>
                                    <div class="d-flex align-items-center gap-2">
                                        <button
                                            v-if="returnScope === 'partial' && selectedReturnLines.length > 0"
                                            type="button"
                                            class="btn btn-sm btn-white py-0 px-2 font-size-11"
                                            @click="clearSelectedLines"
                                        >
                                            Clear selection
                                        </button>
                                        <template v-if="returnScope === 'full'">
                                            <span class="font-size-12 text-muted">Apply to all goods:</span>
                                            <select
                                                v-model="defaultDisposition"
                                                class="form-select form-select-sm w-auto"
                                                @change="applyDefaultDisposition"
                                            >
                                                <option value="restock">Restock to shelf</option>
                                                <option value="damage">Dispose — Damaged</option>
                                                <option value="expiry">Dispose — Expired</option>
                                            </select>
                                        </template>
                                    </div>
                                </div>

                                <div v-if="lineRows.length" class="crn-items-header d-none d-md-grid px-3 py-2 bg-light border-bottom font-size-11 fw-semibold text-uppercase text-muted">
                                    <span>Item</span>
                                    <span class="text-center">Return qty</span>
                                    <span>Stock action</span>
                                    <span class="text-end">Credit</span>
                                </div>

                                <div class="divide-y">
                                    <div
                                        v-for="row in lineRows"
                                        :key="row.sales_order_item_id"
                                        class="px-3 py-2 border-bottom transition-colors"
                                        :class="{
                                            'opacity-50 bg-light': row.remaining <= 0,
                                            'bg-danger-subtle bg-opacity-10': row.remaining > 0 && row.return_qty > 0,
                                        }"
                                    >
                                        <div class="crn-item-grid">
                                            <!-- Col 1: Select Checkbox + Thumbnail + Product info -->
                                            <div
                                                class="crn-col-item d-flex align-items-center gap-2 min-w-0"
                                                :class="{ 'cursor-pointer': row.remaining > 0 && returnScope === 'partial' }"
                                                @click="returnScope === 'partial' && row.remaining > 0 ? toggleLineSelection(row) : null"
                                            >
                                                <input
                                                    type="checkbox"
                                                    class="form-check-input mt-0 flex-shrink-0"
                                                    style="width: 18px; height: 18px;"
                                                    :style="{ cursor: row.remaining > 0 && returnScope === 'partial' ? 'pointer' : 'default' }"
                                                    :checked="row.remaining > 0 && row.return_qty > 0"
                                                    :disabled="row.remaining <= 0 || returnScope === 'full'"
                                                    :aria-label="`Select ${row.product_name} for return`"
                                                    @click.stop
                                                    @change="toggleLineSelection(row)"
                                                />
                                                <ProductThumbnail :product="row.thumbProduct" size="sm" />
                                                <div class="min-w-0 flex-grow-1">
                                                    <div class="fw-semibold text-dark text-truncate font-size-13" :title="row.product_name">
                                                        {{ row.product_name }}
                                                    </div>
                                                    <div class="font-size-11 text-muted text-truncate">
                                                        Sold {{ formatReturnQty(row.sold_quantity) }} × {{ formatKES(row.effective_unit_refund) }}
                                                        <template v-if="row.already_returned > 0">
                                                            · <span class="text-warning fw-semibold">Returned {{ formatReturnQty(row.already_returned) }}</span>
                                                        </template>
                                                        · Remaining <strong>{{ formatReturnQty(row.remaining) }}</strong>
                                                    </div>
                                                </div>
                                            </div>

                                            <template v-if="row.remaining > 0">
                                                <!-- Col 2: Quantity stepper -->
                                                <div class="crn-col-qty">
                                                    <div class="input-group input-group-sm crn-qty-group">
                                                        <button
                                                            type="button"
                                                            class="btn btn-white px-2"
                                                            :disabled="row.return_qty <= 0 || returnScope === 'full'"
                                                            aria-label="Decrease return quantity"
                                                            @click="stepLineQty(row, -1)"
                                                        >
                                                            −
                                                        </button>
                                                        <input
                                                            v-model.number="row.return_qty"
                                                            type="number"
                                                            min="0"
                                                            :max="row.remaining"
                                                            step="any"
                                                            class="form-control text-center fw-bold px-1"
                                                            :class="{ 'text-muted': row.return_qty <= 0 }"
                                                            :disabled="returnScope === 'full'"
                                                            @blur="clampLineQty(row)"
                                                        />
                                                        <button
                                                            type="button"
                                                            class="btn btn-white px-2"
                                                            :disabled="row.return_qty >= row.remaining || returnScope === 'full'"
                                                            aria-label="Increase return quantity"
                                                            @click="stepLineQty(row, 1)"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>

                                                <!-- Col 3: Disposition selector / badge -->
                                                <div class="crn-col-disp">
                                                    <select
                                                        v-if="row.is_goods"
                                                        v-model="row.disposition"
                                                        class="form-select form-select-sm w-100 crn-row-control"
                                                        :disabled="row.return_qty <= 0"
                                                    >
                                                        <option value="restock">Restock to shelf</option>
                                                        <option value="damage">Dispose — Damaged</option>
                                                        <option value="expiry">Dispose — Expired</option>
                                                    </select>
                                                    <span
                                                        v-else
                                                        class="badge font-size-11 px-2 rounded-1 d-inline-flex align-items-center justify-content-center w-100 text-truncate crn-row-control"
                                                        :class="{ 'opacity-50': row.return_qty <= 0 }"
                                                        :style="getDispositionMeta(row.is_recipe_or_service ? 'waste_spoilage' : 'none').style"
                                                        :title="row.is_recipe_or_service ? 'No restock (service/made)' : 'No stock change'"
                                                    >
                                                        {{ row.is_recipe_or_service ? 'No restock (service)' : 'No stock change' }}
                                                    </span>
                                                </div>

                                                <!-- Col 4: Refund total -->
                                                <div
                                                    class="crn-col-amount text-end fw-bold font-size-13 text-nowrap"
                                                    :class="row.return_qty > 0 ? 'text-dark' : 'text-muted'"
                                                >
                                                    {{ formatKES(estimatedLineRefund(row)) }}
                                                </div>
                                            </template>
                                            <div v-else class="crn-col-done text-end">
                                                <span class="badge bg-light text-muted border font-size-11">
                                                    Fully returned
                                                </span>
                                            </div>
                                        </div>

                                        <!-- Optional item-level note when disposing -->
                                        <div v-if="row.remaining > 0 && row.return_qty > 0 && ['damage', 'expiry'].includes(row.disposition)" class="mt-2 ps-4">
                                            <input
                                                v-model="row.item_reason"
                                                type="text"
                                                class="form-control form-control-sm"
                                                placeholder="Optional item note (e.g. broken seal, expired lot #)"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Reason, Notes & Refund Channel -->
                            <div class="card flat-card mb-0">
                                <div class="card-body p-3">
                                    <div class="row g-3">
                                        <div class="col-12 col-sm-6">
                                            <label for="crn-reason-code" class="form-label font-size-12 fw-semibold text-dark mb-1">
                                                Reason <span class="text-danger">*</span>
                                            </label>
                                            <select id="crn-reason-code" v-model="reasonCode" class="form-select crn-field-control">
                                                <option v-for="r in REASON_OPTIONS" :key="r.key" :value="r.key">
                                                    {{ r.label }}
                                                </option>
                                            </select>
                                        </div>
                                        <div class="col-12 col-sm-6">
                                            <label for="crn-refund-method" class="form-label font-size-12 fw-semibold text-dark mb-1">
                                                Refund Method <span class="text-danger">*</span>
                                            </label>
                                            <select id="crn-refund-method" v-model="refundMethod" class="form-select crn-field-control">
                                                <option
                                                    v-for="m in availableRefundMethods"
                                                    :key="m.key"
                                                    :value="m.key"
                                                >
                                                    {{ m.label }}
                                                </option>
                                            </select>
                                        </div>
                                        <div v-if="['mpesa', 'bank', 'card'].includes(refundMethod)" class="col-12 col-sm-6">
                                            <label for="crn-refund-ref" class="form-label font-size-12 fw-semibold text-dark mb-1">
                                                Refund Reference
                                            </label>
                                            <input
                                                id="crn-refund-ref"
                                                v-model="refundReference"
                                                type="text"
                                                class="form-control crn-field-control"
                                                placeholder="M-Pesa code / bank reference (optional)"
                                            />
                                        </div>
                                        <div class="col-12" :class="{ 'col-sm-6': ['mpesa', 'bank', 'card'].includes(refundMethod) }">
                                            <label for="crn-reason-notes" class="form-label font-size-12 fw-semibold text-dark mb-1">
                                                Notes (logged with your name)
                                                <span v-if="requiresLateReturnNote" class="text-danger">*</span>
                                            </label>
                                            <input
                                                id="crn-reason-notes"
                                                v-model="reasonNotes"
                                                type="text"
                                                class="form-control crn-field-control"
                                                :placeholder="requiresLateReturnNote ? 'Required: explain why this return is accepted past the window' : 'What happened? e.g. Bottle leaked on delivery, exchanged cap'"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Live Refund & Stock Summary -->
                            <div class="card flat-card mb-0 border-danger-subtle">
                                <div class="card-body p-3 d-flex flex-wrap align-items-center justify-content-between gap-2 bg-white">
                                    <div class="d-flex flex-wrap align-items-center gap-2 font-size-12">
                                        <span class="badge bg-success-subtle text-success px-2 py-1">
                                            Restock: {{ formatReturnQty(stockSummary.restockQty) }}
                                        </span>
                                        <span class="badge bg-danger-subtle text-danger px-2 py-1">
                                            Dispose: {{ formatReturnQty(stockSummary.disposeQty) }}
                                        </span>
                                        <span v-if="totalTaxEstimate > 0" class="text-muted">
                                            VAT (Incl.) reversed: {{ formatKES(totalTaxEstimate) }}
                                        </span>
                                    </div>
                                    <div class="text-end">
                                        <div class="font-size-11 text-muted text-uppercase fw-semibold">Total Credit / Refund</div>
                                        <div class="fs-5 fw-bold text-danger">{{ formatKES(totalRefundEstimate) }}</div>
                                    </div>
                                </div>
                            </div>
                        </template>
                    </div>

                    <!-- Footer -->
                    <div class="modal-footer bg-white border-top py-3 px-4 d-flex justify-content-between align-items-center gap-2">
                        <template v-if="createdNote">
                            <span class="font-size-12 text-muted">
                                Logged with your account for audit.
                            </span>
                            <button
                                type="button"
                                class="btn btn-primary fw-semibold px-4"
                                @click="handleClose"
                            >
                                Done
                            </button>
                        </template>
                        <template v-else>
                            <button
                                type="button"
                                class="btn btn-white"
                                :disabled="submitting"
                                @click="handleClose"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                class="btn btn-primary d-inline-flex align-items-center gap-2 fw-semibold"
                                :disabled="!canSubmit || submitting"
                                @click="submitReturnNote"
                            >
                                <span v-if="submitting" class="spinner-border spinner-border-sm" role="status"></span>
                                <Icon v-else icon="ri:check-line" class="fs-5" />
                                <span>
                                    {{
                                        submitting
                                            ? 'Issuing...'
                                            : isWindowBlocked
                                                ? 'Return window expired'
                                                : (selectedReturnLines.length > 0 ? `Issue Credit Note (${formatKES(totalRefundEstimate)})` : 'Select items to return')
                                    }}
                                </span>
                            </button>
                        </template>
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<script setup>
// Vue
import { computed, ref, watch } from "vue";

// API
import creditNotesApi from "@/api/creditNotes";
import salesApi from "@/api/sales";

// Components
import { Icon } from "@iconify/vue";
import SkeletonLoader from "@/components/Loaders/SkeletonLoader.vue";
import FieldHelpTip from "@/components/Guidance/FieldHelpTip.vue";
import ProductThumbnail from "@/components/Products/ProductThumbnail.vue";

// Utils
import { formatKES } from "@/utils/currency";
import {
    REASON_OPTIONS,
    REFUND_METHOD_OPTIONS,
    formatReturnQty,
    getDispositionMeta,
    getReasonMeta,
    getRefundMethodLabel,
    printCreditNoteDocument,
} from "@/pages/Sell/helpers/creditNoteMeta";

const props = defineProps({
    open: { type: Boolean, default: false },
    order: { type: Object, default: null },
});

const emit = defineEmits(["close", "created", "open-receipt"]);

const activeOrder = ref(null);
const loadingOrder = ref(false);
const submitting = ref(false);
const submitError = ref("");
const createdNote = ref(null);
const updatedOrder = ref(null);
const loadingUpdatedOrder = ref(false);

const receiptQuery = ref("");
const searchingReceipts = ref(false);
const receiptResults = ref([]);
let searchTimer = null;

const returnScope = ref("partial"); // 'partial' | 'full'
const defaultDisposition = ref("restock");
const reasonCode = ref("damaged");
const reasonNotes = ref("");
const refundMethod = ref("cash");
const refundReference = ref("");
const overrideExpiredWindow = ref(false);
const lineRows = ref([]);

const availableRefundMethods = computed(() => {
    if (activeOrder.value?.customer?.id) return REFUND_METHOD_OPTIONS;
    return REFUND_METHOD_OPTIONS.filter((m) => m.key !== "credit_adjustment");
});

watch(
    () => [props.open, props.order],
    async ([isOpen]) => {
        if (!isOpen) return;
        submitError.value = "";
        createdNote.value = null;
        updatedOrder.value = null;
        loadingUpdatedOrder.value = false;
        reasonCode.value = "damaged";
        reasonNotes.value = "";
        refundReference.value = "";
        overrideExpiredWindow.value = false;
        returnScope.value = "partial";
        defaultDisposition.value = "restock";

        if (props.order?.id) {
            await loadOrderForReturn(props.order);
        } else {
            activeOrder.value = null;
            lineRows.value = [];
            receiptQuery.value = "";
            await searchReceipts();
        }
    },
    { immediate: true }
);

async function loadOrderForReturn(orderOrStub) {
    if (Array.isArray(orderOrStub.items) && orderOrStub.items.length > 0 && orderOrStub.items[0].remaining_quantity !== undefined) {
        hydrateOrder(orderOrStub);
        return;
    }
    loadingOrder.value = true;
    try {
        const res = await salesApi.get(orderOrStub.id);
        hydrateOrder(res.data?.order || res.data?.data || orderOrStub);
    } catch (err) {
        submitError.value = err?.response?.data?.message || "Could not load receipt items.";
    } finally {
        loadingOrder.value = false;
    }
}

function hydrateOrder(ord) {
    activeOrder.value = ord;
    const methods = ord.payment_methods || [];
    refundMethod.value = methods.length === 1 && ["cash", "mpesa", "bank", "card"].includes(methods[0])
        ? methods[0]
        : "cash";

    lineRows.value = (ord.items || []).map((item) => {
        const sold = Number(item.quantity || 0);
        const alreadyReturned = Number(item.returned_quantity || 0);
        const remaining = Number(item.remaining_quantity ?? Math.max(0, sold - alreadyReturned));
        const netTotal = Math.max(0, Number(item.total || 0) - Number(item.bill_discount_share || 0));
        const effUnit = sold > 0 ? netTotal / sold : Number(item.unit_price || 0);
        const hasProviders = Array.isArray(item.providers) && item.providers.length > 0;
        const pType = String(item.product?.type || (hasProviders ? "service" : "goods")).toLowerCase();
        const isGoods = pType === "goods" || pType === "bundle";

        return {
            sales_order_item_id: item.id,
            product_name: item.product_name,
            sold_quantity: sold,
            already_returned: alreadyReturned,
            remaining,
            // Start at 0 in Pick-items mode so users intentionally check what is returned
            return_qty: returnScope.value === "full" && remaining > 0 ? remaining : 0,
            effective_unit_refund: effUnit,
            net_line_total: netTotal,
            tax_amount: Number(item.tax_amount || 0),
            disposition: isGoods ? defaultDisposition.value : (["recipe", "service"].includes(pType) ? "waste_spoilage" : "none"),
            item_reason: "",
            is_goods: isGoods,
            is_recipe_or_service: ["recipe", "service"].includes(pType),
            thumbProduct: {
                id: item.product_id,
                name: item.product_name,
                type: pType,
                image_url: item.image_url || null,
                needs_provider: hasProviders,
            },
        };
    });
}

function debouncedSearchReceipts() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(searchReceipts, 280);
}

async function searchReceipts() {
    searchingReceipts.value = true;
    try {
        const res = await salesApi.list({
            search: receiptQuery.value.trim() || undefined,
            per_page: 8,
        });
        const list = res.data?.data || [];
        receiptResults.value = list.filter((r) => !["refunded", "voided"].includes(String(r.order_status || "").toLowerCase()));
    } catch {
        receiptResults.value = [];
    } finally {
        searchingReceipts.value = false;
    }
}

async function pickReceipt(orderId) {
    await loadOrderForReturn({ id: orderId });
}

function setReturnScope(scope) {
    returnScope.value = scope;
    if (scope === "full") {
        lineRows.value.forEach((r) => {
            r.return_qty = r.remaining;
            if (r.is_goods) r.disposition = defaultDisposition.value;
        });
    } else {
        clearSelectedLines();
    }
}

function clearSelectedLines() {
    lineRows.value.forEach((r) => {
        r.return_qty = 0;
    });
}

function toggleLineSelection(row) {
    if (returnScope.value === "full" || row.remaining <= 0) return;
    if (Number(row.return_qty) > 0) {
        row.return_qty = 0;
    } else {
        row.return_qty = Math.min(1, row.remaining);
    }
}

function applyDefaultDisposition() {
    if (returnScope.value !== "full") return;
    lineRows.value.forEach((r) => {
        if (r.is_goods) r.disposition = defaultDisposition.value;
    });
}

function stepLineQty(row, delta) {
    const next = Math.max(0, Math.min(row.remaining, Number(((Number(row.return_qty) || 0) + delta).toFixed(3))));
    row.return_qty = next;
}

function clampLineQty(row) {
    const num = Number(row.return_qty);
    if (!Number.isFinite(num) || num < 0) {
        row.return_qty = 0;
        return;
    }
    if (num > row.remaining) {
        row.return_qty = row.remaining;
    }
}

function estimatedLineRefund(row) {
    if (!row.return_qty || row.sold_quantity <= 0) return 0;
    const ratio = Math.min(1, Number(row.return_qty) / row.sold_quantity);
    return Math.round(row.net_line_total * ratio * 100) / 100;
}

const returnableRowsCount = computed(() =>
    lineRows.value.filter((r) => r.remaining > 0).length
);

const selectedReturnLines = computed(() =>
    lineRows.value.filter((r) => Number(r.return_qty) > 0 && r.remaining > 0)
);

const updatedReceiptNetTotal = computed(() => {
    const origTotal = Number(updatedOrder.value?.total_amount ?? activeOrder.value?.total_amount ?? 0);
    if (updatedOrder.value) {
        return Math.max(0, origTotal - Number(updatedOrder.value.refunded_amount || 0));
    }
    const prevRefunded = Number(activeOrder.value?.refunded_amount || 0);
    const justRefunded = Number(createdNote.value?.total_refunded || 0);
    return Math.max(0, origTotal - prevRefunded - justRefunded);
});

const totalRefundEstimate = computed(() =>
    selectedReturnLines.value.reduce((s, r) => s + estimatedLineRefund(r), 0)
);

const totalTaxEstimate = computed(() =>
    selectedReturnLines.value.reduce((s, r) => {
        if (r.sold_quantity <= 0) return s;
        return s + Math.round((r.tax_amount * (Number(r.return_qty) / r.sold_quantity)) * 100) / 100;
    }, 0)
);

const stockSummary = computed(() => {
    let restockQty = 0;
    let disposeQty = 0;
    for (const r of selectedReturnLines.value) {
        const qty = Number(r.return_qty || 0);
        if (r.disposition === "restock") restockQty += qty;
        else if (["damage", "expiry", "waste_spoilage"].includes(r.disposition)) disposeQty += qty;
    }
    return { restockQty, disposeQty };
});

const returnPolicy = computed(() => activeOrder.value?.return_policy || null);
const isWindowBlocked = computed(() => Boolean(returnPolicy.value && !returnPolicy.value.within_window && !returnPolicy.value.can_override));
const requiresLateReturnNote = computed(() => Boolean(returnPolicy.value && !returnPolicy.value.within_window && returnPolicy.value.can_override));

const canSubmit = computed(() => {
    if (!activeOrder.value?.id || selectedReturnLines.value.length === 0 || loadingOrder.value) {
        return false;
    }
    if (isWindowBlocked.value) {
        return false;
    }
    if (requiresLateReturnNote.value) {
        return overrideExpiredWindow.value && reasonNotes.value.trim().length >= 5;
    }
    return true;
});

function formatDateShort(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function handleClose() {
    if (submitting.value) return;
    emit("close");
}

function printCreditNote() {
    if (createdNote.value) {
        printCreditNoteDocument(createdNote.value);
    }
}

async function handleOpenUpdatedReceipt(mode = "print") {
    const targetId = updatedOrder.value?.id || activeOrder.value?.id;
    if (!targetId) return;
    let freshOrder = updatedOrder.value;
    if (!freshOrder) {
        loadingUpdatedOrder.value = true;
        try {
            const res = await salesApi.get(targetId);
            freshOrder = res.data?.order || res.data?.data || activeOrder.value;
            updatedOrder.value = freshOrder;
        } finally {
            loadingUpdatedOrder.value = false;
        }
    }
    emit("open-receipt", {
        order: freshOrder || activeOrder.value,
        creditNote: createdNote.value,
        mode,
    });
}

async function submitReturnNote() {
    if (!canSubmit.value || submitting.value) return;
    submitting.value = true;
    submitError.value = "";

    try {
        const payload = {
            refund_method: refundMethod.value,
            refund_reference: refundReference.value.trim() || undefined,
            reason_code: reasonCode.value,
            reason_notes: reasonNotes.value.trim() || undefined,
            override_expired_window: requiresLateReturnNote.value ? overrideExpiredWindow.value : undefined,
        };

        if (returnScope.value === "full") {
            payload.return_all = true;
            payload.default_disposition = defaultDisposition.value;
        } else {
            payload.items = selectedReturnLines.value.map((r) => ({
                sales_order_item_id: r.sales_order_item_id,
                quantity: Number(r.return_qty),
                disposition: r.is_goods ? r.disposition : undefined,
                item_reason: r.item_reason?.trim() || undefined,
            }));
        }

        const res = await creditNotesApi.createForOrder(activeOrder.value.id, payload);
        const cn = res.data?.data || res.data;
        createdNote.value = cn;
        emit("created", cn);

        loadingUpdatedOrder.value = true;
        try {
            const ordRes = await salesApi.get(activeOrder.value.id);
            updatedOrder.value = ordRes.data?.order || ordRes.data?.data || null;
        } catch {
            // Fallback net total calculation stays accurate even if refresh fails
        } finally {
            loadingUpdatedOrder.value = false;
        }
    } catch (err) {
        submitError.value = err?.response?.data?.message || "Failed to issue credit note. Check item quantities and try again.";
    } finally {
        submitting.value = false;
    }
}
</script>

<style scoped>
.crn-items-header,
.crn-item-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 114px 168px 94px;
    align-items: center;
    gap: 12px;
}

.crn-qty-group {
    width: 114px;
    height: 34px;
}

.crn-qty-group .btn,
.crn-qty-group .form-control,
.crn-row-control {
    height: 34px;
    min-height: 34px;
    padding-top: 0;
    padding-bottom: 0;
    line-height: 32px;
}

.crn-field-control {
    height: 40px;
    min-height: 40px;
}

.crn-col-done {
    grid-column: 2 / -1;
}

.crn-col-amount {
    font-variant-numeric: tabular-nums;
}

@media (max-width: 767.98px) {
    .crn-item-grid {
        grid-template-columns: 114px minmax(0, 1fr) auto;
        gap: 8px 10px;
    }

    .crn-col-item {
        grid-column: 1 / -1;
    }

    .crn-col-done {
        grid-column: 1 / -1;
        text-align: left !important;
        padding-left: 26px;
    }
}
</style>
