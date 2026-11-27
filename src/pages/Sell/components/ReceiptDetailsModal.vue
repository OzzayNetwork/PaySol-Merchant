<template>
    <div
        v-if="open"
        class="modal fade show d-block"
        tabindex="-1"
        style="background-color: rgba(15, 23, 42, 0.55); z-index: 1060;"
        @click.self="handleClose"
    >
        <div
            class="modal-dialog modal-dialog-centered modal-dialog-scrollable"
            :style="{ maxWidth: activeView === 'details' || selectedFormat === 'a4' ? '780px' : '560px' }"
        >
            <div class="modal-content border-0 rounded-3 overflow-hidden shadow">
                <!-- Header -->
                <div class="modal-header bg-white rcp-divider py-3 px-4">
                    <div class="d-flex align-items-center gap-3 min-w-0">
                        <div
                            class="d-flex align-items-center justify-content-center rounded-2 bg-primary-subtle text-primary border border-primary-subtle flex-shrink-0"
                            style="width: 40px; height: 40px;"
                        >
                            <Icon icon="ri:bill-line" class="fs-5" />
                        </div>
                        <div class="min-w-0">
                            <div class="d-flex align-items-center gap-2 flex-wrap">
                                <h5 class="modal-title font-size-16 fw-bold mb-0 text-dark">
                                    Receipt {{ order?.receipt_number || order?.order_number || '' }}
                                </h5>
                                <span
                                    v-if="order"
                                    class="badge font-size-10 fw-semibold rounded-1 px-2 py-1"
                                    :class="paymentStatusBadge.cls"
                                >
                                    {{ paymentStatusBadge.label }}
                                </span>
                                <span
                                    v-if="order"
                                    class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                    :style="{
                                        backgroundColor: orderTypeBadge.bg,
                                        color: orderTypeBadge.color,
                                        border: '1px solid ' + orderTypeBadge.border,
                                    }"
                                >
                                    <Icon :icon="orderTypeBadge.icon" class="font-size-12" />
                                    <span>{{ orderTypeBadge.label }}</span>
                                </span>
                            </div>
                            <div class="font-size-12 text-muted mt-1 text-truncate">
                                <span>{{ formattedDateTime }}</span>
                                <template v-if="order?.cashier?.name">
                                    <span class="mx-1">•</span>
                                    <span>Cashier: {{ order.cashier.name }}</span>
                                </template>
                                <template v-if="order?.customer?.name">
                                    <span class="mx-1">•</span>
                                    <span>{{ order.customer.name }}</span>
                                </template>
                            </div>
                        </div>
                    </div>
                    <button
                        type="button"
                        class="btn-close shadow-none"
                        :disabled="isPrinting"
                        @click="handleClose"
                    ></button>
                </div>

                <!-- Underline Tab Switcher (matches TabDetailsModal.vue) -->
                <div class="bg-white rcp-divider px-4 d-flex align-items-center justify-content-between flex-wrap gap-2">
                    <div class="d-flex align-items-center gap-1">
                        <button
                            type="button"
                            class="rcp-nav-tab"
                            :class="{ 'is-active': activeView === 'details' }"
                            @click="activeView = 'details'"
                        >
                            <Icon icon="ri:restaurant-2-line" class="font-size-14" />
                            <span>Order &amp; Menu Items</span>
                            <span
                                v-if="order && totalItemsCount > 0"
                                class="badge rounded-pill font-size-10 ms-1"
                                :class="activeView === 'details' ? 'bg-primary-subtle text-primary' : 'bg-light text-muted'"
                            >
                                {{ totalItemsCount }}
                            </span>
                        </button>
                        <button
                            type="button"
                            class="rcp-nav-tab"
                            :class="{ 'is-active': activeView === 'preview' }"
                            @click="activeView = 'preview'"
                        >
                            <Icon icon="ri:printer-line" class="font-size-14" />
                            <span>Receipt Print Preview</span>
                        </button>
                    </div>

                    <!-- Format Switcher (shown on Print Preview tab) -->
                    <div v-if="activeView === 'preview'" class="d-flex align-items-center gap-1 py-2">
                        <button
                            v-for="prof in formatOptions"
                            :key="prof.key"
                            type="button"
                            class="btn btn-sm d-inline-flex align-items-center gap-1 font-size-11 py-1 px-2"
                            :class="selectedFormat === prof.key ? 'btn-primary' : 'btn-white'"
                            @click="selectFormat(prof.key)"
                        >
                            <Icon :icon="prof.icon" class="font-size-13" />
                            <span>{{ prof.label }}</span>
                        </button>
                    </div>
                </div>

                <!-- Body -->
                <div class="modal-body p-4" style="background-color: #f4f6f9;">
                    <!-- Loading Skeleton -->
                    <div v-if="loading" class="d-flex flex-column gap-3">
                        <div class="row g-2">
                            <div v-for="n in 3" :key="`sk-kpi-${n}`" class="col-4">
                                <div class="bg-white rounded-3 p-3 rcp-section-border">
                                    <SkeletonLoader type="text" width="55%" height="11px" class="mb-2" />
                                    <SkeletonLoader type="text" width="75%" height="20px" />
                                </div>
                            </div>
                        </div>
                        <div class="bg-white rounded-3 p-3 rcp-section-border">
                            <SkeletonLoader type="text" width="35%" height="14px" class="mb-3" />
                            <div v-for="n in 4" :key="`sk-item-${n}`" class="d-flex align-items-center justify-content-between gap-3 py-2 border-top">
                                <div class="d-flex align-items-center gap-3 flex-grow-1">
                                    <SkeletonLoader type="rectangle" width="40px" height="40px" custom-radius="8px" />
                                    <div class="flex-grow-1">
                                        <SkeletonLoader type="text" width="55%" height="13px" class="mb-1" />
                                        <SkeletonLoader type="text" width="30%" height="11px" />
                                    </div>
                                </div>
                                <SkeletonLoader type="text" width="70px" height="14px" />
                            </div>
                        </div>
                    </div>

                    <!-- Error -->
                    <div v-else-if="errorMessage" class="alert alert-danger d-flex align-items-center justify-content-between gap-2 mb-0">
                        <div class="d-flex align-items-center gap-2 font-size-13">
                            <Icon icon="ri:error-warning-line" class="fs-5 flex-shrink-0" />
                            <span>{{ errorMessage }}</span>
                        </div>
                        <button type="button" class="btn btn-sm btn-white" @click="$emit('retry')">Retry</button>
                    </div>

                    <!-- TAB 1: Structured Order & Menu Items Details View -->
                    <div v-else-if="order && activeView === 'details'" class="d-flex flex-column gap-3">
                        <!-- Top Financial Strip -->
                        <div class="row g-2">
                            <div class="col-sm-4">
                                <div class="bg-white rounded-3 p-3 rcp-section-border h-100">
                                    <div class="font-size-11 text-muted fw-semibold text-uppercase" style="letter-spacing: 0.35px;">
                                        Total Payable
                                    </div>
                                    <div class="font-size-18 fw-bold text-dark rcp-num mt-1">
                                        {{ formatKES(order.total_amount) }}
                                    </div>
                                    <div class="font-size-11 text-muted mt-1">
                                        {{ totalItemsCount }} item{{ totalItemsCount === 1 ? '' : 's' }} · {{ formatQty(totalQuantitySum) }} qty
                                    </div>
                                </div>
                            </div>
                            <div class="col-sm-4">
                                <div class="bg-white rounded-3 p-3 rcp-section-border h-100">
                                    <div class="font-size-11 text-muted fw-semibold text-uppercase" style="letter-spacing: 0.35px;">
                                        Amount Paid
                                    </div>
                                    <div class="font-size-18 fw-bold text-success rcp-num mt-1">
                                        {{ formatKES(order.paid_amount) }}
                                    </div>
                                    <div v-if="Number(order.outstanding_balance) > 0" class="font-size-11 text-danger fw-semibold mt-1">
                                        Balance: {{ formatKES(order.outstanding_balance) }}
                                    </div>
                                    <div v-else-if="totalChangeGiven > 0" class="font-size-11 text-muted mt-1">
                                        Change given: {{ formatKES(totalChangeGiven) }}
                                    </div>
                                    <div v-else class="font-size-11 text-muted mt-1">
                                        Settled in full
                                    </div>
                                </div>
                            </div>
                            <div class="col-sm-4">
                                <div class="bg-white rounded-3 p-3 rcp-section-border h-100">
                                    <div class="font-size-11 text-muted fw-semibold text-uppercase" style="letter-spacing: 0.35px;">
                                        Customer &amp; Channel
                                    </div>
                                    <div class="font-size-14 fw-bold text-dark mt-1 text-truncate">
                                        {{ order.customer?.name || 'Walk-in Customer' }}
                                    </div>
                                    <div class="font-size-11 text-muted mt-1 text-truncate">
                                        {{ order.customer?.phone || (order.table?.name ? `Table ${order.table.name}` : orderTypeBadge.label) }}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Menu Items Card -->
                        <div class="bg-white rounded-3 rcp-section-border overflow-hidden">
                            <div class="px-3 py-2.5 bg-light rcp-divider d-flex align-items-center justify-content-between">
                                <div class="d-flex align-items-center gap-2">
                                    <Icon icon="ri:restaurant-2-line" class="text-primary font-size-16" />
                                    <span class="font-size-12 fw-bold text-dark text-uppercase" style="letter-spacing: 0.35px;">
                                        Menu Items
                                    </span>
                                </div>
                                <span class="badge bg-white text-dark border font-size-11 fw-semibold rcp-num">
                                    {{ totalItemsCount }} line{{ totalItemsCount === 1 ? '' : 's' }} · {{ formatQty(totalQuantitySum) }} qty
                                </span>
                            </div>

                            <div v-if="order.items && order.items.length" class="divide-y">
                                <div
                                    v-for="(item, idx) in order.items"
                                    :key="item.id || idx"
                                    class="px-3 py-2.5 d-flex align-items-center justify-content-between gap-3 rcp-item-row"
                                >
                                    <div class="d-flex align-items-center gap-3 min-w-0 flex-grow-1">
                                        <div class="rcp-item-thumb flex-shrink-0">
                                            <img
                                                v-if="item.image_url"
                                                :src="item.image_url"
                                                :alt="item.product_name"
                                                class="w-100 h-100 object-fit-cover rounded-2"
                                            />
                                            <Icon v-else icon="ri:shopping-bag-3-line" class="text-muted fs-5" />
                                        </div>
                                        <div class="min-w-0 flex-grow-1">
                                            <div class="d-flex align-items-center gap-2 flex-wrap">
                                                <span class="fw-semibold text-dark font-size-13 text-truncate">
                                                    {{ item.product_name }}
                                                </span>
                                                <span
                                                    v-if="item.sku"
                                                    class="font-monospace font-size-10 text-muted bg-light px-1.5 py-0.5 rounded border"
                                                >
                                                    {{ item.sku }}
                                                </span>
                                            </div>
                                            <div class="d-flex align-items-center flex-wrap gap-2 mt-1 font-size-11 text-muted">
                                                <span class="rcp-num">
                                                    <strong class="text-dark">{{ formatQty(item.quantity) }}</strong> × {{ formatKES(item.unit_price) }}
                                                </span>
                                                <span
                                                    v-if="Number(item.discount_amount) > 0"
                                                    class="badge bg-success-subtle text-success font-size-10 fw-semibold"
                                                >
                                                    Disc -{{ formatKES(item.discount_amount) }}
                                                </span>
                                                <span v-if="item.notes" class="fst-italic text-muted">
                                                    “{{ item.notes }}”
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="text-end flex-shrink-0 rcp-num">
                                        <div class="fw-bold text-dark font-size-13">{{ formatKES(item.total) }}</div>
                                        <div v-if="Number(item.tax_amount) > 0" class="font-size-10 text-muted">
                                            incl. tax {{ formatKES(item.tax_amount) }}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div v-else class="p-4 text-center text-muted font-size-12 fst-italic">
                                No line items recorded for this receipt.
                            </div>

                            <!-- Totals Breakdown Footer -->
                            <div class="px-3 py-3 bg-light border-top">
                                <div class="ms-auto d-flex flex-column gap-1 font-size-12" style="max-width: 300px;">
                                    <div class="d-flex justify-content-between">
                                        <span class="text-muted">Subtotal</span>
                                        <span class="rcp-num text-dark">{{ formatKES(order.subtotal) }}</span>
                                    </div>
                                    <div v-if="Number(order.discount_amount) > 0" class="d-flex justify-content-between text-success">
                                        <span>Discounts</span>
                                        <span class="rcp-num">-{{ formatKES(order.discount_amount) }}</span>
                                    </div>
                                    <div v-if="Number(order.tax_amount) > 0" class="d-flex justify-content-between">
                                        <span class="text-muted">Tax / VAT</span>
                                        <span class="rcp-num text-dark">{{ formatKES(order.tax_amount) }}</span>
                                    </div>
                                    <div v-if="Number(order.delivery_fee) > 0" class="d-flex justify-content-between">
                                        <span class="text-muted">Delivery Fee</span>
                                        <span class="rcp-num text-dark">{{ formatKES(order.delivery_fee) }}</span>
                                    </div>
                                    <div class="d-flex justify-content-between fw-bold text-dark font-size-14 pt-2 mt-1 border-top">
                                        <span>Total Payable</span>
                                        <span class="rcp-num">{{ formatKES(order.total_amount) }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Lower Two-Column Grid: Transaction Info + Payments & Verification -->
                        <div class="row g-3">
                            <!-- Transaction & Delivery Metadata -->
                            <div class="col-md-5">
                                <div class="bg-white rounded-3 rcp-section-border p-3 h-100">
                                    <div class="font-size-11 fw-bold text-uppercase text-muted mb-2" style="letter-spacing: 0.35px;">
                                        Transaction Details
                                    </div>
                                    <div class="d-flex flex-column gap-2 font-size-12">
                                        <div class="d-flex justify-content-between gap-2">
                                            <span class="text-muted">Receipt #</span>
                                            <span class="font-monospace fw-semibold text-dark">{{ order.receipt_number || order.order_number }}</span>
                                        </div>
                                        <div v-if="order.branch?.name" class="d-flex justify-content-between gap-2">
                                            <span class="text-muted">Branch</span>
                                            <span class="text-dark fw-medium">{{ order.branch.name }}</span>
                                        </div>
                                        <div class="d-flex justify-content-between gap-2">
                                            <span class="text-muted">Cashier</span>
                                            <span class="text-dark">{{ order.cashier?.name || 'Staff' }}</span>
                                        </div>
                                        <div v-if="order.shift?.shift_number" class="d-flex justify-content-between gap-2">
                                            <span class="text-muted">Shift</span>
                                            <span class="font-monospace text-dark">{{ order.shift.shift_number }}</span>
                                        </div>
                                        <div v-if="order.table?.name" class="d-flex justify-content-between gap-2">
                                            <span class="text-muted">Table</span>
                                            <span class="text-dark">{{ order.table.name }}</span>
                                        </div>
                                        <div v-if="order.tax_pin" class="d-flex justify-content-between gap-2">
                                            <span class="text-muted">Customer KRA PIN</span>
                                            <span class="font-monospace fw-semibold text-dark">{{ order.tax_pin }}</span>
                                        </div>
                                        <div v-if="order.notes" class="pt-2 border-top">
                                            <div class="font-size-11 text-muted mb-1">Order Notes</div>
                                            <div class="font-size-12 text-dark">{{ order.notes }}</div>
                                        </div>
                                        <div v-if="order.delivery" class="pt-2 border-top d-flex flex-column gap-1">
                                            <div class="font-size-10 fw-bold text-uppercase text-muted" style="letter-spacing: 0.35px;">
                                                Delivery Info
                                            </div>
                                            <div v-if="order.delivery.rider_name" class="d-flex justify-content-between gap-2">
                                                <span class="text-muted">Rider</span>
                                                <span class="text-dark fw-medium text-end">
                                                    {{ order.delivery.rider_name }}
                                                    <span v-if="order.delivery.rider_phone" class="text-muted">({{ order.delivery.rider_phone }})</span>
                                                </span>
                                            </div>
                                            <div v-if="order.delivery.vehicle_registration" class="d-flex justify-content-between gap-2">
                                                <span class="text-muted">Vehicle</span>
                                                <span class="font-monospace text-dark">{{ order.delivery.vehicle_registration }}</span>
                                            </div>
                                            <div v-if="order.delivery.delivery_address" class="d-flex justify-content-between gap-2">
                                                <span class="text-muted flex-shrink-0">Address</span>
                                                <span class="text-dark text-end">{{ order.delivery.delivery_address }}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Payments & Verification -->
                            <div class="col-md-7">
                                <div class="bg-white rounded-3 rcp-section-border p-3 h-100">
                                    <div class="d-flex align-items-center justify-content-between mb-2">
                                        <span class="font-size-11 fw-bold text-uppercase text-muted" style="letter-spacing: 0.35px;">
                                            {{ (order.payments || []).length > 1 ? 'Split Payments & Verification' : 'Payment & Verification' }}
                                        </span>
                                        <span class="font-size-11 text-muted">
                                            {{ (order.payments || []).length }} payment{{ (order.payments || []).length === 1 ? '' : 's' }}
                                        </span>
                                    </div>

                                    <div v-if="order.payments && order.payments.length" class="d-flex flex-column gap-2">
                                        <div
                                            v-for="p in order.payments"
                                            :key="p.id"
                                            class="p-2.5 rounded-2 bg-light border"
                                        >
                                            <div class="d-flex justify-content-between align-items-start gap-2">
                                                <div class="min-w-0">
                                                    <div class="d-flex align-items-center flex-wrap gap-1">
                                                        <span class="fw-bold text-dark font-size-12 text-uppercase">{{ formatMethod(p.method) }}</span>
                                                        <span
                                                            v-if="paymentVerifyBadge(p)"
                                                            class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1"
                                                            :class="paymentVerifyBadge(p).cls"
                                                        >
                                                            <Icon :icon="paymentVerifyBadge(p).icon" class="font-size-11" />
                                                            <span>{{ paymentVerifyBadge(p).label }}</span>
                                                        </span>
                                                    </div>
                                                    <div v-if="p.external_reference || p.payment_reference" class="font-monospace text-muted font-size-11 mt-1">
                                                        Ref: {{ p.external_reference || p.payment_reference }}
                                                    </div>
                                                    <div v-if="p.payer_phone" class="text-muted font-size-11">
                                                        Payer: {{ p.payer_phone }}
                                                    </div>
                                                    <div v-if="p.verified_by_name && p.verification_source === 'manual_manager'" class="text-muted font-size-10 mt-1">
                                                        Verified by {{ p.verified_by_name }}
                                                    </div>
                                                    <div v-if="p.status === 'flagged' && p.verification_note" class="text-danger font-size-11 mt-1">
                                                        Flagged: {{ p.verification_note }}
                                                    </div>
                                                </div>
                                                <div class="text-end flex-shrink-0 rcp-num">
                                                    <div class="fw-bold text-dark font-size-13">{{ formatKES(p.amount) }}</div>
                                                    <div v-if="Number(p.change_amount) > 0" class="font-size-10 text-muted">
                                                        Chg: {{ formatKES(p.change_amount) }}
                                                    </div>
                                                </div>
                                            </div>

                                            <!-- Owner / Manager Verification Controls -->
                                            <div
                                                v-if="canVerifyPayments && (!p.is_verified || p.status === 'flagged')"
                                                class="mt-2 pt-2 border-top d-flex flex-column gap-2"
                                            >
                                                <div v-if="flaggingPaymentId === p.id" class="d-flex align-items-center gap-2">
                                                    <input
                                                        v-model="flagReason"
                                                        type="text"
                                                        class="form-control form-control-sm font-size-11"
                                                        placeholder="Reason (e.g. M-PESA code not received)"
                                                        maxlength="255"
                                                        :disabled="verifyingPaymentId === p.id"
                                                    />
                                                    <button
                                                        type="button"
                                                        class="btn btn-sm btn-danger text-nowrap"
                                                        :disabled="verifyingPaymentId === p.id || !flagReason.trim()"
                                                        @click="submitPaymentVerification(p, 'flag')"
                                                    >
                                                        Confirm
                                                    </button>
                                                    <button
                                                        type="button"
                                                        class="btn btn-sm btn-white"
                                                        :disabled="verifyingPaymentId === p.id"
                                                        @click="cancelFlag"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                                <div v-else class="d-flex align-items-center gap-2">
                                                    <button
                                                        type="button"
                                                        class="btn btn-sm btn-white d-inline-flex align-items-center gap-1 text-success fw-semibold"
                                                        :disabled="verifyingPaymentId === p.id"
                                                        @click="submitPaymentVerification(p, 'verify')"
                                                    >
                                                        <span v-if="verifyingPaymentId === p.id" class="spinner-border spinner-border-sm" role="status"></span>
                                                        <Icon v-else icon="ri:verified-badge-fill" class="font-size-13" />
                                                        <span>Mark Verified</span>
                                                    </button>
                                                    <button
                                                        v-if="p.status !== 'flagged'"
                                                        type="button"
                                                        class="btn btn-sm btn-white d-inline-flex align-items-center gap-1 text-danger"
                                                        :disabled="verifyingPaymentId === p.id"
                                                        @click="startFlag(p)"
                                                    >
                                                        <Icon icon="ri:spam-2-line" class="font-size-13" />
                                                        <span>Flag</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div v-else class="text-muted font-size-12 fst-italic py-2">
                                        No payments recorded.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: Receipt Print Preview (58mm / 80mm / A4) -->
                    <div
                        v-else-if="order && activeView === 'preview'"
                        class="mx-auto bg-white shadow-sm rcp-paper"
                        :class="[
                            selectedFormat === 'a4' ? 'rcp-paper-a4 p-4' : 'rcp-paper-thermal p-3',
                            selectedFormat === 'thermal_58' ? 'rcp-paper-58' : '',
                            selectedFormat === 'thermal_80' ? 'rcp-paper-80' : '',
                        ]"
                    >
                        <!-- Business Header -->
                        <div
                            class="pb-3 mb-3 rcp-dashed-bottom"
                            :class="selectedFormat === 'a4' ? 'd-flex justify-content-between align-items-start gap-3' : 'text-center'"
                        >
                            <div :class="selectedFormat === 'a4' ? 'd-flex align-items-center gap-3' : ''">
                                <img
                                    v-if="businessLogo"
                                    :src="businessLogo"
                                    :alt="businessName"
                                    class="rcp-biz-logo"
                                    :class="selectedFormat === 'a4' ? '' : 'mb-2 mx-auto d-block'"
                                />
                                <div>
                                    <div class="fw-bold text-dark" :class="selectedFormat === 'a4' ? 'font-size-18' : 'font-size-15'">
                                        {{ businessName }}
                                    </div>
                                    <div v-if="order.branch?.name" class="text-muted font-size-12">
                                        {{ order.branch.name }}
                                    </div>
                                    <div v-if="businessAddress" class="text-muted font-size-11">
                                        {{ businessAddress }}
                                    </div>
                                    <div v-if="businessContact" class="text-muted font-size-11">
                                        {{ businessContact }}
                                    </div>
                                    <div v-if="businessTaxPin" class="text-muted font-size-11 font-monospace">
                                        PIN: {{ businessTaxPin }}
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="selectedFormat === 'a4'"
                                class="text-end flex-shrink-0"
                            >
                                <div class="text-uppercase fw-bold text-primary font-size-12" style="letter-spacing: 0.6px;">
                                    Official Receipt
                                </div>
                                <div class="font-monospace fw-bold text-dark font-size-15 mt-1">
                                    {{ order.receipt_number || order.order_number }}
                                </div>
                                <div class="font-size-11 text-muted mt-1">{{ formattedDateTime }}</div>
                            </div>
                        </div>

                        <!-- Transaction Metadata -->
                        <div class="pb-3 mb-3 rcp-dashed-bottom font-size-12">
                            <div class="row g-1">
                                <div class="col-6 text-muted">Receipt / Order #</div>
                                <div class="col-6 text-end font-monospace fw-semibold text-dark">
                                    {{ order.order_number }}
                                </div>

                                <div class="col-6 text-muted">Date &amp; Time</div>
                                <div class="col-6 text-end text-dark">{{ formattedDateTime }}</div>

                                <div class="col-6 text-muted">Order Type</div>
                                <div class="col-6 text-end">
                                    <span
                                        class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                        :style="{
                                            backgroundColor: orderTypeBadge.bg,
                                            color: orderTypeBadge.color,
                                            border: '1px solid ' + orderTypeBadge.border,
                                        }"
                                    >
                                        <Icon :icon="orderTypeBadge.icon" class="font-size-12" />
                                        <span>{{ orderTypeBadge.label }}</span>
                                    </span>
                                </div>

                                <div class="col-6 text-muted">Cashier</div>
                                <div class="col-6 text-end text-dark">{{ order.cashier?.name || 'Staff' }}</div>

                                <template v-if="order.shift?.shift_number">
                                    <div class="col-6 text-muted">Shift</div>
                                    <div class="col-6 text-end font-monospace text-dark">{{ order.shift.shift_number }}</div>
                                </template>

                                <template v-if="order.table?.name">
                                    <div class="col-6 text-muted">Table</div>
                                    <div class="col-6 text-end text-dark">{{ order.table.name }}</div>
                                </template>

                                <template v-if="order.customer">
                                    <div class="col-6 text-muted">Customer</div>
                                    <div class="col-6 text-end fw-semibold text-dark">{{ order.customer.name }}</div>
                                    <template v-if="order.customer.phone">
                                        <div class="col-6 text-muted">Phone</div>
                                        <div class="col-6 text-end text-dark">{{ order.customer.phone }}</div>
                                    </template>
                                </template>

                                <template v-if="order.tax_pin">
                                    <div class="col-6 text-muted">Customer KRA PIN</div>
                                    <div class="col-6 text-end font-monospace fw-semibold text-dark">{{ order.tax_pin }}</div>
                                </template>
                            </div>

                            <!-- Delivery Details (where applicable) -->
                            <div
                                v-if="order.delivery"
                                class="mt-2 pt-2 rcp-dashed-top font-size-11"
                            >
                                <div class="fw-bold text-uppercase text-muted mb-1" style="font-size: 10px; letter-spacing: 0.4px;">
                                    Delivery Details
                                </div>
                                <div v-if="order.delivery.rider_name" class="d-flex justify-content-between">
                                    <span class="text-muted">Rider</span>
                                    <span class="text-dark fw-medium">
                                        {{ order.delivery.rider_name }}
                                        <span v-if="order.delivery.rider_phone">({{ order.delivery.rider_phone }})</span>
                                    </span>
                                </div>
                                <div v-if="order.delivery.vehicle_registration" class="d-flex justify-content-between">
                                    <span class="text-muted">Vehicle</span>
                                    <span class="font-monospace text-dark">{{ order.delivery.vehicle_registration }}</span>
                                </div>
                                <div v-if="order.delivery.delivery_address" class="d-flex justify-content-between gap-2">
                                    <span class="text-muted flex-shrink-0">Address</span>
                                    <span class="text-dark text-end">{{ order.delivery.delivery_address }}</span>
                                </div>
                            </div>
                        </div>

                        <!-- Items Breakdown -->
                        <div class="pb-3 mb-3 rcp-dashed-bottom">
                            <table class="table table-sm table-borderless mb-0 font-size-12 rcp-items-table">
                                <thead>
                                    <tr class="text-muted text-uppercase" style="font-size: 10px; border-bottom: 1px solid #edf0f5;">
                                        <th class="ps-0">Item</th>
                                        <th class="text-center">Qty</th>
                                        <th class="text-end">Price</th>
                                        <th class="text-end pe-0">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(item, idx) in (order.items || [])" :key="item.id || idx">
                                        <td class="ps-0 py-1">
                                            <div class="fw-semibold text-dark">{{ item.product_name }}</div>
                                            <div v-if="Number(item.discount_amount) > 0" class="text-success" style="font-size: 10px;">
                                                Discount: -{{ formatKES(item.discount_amount) }}
                                            </div>
                                        </td>
                                        <td class="text-center py-1 rcp-num text-nowrap">{{ formatQty(item.quantity) }}</td>
                                        <td class="text-end py-1 rcp-num text-nowrap text-muted">{{ formatKES(item.unit_price) }}</td>
                                        <td class="text-end pe-0 py-1 rcp-num fw-semibold text-dark text-nowrap">{{ formatKES(item.total) }}</td>
                                    </tr>
                                    <tr v-if="!(order.items && order.items.length)">
                                        <td colspan="4" class="text-center text-muted py-2 fst-italic">No line items recorded</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Financial & Payment Breakdown -->
                        <div class="pb-3 mb-3 rcp-dashed-bottom font-size-12 d-flex flex-column gap-1">
                            <div class="d-flex justify-content-between">
                                <span class="text-muted">Subtotal</span>
                                <span class="rcp-num text-dark">{{ formatKES(order.subtotal) }}</span>
                            </div>
                            <div v-if="Number(order.discount_amount) > 0" class="d-flex justify-content-between text-success">
                                <span>Discounts</span>
                                <span class="rcp-num">-{{ formatKES(order.discount_amount) }}</span>
                            </div>
                            <div v-if="Number(order.tax_amount) > 0" class="d-flex justify-content-between">
                                <span class="text-muted">Tax / VAT</span>
                                <span class="rcp-num text-dark">{{ formatKES(order.tax_amount) }}</span>
                            </div>
                            <div v-if="Number(order.delivery_fee) > 0" class="d-flex justify-content-between">
                                <span class="text-muted">Delivery Fee</span>
                                <span class="rcp-num text-dark">{{ formatKES(order.delivery_fee) }}</span>
                            </div>

                            <div class="d-flex justify-content-between fw-bold text-dark font-size-14 pt-2 mt-1 rcp-dashed-top">
                                <span>Total Payable</span>
                                <span class="rcp-num">{{ formatKES(order.total_amount) }}</span>
                            </div>

                            <!-- Split / Payment Method Allocations with Verification Status -->
                            <div v-if="order.payments && order.payments.length > 0" class="mt-2 pt-2 rcp-dashed-top">
                                <div class="text-uppercase fw-bold text-muted mb-1" style="font-size: 10px; letter-spacing: 0.4px;">
                                    {{ order.payments.length > 1 ? 'Split Payment Breakdown' : 'Payment Method' }}
                                </div>
                                <div
                                    v-for="p in order.payments"
                                    :key="p.id"
                                    class="py-2"
                                    :class="{ 'border-bottom': order.payments.length > 1 }"
                                >
                                    <div class="d-flex justify-content-between align-items-start gap-2">
                                        <div class="min-w-0">
                                            <div class="d-flex align-items-center flex-wrap gap-1">
                                                <span class="fw-semibold text-dark text-uppercase">{{ formatMethod(p.method) }}</span>
                                                <span v-if="p.external_reference" class="font-monospace text-muted font-size-11">
                                                    ({{ p.external_reference }})
                                                </span>
                                                <span v-else-if="p.payment_reference" class="font-monospace text-muted font-size-11">
                                                    ({{ p.payment_reference }})
                                                </span>
                                                <span
                                                    v-if="paymentVerifyBadge(p)"
                                                    class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1"
                                                    :class="paymentVerifyBadge(p).cls"
                                                >
                                                    <Icon :icon="paymentVerifyBadge(p).icon" class="font-size-11" />
                                                    <span>{{ paymentVerifyBadge(p).label }}</span>
                                                </span>
                                            </div>
                                            <div v-if="p.verified_by_name && p.verification_source === 'manual_manager'" class="text-muted mt-1" style="font-size: 10px;">
                                                Verified by {{ p.verified_by_name }}
                                            </div>
                                            <div v-if="p.status === 'flagged' && p.verification_note" class="text-danger mt-1" style="font-size: 10px;">
                                                Flagged: {{ p.verification_note }}
                                            </div>
                                        </div>
                                        <span class="rcp-num fw-semibold text-dark text-nowrap">{{ formatKES(p.amount) }}</span>
                                    </div>

                                    <!-- Owner / Manager Verification Controls (non-cash or unverified/flagged payments) -->
                                    <div
                                        v-if="canVerifyPayments && (!p.is_verified || p.status === 'flagged')"
                                        class="mt-2 d-flex flex-column gap-2"
                                    >
                                        <div v-if="flaggingPaymentId === p.id" class="d-flex align-items-center gap-2">
                                            <input
                                                v-model="flagReason"
                                                type="text"
                                                class="form-control form-control-sm font-size-11"
                                                placeholder="Reason (e.g. M-PESA code not received)"
                                                maxlength="255"
                                                :disabled="verifyingPaymentId === p.id"
                                            />
                                            <button
                                                type="button"
                                                class="btn btn-sm btn-danger text-nowrap"
                                                :disabled="verifyingPaymentId === p.id || !flagReason.trim()"
                                                @click="submitPaymentVerification(p, 'flag')"
                                            >
                                                Confirm Flag
                                            </button>
                                            <button
                                                type="button"
                                                class="btn btn-sm btn-white"
                                                :disabled="verifyingPaymentId === p.id"
                                                @click="cancelFlag"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                        <div v-else class="d-flex align-items-center gap-2">
                                            <button
                                                type="button"
                                                class="btn btn-sm btn-white d-inline-flex align-items-center gap-1 text-success fw-semibold"
                                                :disabled="verifyingPaymentId === p.id"
                                                @click="submitPaymentVerification(p, 'verify')"
                                            >
                                                <span v-if="verifyingPaymentId === p.id" class="spinner-border spinner-border-sm" role="status"></span>
                                                <Icon v-else icon="ri:verified-badge-fill" class="font-size-13" />
                                                <span>Mark Verified</span>
                                            </button>
                                            <button
                                                v-if="p.status !== 'flagged'"
                                                type="button"
                                                class="btn btn-sm btn-white d-inline-flex align-items-center gap-1 text-danger"
                                                :disabled="verifyingPaymentId === p.id"
                                                @click="startFlag(p)"
                                            >
                                                <Icon icon="ri:spam-2-line" class="font-size-13" />
                                                <span>Flag</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="d-flex justify-content-between pt-2 mt-1 rcp-dashed-top">
                                <span class="text-muted">Amount Paid</span>
                                <span class="rcp-num fw-bold text-success">{{ formatKES(order.paid_amount) }}</span>
                            </div>
                            <div v-if="totalChangeGiven > 0" class="d-flex justify-content-between">
                                <span class="text-muted">Change Given</span>
                                <span class="rcp-num fw-semibold text-dark">{{ formatKES(totalChangeGiven) }}</span>
                            </div>
                            <div v-if="Number(order.outstanding_balance) > 0" class="d-flex justify-content-between text-danger fw-bold">
                                <span>Outstanding Balance</span>
                                <span class="rcp-num">{{ formatKES(order.outstanding_balance) }}</span>
                            </div>
                        </div>

                        <!-- Footer -->
                        <div class="text-center font-size-11 text-muted">
                            <div class="fw-semibold text-dark">{{ footerMessage }}</div>
                            <div class="mt-1 opacity-75">Powered by PaySol POS</div>
                        </div>
                    </div>
                </div>

                <!-- Modal Footer Actions -->
                <div class="modal-footer bg-white rcp-footer-divider py-3 px-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <button
                        type="button"
                        class="btn btn-white"
                        :disabled="isPrinting"
                        @click="handleClose"
                    >
                        Close
                    </button>

                    <div v-if="order" class="d-flex align-items-center gap-2 ms-auto flex-wrap">
                        <button
                            type="button"
                            class="btn btn-white d-inline-flex align-items-center gap-2"
                            :disabled="isPrinting || loading"
                            @click="handlePrint('pdf')"
                        >
                            <Icon icon="ri:file-pdf-2-line" class="fs-5 text-danger" />
                            <span>Download PDF</span>
                        </button>
                        <button
                            type="button"
                            class="btn btn-primary d-inline-flex align-items-center gap-2 fw-semibold"
                            :disabled="isPrinting || loading"
                            @click="handlePrint(selectedFormat)"
                        >
                            <span v-if="isPrinting" class="spinner-border spinner-border-sm" role="status"></span>
                            <Icon v-else icon="ri:printer-line" class="fs-5" />
                            <span>{{ isPrinting ? 'Preparing...' : (isReprint ? 'Reprint Receipt' : 'Print Receipt') }}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
/**
 * ReceiptDetailsModal.vue
 * Reusable Receipt viewer, multi-format printer (58mm, 80mm, A4) and PDF exporter.
 *
 * Calls POST /api/v1/tenant/sales/orders/{id}/reprint for audit logging (non-financial;
 * never modifies stock or transaction totals).
 */
import { computed, ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import SkeletonLoader from "@/components/Loaders/SkeletonLoader.vue";
import salesApi from "@/api/sales";
import { useAuthStore } from "@/stores/auth";
import { formatKES } from "@/utils/currency";
import { getOrderTypeBadge } from "@/utils/orderTypes";
import {
    PRINTER_PROFILES,
    detectActivePrinter,
    saveWorkstationPrinter,
} from "@/utils/printerDetection";

const props = defineProps({
    open: { type: Boolean, default: false },
    order: { type: Object, default: null },
    loading: { type: Boolean, default: false },
    errorMessage: { type: String, default: "" },
    isReprint: { type: Boolean, default: true },
    autoPrintMode: { type: String, default: null }, // null | 'print' | 'pdf'
});

const emit = defineEmits(["close", "retry", "printed", "order-updated", "verify-error"]);

const authStore = useAuthStore();
const activeView = ref("details"); // 'details' | 'preview'
const selectedFormat = ref("thermal_58");
const printerSourceLabel = ref("");
const isPrinting = ref(false);
const verifyingPaymentId = ref(null);
const flaggingPaymentId = ref(null);
const flagReason = ref("");

const totalItemsCount = computed(() =>
    Array.isArray(props.order?.items) ? props.order.items.length : Number(props.order?.items_count || 0)
);

const totalQuantitySum = computed(() => {
    if (Array.isArray(props.order?.items) && props.order.items.length) {
        return props.order.items.reduce((sum, it) => sum + Number(it.quantity || 0), 0);
    }
    return Number(props.order?.items_quantity_sum || 0);
});

watch(
    () => props.open,
    (isOpen) => {
        if (isOpen) {
            activeView.value = props.autoPrintMode ? "preview" : "details";
        }
    }
);

const canVerifyPayments = computed(() => {
    const role = String(authStore.role || authStore.membership?.role || "").toLowerCase();
    return role === "owner" || role === "manager";
});

function paymentVerifyBadge(p) {
    const method = String(p?.method || "").toLowerCase();
    // Cash is reconciled at shift close, not individually verified
    if (method === "cash") return null;

    if (p?.status === "flagged") {
        return { label: "Flagged", icon: "ri:spam-2-fill", cls: "bg-danger-subtle text-danger" };
    }
    if (p?.is_verified) {
        const isAuto = ["daraja_stk", "daraja_c2b", "daraja_auto", "statement_match"].includes(
            String(p?.verification_source || "")
        );
        return isAuto
            ? { label: "Auto-Verified", icon: "ri:verified-badge-fill", cls: "bg-success-subtle text-success" }
            : { label: "Manager Verified", icon: "ri:shield-check-line", cls: "bg-info-subtle text-info" };
    }
    return { label: "Pending Check", icon: "ri:time-line", cls: "bg-warning-subtle text-warning" };
}

function startFlag(p) {
    flaggingPaymentId.value = p.id;
    flagReason.value = "";
}

function cancelFlag() {
    flaggingPaymentId.value = null;
    flagReason.value = "";
}

async function submitPaymentVerification(payment, action) {
    if (!props.order?.id || !payment?.id || verifyingPaymentId.value) return;
    verifyingPaymentId.value = payment.id;
    try {
        const note = action === "flag" ? flagReason.value.trim() : null;
        const res = await salesApi.verifyPayment(props.order.id, payment.id, action, note);
        const updatedOrder = res.data?.order || null;
        flaggingPaymentId.value = null;
        flagReason.value = "";
        if (updatedOrder) {
            emit("order-updated", { order: updatedOrder, action, payment });
        }
    } catch (err) {
        const msg =
            err?.response?.data?.message ||
            Object.values(err?.response?.data?.errors || {})?.flat()?.[0] ||
            "Could not update payment verification.";
        emit("verify-error", msg);
    } finally {
        verifyingPaymentId.value = null;
    }
}

const formatOptions = [
    PRINTER_PROFILES.thermal_58,
    PRINTER_PROFILES.thermal_80,
    PRINTER_PROFILES.a4,
];

const business = computed(() => authStore.business || {});
const businessName = computed(() => business.value.name || "PaySol Business");
const businessLogo = computed(() => business.value.logo_url || business.value.logo || null);
const businessAddress = computed(() => business.value.address || business.value.location || "");
const businessContact = computed(() =>
    [business.value.phone, business.value.email].filter(Boolean).join(" · ")
);
const businessTaxPin = computed(() => business.value.kra_pin || business.value.tax_pin || "");
const footerMessage = computed(
    () => business.value.settings?.receipt?.footer_message || "Thank you for your business!"
);

function selectFormat(fmt) {
    selectedFormat.value = fmt;
    saveWorkstationPrinter(fmt);
    printerSourceLabel.value = "Saved on this terminal";
}

async function initPrinterFormat() {
    const detected = await detectActivePrinter(business.value.settings || null);
    selectedFormat.value = detected.printerType || "thermal_58";
    printerSourceLabel.value = detected.sourceLabel || "";
}

watch(
    () => [props.open, props.order?.id, props.loading],
    async ([isOpen, orderId, isLoading]) => {
        if (isOpen && !printerSourceLabel.value) {
            await initPrinterFormat();
        }
        if (isOpen && orderId && !isLoading && props.autoPrintMode) {
            const mode = props.autoPrintMode;
            setTimeout(() => {
                if (props.open && props.order?.id === orderId) {
                    handlePrint(mode === "pdf" ? "pdf" : selectedFormat.value);
                }
            }, 120);
        }
    },
    { immediate: true }
);

const formattedDateTime = computed(() => {
    const ts = props.order?.created_at;
    if (!ts) return "—";
    const d = new Date(ts);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
});

const orderTypeBadge = computed(() => getOrderTypeBadge(props.order || {}));
const orderTypeLabel = computed(() => orderTypeBadge.value.label);

const paymentStatusBadge = computed(() => {
    const st = String(props.order?.payment_status || "").toLowerCase();
    const hasPending = (props.order?.payments || []).some((p) => p.status === "pending_verification");
    if (st === "paid" && !hasPending) return { label: "Paid", cls: "bg-success-subtle text-success border border-success-subtle" };
    if (hasPending) return { label: "Pending Verification", cls: "bg-warning-subtle text-warning border border-warning-subtle" };
    if (st === "partial") return { label: "Partially Paid", cls: "bg-info-subtle text-info border border-info-subtle" };
    return { label: st || "Unpaid", cls: "bg-danger-subtle text-danger border border-danger-subtle" };
});

const totalChangeGiven = computed(() => {
    if (props.order?.change_amount !== undefined) return Number(props.order.change_amount || 0);
    return (props.order?.payments || []).reduce((s, p) => s + Number(p.change_amount || 0), 0);
});

function formatQty(qty) {
    const n = Number(qty || 0);
    return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(3)));
}

function formatMethod(method) {
    const m = String(method || "").toLowerCase();
    if (m === "mpesa") return "M-PESA";
    if (m === "cash") return "Cash";
    if (m === "card") return "Card";
    if (m === "bank") return "Bank";
    if (m === "credit") return "Credit";
    if (m === "loyalty") return "Loyalty";
    return m.toUpperCase();
}

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function buildPrintableHtml(order, format) {
    const isPdf = format === "pdf";
    const profileKey = isPdf ? "a4" : format;
    const profile = PRINTER_PROFILES[profileKey] || PRINTER_PROFILES.thermal_58;
    const isThermal = profileKey !== "a4";
    const itemsRows = (order.items || [])
        .map(
            (item) => `
            <tr>
                <td class="item-name">
                    ${escapeHtml(item.product_name)}
                    ${Number(item.discount_amount) > 0 ? `<div class="sub">Disc: -${escapeHtml(formatKES(item.discount_amount))}</div>` : ""}
                </td>
                <td class="num center">${escapeHtml(formatQty(item.quantity))}</td>
                <td class="num right">${escapeHtml(formatKES(item.unit_price))}</td>
                <td class="num right bold">${escapeHtml(formatKES(item.total))}</td>
            </tr>`
        )
        .join("");

    const paymentRows = (order.payments || [])
        .map(
            (p) => `
            <div class="row">
                <span>${escapeHtml(formatMethod(p.method))}${p.external_reference ? ` (${escapeHtml(p.external_reference)})` : p.payment_reference ? ` (${escapeHtml(p.payment_reference)})` : ""}</span>
                <span class="num bold">${escapeHtml(formatKES(p.amount))}</span>
            </div>`
        )
        .join("");

    const deliveryHtml = order.delivery
        ? `
        <div class="section">
            <div class="label">DELIVERY</div>
            ${order.delivery.rider_name ? `<div class="row"><span>Rider</span><span>${escapeHtml(order.delivery.rider_name)} ${order.delivery.rider_phone ? `(${escapeHtml(order.delivery.rider_phone)})` : ""}</span></div>` : ""}
            ${order.delivery.vehicle_registration ? `<div class="row"><span>Vehicle</span><span>${escapeHtml(order.delivery.vehicle_registration)}</span></div>` : ""}
            ${order.delivery.delivery_address ? `<div class="row"><span>Address</span><span>${escapeHtml(order.delivery.delivery_address)}</span></div>` : ""}
        </div>`
        : "";

    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Receipt-${escapeHtml(order.order_number)}</title>
<style>
${profile.pageCss}
* { box-sizing: border-box; }
body {
    margin: 0;
    padding: ${isThermal ? "4mm 2mm" : "0"};
    font-family: ${isThermal ? "'Courier New', monospace" : "'Segoe UI', Arial, sans-serif"};
    font-size: ${profileKey === "thermal_58" ? "10px" : profileKey === "thermal_80" ? "11px" : "12px"};
    color: #111827;
    background: #fff;
}
.sheet {
    width: ${isThermal ? profile.contentWidth : "100%"};
    margin: 0 auto;
}
.center { text-align: center; }
.right { text-align: right; }
.bold { font-weight: 700; }
.num { font-variant-numeric: tabular-nums; white-space: nowrap; }
.biz-name { font-size: ${isThermal ? "14px" : "18px"}; font-weight: 700; }
.sub { font-size: ${isThermal ? "9px" : "11px"}; color: #4b5563; }
.section { border-top: 1px dashed #9ca3af; padding-top: 6px; margin-top: 6px; }
.label { font-size: 9px; font-weight: 700; letter-spacing: 0.4px; color: #4b5563; margin-bottom: 3px; }
.row { display: flex; justify-content: space-between; gap: 8px; margin: 2px 0; }
table { width: 100%; border-collapse: collapse; margin-top: 4px; }
th, td { padding: 3px 2px; vertical-align: top; }
th { border-bottom: 1px solid #d1d5db; font-size: 9px; text-transform: uppercase; text-align: left; }
.total-row { font-size: ${isThermal ? "13px" : "15px"}; font-weight: 700; border-top: 1px solid #111827; padding-top: 5px; margin-top: 5px; }
.footer { border-top: 1px dashed #9ca3af; padding-top: 8px; margin-top: 10px; text-align: center; }
</style>
</head>
<body>
<div class="sheet">
    <div class="${isThermal ? "center" : ""}">
        <div class="biz-name">${escapeHtml(businessName.value)}</div>
        ${order.branch?.name ? `<div class="sub">${escapeHtml(order.branch.name)}</div>` : ""}
        ${businessAddress.value ? `<div class="sub">${escapeHtml(businessAddress.value)}</div>` : ""}
        ${businessContact.value ? `<div class="sub">${escapeHtml(businessContact.value)}</div>` : ""}
        ${businessTaxPin.value ? `<div class="sub">PIN: ${escapeHtml(businessTaxPin.value)}</div>` : ""}
        ${props.isReprint ? `<div class="sub bold" style="margin-top:4px;">*** REPRINT COPY ***</div>` : ""}
    </div>

    <div class="section">
        <div class="row"><span>Receipt #</span><span class="bold">${escapeHtml(order.order_number)}</span></div>
        <div class="row"><span>Date</span><span>${escapeHtml(formattedDateTime.value)}</span></div>
        <div class="row"><span>Order Type</span><span>${escapeHtml(orderTypeLabel.value)}</span></div>
        <div class="row"><span>Cashier</span><span>${escapeHtml(order.cashier?.name || "Staff")}</span></div>
        ${order.customer ? `<div class="row"><span>Customer</span><span class="bold">${escapeHtml(order.customer.name)}</span></div>` : ""}
        ${order.tax_pin ? `<div class="row"><span>Customer PIN</span><span>${escapeHtml(order.tax_pin)}</span></div>` : ""}
    </div>
    ${deliveryHtml}
    <div class="section">
        <table>
            <thead>
                <tr>
                    <th>Item</th>
                    <th class="center">Qty</th>
                    <th class="right">Price</th>
                    <th class="right">Total</th>
                </tr>
            </thead>
            <tbody>${itemsRows}</tbody>
        </table>
    </div>
    <div class="section">
        <div class="row"><span>Subtotal</span><span class="num">${escapeHtml(formatKES(order.subtotal))}</span></div>
        ${Number(order.discount_amount) > 0 ? `<div class="row"><span>Discounts</span><span class="num">-${escapeHtml(formatKES(order.discount_amount))}</span></div>` : ""}
        ${Number(order.tax_amount) > 0 ? `<div class="row"><span>Tax / VAT</span><span class="num">${escapeHtml(formatKES(order.tax_amount))}</span></div>` : ""}
        ${Number(order.delivery_fee) > 0 ? `<div class="row"><span>Delivery Fee</span><span class="num">${escapeHtml(formatKES(order.delivery_fee))}</span></div>` : ""}
        <div class="row total-row"><span>TOTAL PAYABLE</span><span class="num">${escapeHtml(formatKES(order.total_amount))}</span></div>
    </div>
    <div class="section">
        <div class="label">${(order.payments || []).length > 1 ? "SPLIT PAYMENTS" : "PAYMENT"}</div>
        ${paymentRows}
        <div class="row bold" style="margin-top:4px;"><span>Amount Paid</span><span class="num">${escapeHtml(formatKES(order.paid_amount))}</span></div>
        ${totalChangeGiven.value > 0 ? `<div class="row"><span>Change Given</span><span class="num">${escapeHtml(formatKES(totalChangeGiven.value))}</span></div>` : ""}
        ${Number(order.outstanding_balance) > 0 ? `<div class="row bold"><span>Balance Due</span><span class="num">${escapeHtml(formatKES(order.outstanding_balance))}</span></div>` : ""}
    </div>
    <div class="footer">
        <div class="bold">${escapeHtml(footerMessage.value)}</div>
        <div class="sub">Powered by PaySol POS</div>
    </div>
</div>
</body>
</html>`;
}

async function handlePrint(format) {
    if (!props.order?.id || isPrinting.value) return;
    isPrinting.value = true;
    try {
        // Log non-financial reprint audit in backend (never touches stock or totals)
        try {
            await salesApi.reprint(props.order.id, format);
        } catch (err) {
            console.warn("Reprint audit log skipped:", err);
        }

        const html = buildPrintableHtml(props.order, format);
        const iframe = document.createElement("iframe");
        iframe.style.position = "fixed";
        iframe.style.right = "0";
        iframe.style.bottom = "0";
        iframe.style.width = "0";
        iframe.style.height = "0";
        iframe.style.border = "0";
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow.document;
        doc.open();
        doc.write(html);
        doc.close();

        const prevTitle = document.title;
        document.title = `Receipt-${props.order.order_number}`;

        setTimeout(() => {
            try {
                iframe.contentWindow.focus();
                iframe.contentWindow.print();
            } finally {
                document.title = prevTitle;
                setTimeout(() => iframe.remove(), 1200);
            }
        }, 180);

        emit("printed", { order: props.order, format });
    } finally {
        isPrinting.value = false;
    }
}

function handleClose() {
    if (isPrinting.value) return;
    emit("close");
}
</script>

<style scoped>
.rcp-divider {
    border-bottom: 1px solid #edf0f5 !important;
}

.rcp-footer-divider {
    border-top: 1px solid #edf0f5 !important;
}

.rcp-section-border {
    border: 1px solid #edf0f5;
}

.rcp-dashed-bottom {
    border-bottom: 1px dashed #dbe2ea;
}

.rcp-dashed-top {
    border-top: 1px dashed #dbe2ea;
}

.rcp-paper {
    border: 1px solid #e6ebf2;
    border-radius: 10px;
}

.rcp-paper-58 {
    max-width: 310px;
    font-family: "Courier New", Courier, monospace;
}

.rcp-paper-80 {
    max-width: 390px;
    font-family: "Courier New", Courier, monospace;
}

.rcp-paper-a4 {
    max-width: 100%;
}

.rcp-biz-logo {
    max-height: 44px;
    max-width: 120px;
    object-fit: contain;
}

.rcp-num {
    font-variant-numeric: tabular-nums;
}

.rcp-nav-tab {
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    padding: 10px 14px;
    font-size: 13px;
    font-weight: 600;
    color: #64748b;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: color 0.15s ease, border-color 0.15s ease;
    margin-bottom: -1px;
}

.rcp-nav-tab:hover {
    color: #1e293b;
}

.rcp-nav-tab.is-active {
    color: #2164f3;
    border-bottom-color: #2164f3;
}

.rcp-item-row {
    border-bottom: 1px solid #f1f5f9;
}

.rcp-item-row:last-child {
    border-bottom: none;
}

.rcp-item-thumb {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    background-color: #f8fafc;
    border: 1px solid #edf0f5;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}
</style>
