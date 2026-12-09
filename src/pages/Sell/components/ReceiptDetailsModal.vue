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
            style="max-width: 880px;"
        >
            <!-- One width for every tab so the modal never jumps when switching (27 Nov 2026) -->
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
                                <!-- The money and its confirmation, side by side (27 Nov 2026) -->
                                <PaymentStatusBadges v-if="order" :order="order" />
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
                            <!-- When, where and who, in one line: 27 Nov, 7:42 pm · Dine-in, table T4 · Served by Simon -->
                            <div class="font-size-12 text-muted mt-1 text-truncate">
                                <span>{{ formattedDateTime }}</span>
                                <template v-if="order">
                                    <span class="mx-1">·</span>
                                    <span>{{ orderTypeBadge.label }}<template v-if="order.table?.name">, table {{ order.table.name }}</template></span>
                                </template>
                                <template v-if="order?.cashier?.name">
                                    <span class="mx-1">·</span>
                                    <span>Served by {{ order.cashier.name }}</span>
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
                    <div v-tab-ink class="d-flex align-items-center gap-1">
                        <button
                            type="button"
                            class="rcp-nav-tab"
                            :class="{ 'is-active': activeView === 'details' }"
                            @click="activeView = 'details'"
                        >
                            <Icon icon="ri:file-list-3-line" class="font-size-14" />
                            <span>Details</span>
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
                            <span>Customer Receipt</span>
                        </button>
                        <button
                            type="button"
                            class="rcp-nav-tab"
                            :class="{ 'is-active': activeView === 'history' }"
                            @click="activeView = 'history'"
                        >
                            <Icon icon="ri:history-line" class="font-size-14" />
                            <span>History</span>
                            <span
                                v-if="historyEvents.length"
                                class="badge rounded-pill font-size-10 ms-1"
                                :class="activeView === 'history' ? 'bg-primary-subtle text-primary' : 'bg-light text-muted'"
                            >
                                {{ historyEvents.length }}
                            </span>
                        </button>
                    </div>
                </div>

                <!-- Body -->
                <div class="modal-body p-4 bg-white">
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
                                        <template v-if="Number(order.discount_amount) > 0">
                                            · <span class="text-success">saved {{ formatKES(order.discount_amount) }}</span>
                                        </template>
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
                                    <!-- What the customer handed over is what a manager checks in a dispute -->
                                    <div v-else-if="cashTendered > 0" class="font-size-11 text-muted mt-1">
                                        Cash given {{ formatKES(cashTendered) }} · change {{ formatKES(totalChangeGiven) }}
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
                                        Customer
                                    </div>
                                    <div class="font-size-14 fw-bold text-dark mt-1 text-truncate">
                                        {{ order.customer?.name || 'Walk-in Customer' }}
                                    </div>
                                    <div class="font-size-11 text-muted mt-1 text-truncate">
                                        <template v-if="order.customer">
                                            {{ maskPhone(order.customer.phone) }}
                                            <template v-if="order.customer.loyalty_tier"> · {{ order.customer.loyalty_tier }}</template>
                                        </template>
                                        <template v-else>
                                            {{ order.table?.name ? `Table ${order.table.name}` : orderTypeBadge.label }}
                                        </template>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Loyalty: what this sale earned the customer, shown as plainly as the money
                             (Kelvin, 27 Nov 2026). Recorded at the sale with the balance straight after it;
                             older receipts have no recorded balance, so today's is shown and says so. -->
                        <div
                            v-if="order.customer && Number(order.points_earned) > 0"
                            class="rcp-loyalty d-flex align-items-center gap-3 rounded-3 px-3 py-2"
                        >
                            <span class="rcp-loyalty-icon">
                                <Icon icon="ri:star-smile-line" class="fs-5" />
                            </span>
                            <span class="flex-grow-1 min-w-0">
                                <span class="d-block fw-semibold text-dark">
                                    +{{ order.points_earned }} loyalty point{{ Number(order.points_earned) === 1 ? '' : 's' }} earned
                                </span>
                                <span class="d-block font-size-12 text-muted text-truncate">
                                    {{ order.customer.name }} · on this sale
                                </span>
                            </span>
                            <span class="text-end flex-shrink-0">
                                <span class="d-block rcp-k">{{ order.points_balance_after != null ? 'Balance after' : 'Balance now' }}</span>
                                <span class="fw-semibold text-dark rcp-num">
                                    {{ Number(order.points_balance_after ?? order.customer.loyalty_points ?? 0).toLocaleString('en-KE') }} pts
                                </span>
                            </span>
                        </div>

                        <!-- Items, as in the chosen design (27 Nov 2026): the product's photo (the shop's own,
                             else the catalogue's) or a tinted icon, name, qty × price, the discount tag under its
                             line, the old price struck out on the right, and the sum below a dashed line. -->
                        <div class="rounded-3 rcp-section-border overflow-hidden">
                            <div class="d-flex justify-content-between align-items-center px-3 py-2 bg-light">
                                <span class="rcp-k">Items</span>
                                <span class="font-size-12 text-muted">
                                    {{ totalItemsCount }} line{{ totalItemsCount === 1 ? '' : 's' }} · {{ formatQty(totalQuantitySum) }} qty
                                </span>
                            </div>

                            <div v-if="order.items && order.items.length" class="px-3">
                                <div
                                    v-for="(item, idx) in order.items"
                                    :key="item.id || idx"
                                    class="d-flex align-items-center gap-2 py-2 rcp-line"
                                    :class="{ 'is-last': idx === order.items.length - 1 }"
                                >
                                    <span
                                        class="rcp-thumb"
                                        :style="showPhoto(item, idx) ? null : { backgroundColor: itemTint(item).bg, color: itemTint(item).fg, borderColor: 'transparent' }"
                                    >
                                        <img
                                            v-if="showPhoto(item, idx)"
                                            :src="item.image_url"
                                            alt=""
                                            loading="lazy"
                                            @error="failedPhotos[item.id || idx] = true"
                                        />
                                        <Icon v-else :icon="itemTint(item).icon" class="font-size-16" />
                                    </span>

                                    <span class="flex-grow-1 min-w-0">
                                        <span class="d-block fw-medium text-dark text-truncate">
                                            {{ item.product_name }}
                                            <span
                                                v-if="Number(item.returned_quantity) > 0"
                                                class="badge bg-danger-subtle text-danger font-size-10 ms-1"
                                            >
                                                Returned {{ item.returned_quantity }}
                                            </span>
                                        </span>
                                        <span class="d-block font-size-12 text-muted rcp-num">
                                            {{ formatQty(item.quantity) }} × {{ formatKES(item.unit_price) }}
                                        </span>
                                        <span v-if="Number(item.discount_amount) > 0" class="d-flex flex-wrap align-items-center gap-2 mt-1">
                                            <span class="rcp-disc-tag">
                                                − KES {{ plainMoney(item.discount_amount) }}<template v-if="discountPercent(item)"> · {{ discountPercent(item) }}%</template><template v-if="discountInfo(item).reason"> · {{ discountInfo(item).reason }}</template>
                                            </span>
                                            <span v-if="discountInfo(item).approver" class="font-size-11 text-muted">
                                                approved by {{ discountInfo(item).approver }}
                                            </span>
                                        </span>
                                        <span v-if="discountInfo(item).otherNote" class="d-block font-size-11 text-muted fst-italic mt-1">
                                            {{ discountInfo(item).otherNote }}
                                        </span>
                                    </span>

                                    <span class="text-end flex-shrink-0 rcp-num">
                                        <s v-if="Number(item.discount_amount) > 0" class="d-block font-size-12" style="color: #adb5bd;">
                                            {{ plainMoney(item.subtotal) }}
                                        </s>
                                        <span class="fw-semibold text-dark">{{ formatKES(item.total) }}</span>
                                    </span>
                                </div>
                            </div>
                            <div v-else class="p-4 text-center text-muted font-size-12 fst-italic">
                                No line items recorded for this receipt.
                            </div>

                            <div class="mx-3 py-2 d-flex flex-column gap-1 rcp-dashed-top">
                                <div class="d-flex justify-content-between">
                                    <span>Subtotal</span>
                                    <span class="rcp-num">{{ formatKES(order.subtotal) }}</span>
                                </div>
                                <div v-if="Number(order.discount_amount) > 0" class="d-flex justify-content-between text-success">
                                    <span>Item discounts ({{ discountedLinesCount }})</span>
                                    <span class="rcp-num">− {{ formatKES(order.discount_amount) }}</span>
                                </div>
                                <div v-if="Number(order.tax_amount) > 0" class="d-flex justify-content-between text-muted font-size-12">
                                    <span>VAT (Incl.)</span>
                                    <span class="rcp-num">{{ formatKES(order.tax_amount) }}</span>
                                </div>
                                <div v-if="Number(order.delivery_fee) > 0" class="d-flex justify-content-between">
                                    <span>Delivery fee</span>
                                    <span class="rcp-num">{{ formatKES(order.delivery_fee) }}</span>
                                </div>
                                <div class="d-flex justify-content-between fw-semibold text-dark pt-1" style="font-size: 15px;">
                                    <span>Total</span>
                                    <span class="rcp-num">{{ formatKES(order.total_amount) }}</span>
                                </div>
                            </div>
                        </div>

                        <!-- Lower Two-Column Grid: Transaction Info + Payments & Verification -->
                        <div class="row g-3">
                            <!-- Transaction & Delivery Metadata -->
                            <div class="col-md-5">
                                <div class="bg-white rounded-3 rcp-section-border p-3 h-100">
                                    <div class="font-size-11 fw-bold text-uppercase text-muted mb-2" style="letter-spacing: 0.35px;">
                                        Where and Who
                                    </div>
                                    <!-- The receipt number is already in the header, so it isn't repeated here -->
                                    <div class="d-flex flex-column gap-2 font-size-12">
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
                                                    <!-- The M-PESA / bank code people check against; the internal PAY-… reference stays out of the way -->
                                                    <div v-if="p.external_reference" class="font-monospace text-dark font-size-12 mt-1">
                                                        {{ p.external_reference }}
                                                    </div>
                                                    <div v-if="p.payer_phone" class="text-muted font-size-11">
                                                        From {{ maskPhone(p.payer_phone) }}
                                                    </div>
                                                    <div v-if="Number(p.tendered_amount) > Number(p.amount)" class="text-muted font-size-11">
                                                        Given {{ formatKES(p.tendered_amount) }} · change {{ formatKES(p.change_amount) }}
                                                    </div>
                                                    <div v-if="p.verified_by_name && p.verification_source === 'manual_manager'" class="text-muted font-size-11 mt-1">
                                                        {{ p.verification_status === 'flagged' ? 'Flagged' : 'Confirmed' }} by {{ p.verified_by_name }}<template v-if="p.verified_at"> · {{ formatEventTime(p.verified_at) }}</template>
                                                    </div>
                                                    <div v-if="p.verification_status === 'flagged' && p.verification_note" class="text-danger font-size-11 mt-1">
                                                        Flagged: {{ p.verification_note }}
                                                    </div>
                                                </div>
                                                <div class="text-end flex-shrink-0 rcp-num">
                                                    <div class="fw-bold text-dark font-size-13">{{ formatKES(p.amount) }}</div>
                                                    <div v-if="Number(p.change_amount) > 0 && !(Number(p.tendered_amount) > Number(p.amount))" class="font-size-10 text-muted">
                                                        Chg: {{ formatKES(p.change_amount) }}
                                                    </div>
                                                </div>
                                            </div>

                                            <!-- Owner / Manager Verification Controls -->
                                            <div
                                                v-if="canVerifyPayments && needsConfirmationControls(p)"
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
                                                        Flag Payment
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
                                                <div v-else class="d-flex align-items-center justify-content-end gap-2">
                                                    <span class="font-size-11 text-muted me-auto">Is it on your M-PESA statement?</span>
                                                    <button
                                                        v-if="p.verification_status !== 'flagged'"
                                                        type="button"
                                                        class="btn btn-sm btn-white d-inline-flex align-items-center gap-1 text-danger"
                                                        :disabled="verifyingPaymentId === p.id"
                                                        @click="startFlag(p)"
                                                    >
                                                        <Icon icon="ri:flag-line" class="font-size-13" />
                                                        <span>Flag</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        class="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
                                                        :disabled="verifyingPaymentId === p.id"
                                                        @click="submitPaymentVerification(p, 'verify')"
                                                    >
                                                        <span v-if="verifyingPaymentId === p.id" class="spinner-border spinner-border-sm" role="status"></span>
                                                        <Icon v-else icon="ri:check-line" class="font-size-13" />
                                                        <span>Confirm</span>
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

                        <!-- Credit Notes Issued against this Receipt (8 Dec 2026) -->
                        <div
                            v-if="order.credit_notes && order.credit_notes.length"
                            class="bg-white rounded-3 rcp-section-border p-3"
                        >
                            <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                                <span class="font-size-11 fw-bold text-uppercase text-danger d-inline-flex align-items-center gap-1" style="letter-spacing: 0.35px;">
                                    <Icon icon="ri:refund-2-line" class="font-size-13" />
                                    <span>Credit Notes Issued ({{ order.credit_notes.length }})</span>
                                </span>
                                <span class="font-size-12 fw-bold text-danger rcp-num">
                                    Refunded: −{{ formatKES(order.refunded_amount) }}
                                </span>
                            </div>
                            <div class="d-flex flex-column gap-2">
                                <div
                                    v-for="cn in order.credit_notes"
                                    :key="cn.id"
                                    class="p-2 rounded-2 bg-light border d-flex flex-wrap justify-content-between align-items-center gap-2 font-size-12"
                                >
                                    <div class="min-w-0">
                                        <router-link
                                            :to="{ path: '/sell/credit-notes', query: { search: cn.credit_note_number } }"
                                            class="fw-bold font-monospace text-primary text-decoration-none"
                                            @click="$emit('close')"
                                        >
                                            {{ cn.credit_note_number }}
                                        </router-link>
                                        <span class="text-muted ms-2">
                                            By {{ cn.processed_by?.name || 'Manager' }} · {{ formatEventTime(cn.processed_at) }}
                                        </span>
                                        <div v-if="cn.reason_notes" class="text-muted font-size-11 mt-1">
                                            {{ cn.reason_notes }}
                                        </div>
                                    </div>
                                    <span class="fw-bold text-danger rcp-num">−{{ formatKES(cn.total_refunded) }}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: Customer Receipt — the paper (58mm / 80mm / A4) with a short note beside it -->
                    <div v-else-if="order && activeView === 'preview'" class="d-flex flex-wrap gap-4 align-items-start">
                    <div
                        class="bg-white shadow-sm rcp-paper flex-shrink-0"
                        :style="selectedFormat === 'a4' ? { width: '100%' } : null"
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
                                <!-- A logo that fails to load is left out rather than shown broken -->
                                <img
                                    v-if="businessLogo && !logoFailed"
                                    :src="businessLogo"
                                    alt=""
                                    @error="logoFailed = true"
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
                                <div class="text-uppercase fw-bold font-size-12" :class="hasReturns ? 'text-danger' : 'text-primary'" style="letter-spacing: 0.6px;">
                                    {{ isFullyRefunded ? "Official Receipt · Fully Refunded" : (hasReturns ? "Official Receipt · Adjusted" : "Official Receipt") }}
                                </div>
                                <div class="font-monospace fw-bold text-dark font-size-15 mt-1">
                                    {{ order.receipt_number || order.order_number }}
                                </div>
                                <div class="font-size-11 text-muted mt-1">{{ formattedDateTime }}</div>
                            </div>
                        </div>

                        <div
                            v-if="hasReturns"
                            class="text-center fw-bold text-uppercase font-size-11 py-1 px-2 rounded-1 mb-3"
                            style="background: #fef2f2; color: #b91c1c; border: 1px dashed #fca5a5; letter-spacing: 0.5px;"
                        >
                            {{ isFullyRefunded ? "*** FULLY REFUNDED RECEIPT ***" : "*** ADJUSTED RECEIPT (AFTER RETURN) ***" }}
                        </div>

                        <!-- Transaction Metadata -->
                        <div class="pb-3 mb-3 rcp-dashed-bottom font-size-12">
                            <div class="row g-1">
                                <div class="col-6 text-muted">Receipt</div>
                                <div class="col-6 text-end font-monospace fw-semibold text-dark">
                                    {{ order.order_number }}
                                </div>

                                <!-- Plain text on paper: a short date that fits 58 mm, the order type without a coloured badge -->
                                <div class="col-6 text-muted">Date</div>
                                <div class="col-6 text-end text-dark text-nowrap">{{ paperDateTime }}</div>

                                <div class="col-6 text-muted">Order</div>
                                <div class="col-6 text-end text-dark">{{ orderTypeBadge.label }}</div>

                                <!-- The customer sees who served them, not internal numbers like the shift (27 Nov 2026) -->
                                <div class="col-6 text-muted">Served by</div>
                                <div class="col-6 text-end text-dark">{{ firstName(order.cashier?.name) || 'Staff' }}</div>

                                <template v-if="order.table?.name">
                                    <div class="col-6 text-muted">Table</div>
                                    <div class="col-6 text-end text-dark">{{ order.table.name }}</div>
                                </template>

                                <template v-if="order.customer">
                                    <div class="col-6 text-muted">Customer</div>
                                    <div class="col-6 text-end fw-semibold text-dark">{{ order.customer.name }}</div>
                                    <template v-if="order.customer.phone">
                                        <div class="col-6 text-muted">Phone</div>
                                        <div class="col-6 text-end text-dark">{{ maskPhone(order.customer.phone) }}</div>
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
                            <!-- Thermal paper: the name on its own line, then qty × price and the line total,
                                 so long names never squeeze the numbers. A4 keeps the table. -->
                            <div v-if="selectedFormat !== 'a4'" class="d-flex flex-column gap-2 font-size-12">
                                <div v-for="(item, idx) in (order.items || [])" :key="item.id || idx">
                                    <div class="fw-semibold text-dark">{{ item.product_name }}</div>
                                    <div class="d-flex justify-content-between rcp-num">
                                        <span class="text-muted">{{ formatQty(item.quantity) }} × {{ formatKES(item.unit_price) }}</span>
                                        <span class="text-dark">{{ formatKES(item.subtotal) }}</span>
                                    </div>
                                    <div v-if="Number(item.returned_quantity) > 0" class="text-danger ps-2" style="font-size: 11px;">
                                        Returned: {{ formatQty(item.returned_quantity) }} · Kept: {{ formatQty(Math.max(0, Number(item.quantity || 0) - Number(item.returned_quantity || 0))) }}
                                    </div>
                                    <div v-if="Number(item.discount_amount) > 0" class="d-flex justify-content-between rcp-num text-success ps-2">
                                        <span>{{ discountInfo(item).reason || 'Discount' }}<template v-if="discountPercent(item)"> {{ discountPercent(item) }}%</template></span>
                                        <span>-{{ formatKES(item.discount_amount) }}</span>
                                    </div>
                                </div>
                                <div v-if="!(order.items && order.items.length)" class="text-center text-muted fst-italic">No line items recorded</div>
                            </div>
                            <table v-else class="table table-sm table-borderless mb-0 font-size-12 rcp-items-table">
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
                                            <div v-if="Number(item.returned_quantity) > 0" class="text-danger" style="font-size: 10px;">
                                                Returned {{ formatQty(item.returned_quantity) }} · Kept {{ formatQty(Math.max(0, Number(item.quantity || 0) - Number(item.returned_quantity || 0))) }}
                                            </div>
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
                                <span class="text-muted">VAT (Incl.)</span>
                                <span class="rcp-num text-dark">{{ formatKES(order.tax_amount) }}</span>
                            </div>
                            <div v-if="Number(order.delivery_fee) > 0" class="d-flex justify-content-between">
                                <span class="text-muted">Delivery Fee</span>
                                <span class="rcp-num text-dark">{{ formatKES(order.delivery_fee) }}</span>
                            </div>

                            <div class="d-flex justify-content-between fw-bold text-dark font-size-14 pt-2 mt-1 rcp-dashed-top">
                                <span>{{ hasReturns ? "Original Total" : "Total Payable" }}</span>
                                <span class="rcp-num">{{ formatKES(order.total_amount) }}</span>
                            </div>

                            <!-- Less Returns / Credit Notes (8 Dec 2026) -->
                            <div v-if="hasReturns" class="mt-2 pt-2 rcp-dashed-top">
                                <div class="text-uppercase fw-bold text-danger mb-1" style="font-size: 10px; letter-spacing: 0.4px;">
                                    Less Returns / Credit Notes
                                </div>
                                <div
                                    v-for="cn in (order.credit_notes || [])"
                                    :key="cn.id"
                                    class="d-flex justify-content-between text-danger font-size-11 py-1"
                                >
                                    <span class="font-monospace">{{ cn.credit_note_number }}</span>
                                    <span class="rcp-num">-{{ formatKES(cn.total_refunded) }}</span>
                                </div>
                                <div v-if="!(order.credit_notes && order.credit_notes.length)" class="d-flex justify-content-between text-danger font-size-11">
                                    <span>Refunded</span>
                                    <span class="rcp-num">-{{ formatKES(refundedAmount) }}</span>
                                </div>
                                <div class="d-flex justify-content-between fw-bold text-dark font-size-14 pt-2 mt-1 rcp-dashed-top">
                                    <span>{{ isFullyRefunded ? "Net Kept (Refunded)" : "Net Adjusted Total" }}</span>
                                    <span class="rcp-num">{{ formatKES(netKeptTotal) }}</span>
                                </div>
                            </div>

                            <!-- How it was paid, as the customer should see it: method, M-PESA code, cash given and
                                 change. No internal references or confirmation status on the paper (27 Nov 2026). -->
                            <div v-if="order.payments && order.payments.length > 0" class="mt-2 pt-2 rcp-dashed-top">
                                <div class="text-uppercase fw-bold text-muted mb-1" style="font-size: 10px; letter-spacing: 0.4px;">
                                    {{ order.payments.length > 1 ? 'Paid With' : 'Payment' }}
                                </div>
                                <div v-for="p in order.payments" :key="p.id" class="py-1">
                                    <div class="d-flex justify-content-between align-items-start gap-2">
                                        <span class="text-dark">
                                            <span class="fw-semibold text-uppercase">{{ formatMethod(p.method) }}</span>
                                            <span v-if="p.external_reference" class="font-monospace text-muted font-size-11"> {{ p.external_reference }}</span>
                                        </span>
                                        <span class="rcp-num fw-semibold text-dark text-nowrap">{{ formatKES(p.amount) }}</span>
                                    </div>
                                    <template v-if="Number(p.tendered_amount) > Number(p.amount)">
                                        <div class="d-flex justify-content-between text-muted font-size-11">
                                            <span>Cash given</span>
                                            <span class="rcp-num">{{ formatKES(p.tendered_amount) }}</span>
                                        </div>
                                        <div class="d-flex justify-content-between text-muted font-size-11">
                                            <span>Change</span>
                                            <span class="rcp-num">{{ formatKES(p.change_amount) }}</span>
                                        </div>
                                    </template>
                                </div>
                            </div>

                            <div v-if="Number(order.outstanding_balance) > 0" class="d-flex justify-content-between text-danger fw-bold pt-2 mt-1 rcp-dashed-top">
                                <span>Balance Due</span>
                                <span class="rcp-num">{{ formatKES(order.outstanding_balance) }}</span>
                            </div>
                            <!-- The customer's points from this sale, and their balance right after it -->
                            <div v-if="order.customer && Number(order.points_earned) > 0" class="text-center text-dark font-size-12 pt-2 mt-1 rcp-dashed-top">
                                <div class="fw-semibold">Points earned: +{{ order.points_earned }}</div>
                                <div class="text-muted font-size-11">Balance: {{ order.points_balance_after ?? order.customer.loyalty_points }} points</div>
                            </div>
                        </div>

                        <!-- Footer -->
                        <div class="text-center font-size-11 text-muted">
                            <div class="fw-semibold text-dark">{{ footerMessage }}</div>
                            <div class="mt-1 opacity-75">Powered by PaySol POS</div>
                        </div>
                    </div>

                    <!-- Beside the paper: what the customer gets, and what is kept off it on purpose -->
                    <div class="flex-grow-1 d-flex flex-column gap-3" style="min-width: 240px; flex-basis: 260px;">
                        <div class="rounded-3 p-3 font-size-12" style="background-color: #f5f8ff; color: #3a4a6b; line-height: 1.6;">
                            <div class="fw-semibold mb-1">What the customer gets</div>
                            The business's name, address, phone and KRA PIN come from Business Details.
                            Discounts sit under their item; cash given and change are shown.
                        </div>
                        <div class="rounded-3 p-3 rcp-section-border font-size-12" style="line-height: 1.7;">
                            <div class="font-size-11 fw-bold text-uppercase text-muted mb-1" style="letter-spacing: 0.35px;">Kept off the paper</div>
                            Shift number · internal payment reference · confirmation status · who approved a discount · full phone number
                        </div>
                        <div v-if="!businessTaxPin" class="rounded-3 p-3 font-size-12" style="background-color: #fff6da; color: #7a5c03;">
                            No KRA PIN on the receipt yet. Add it in Business Details.
                        </div>
                    </div>
                    </div>

                    <!-- TAB 3: History — every step of this receipt, newest first (27 Nov 2026).
                         Built by the backend from the tab, the sale, payments, confirmations and reprints. -->
                    <div v-else-if="order && activeView === 'history'" class="bg-white rounded-3 rcp-section-border p-3">
                        <div v-if="historyEvents.length" class="d-flex flex-column">
                            <div v-for="(ev, idx) in historyEvents" :key="idx" class="d-flex gap-3">
                                <div class="d-flex flex-column align-items-center flex-shrink-0" style="width: 30px;">
                                    <span class="rcp-hist-dot" :style="{ backgroundColor: ev.meta.tint, color: ev.meta.color }">
                                        <Icon :icon="ev.meta.icon" class="font-size-14" />
                                    </span>
                                    <span v-if="idx < historyEvents.length - 1" class="rcp-hist-line"></span>
                                </div>
                                <div class="flex-grow-1 min-w-0 pb-3">
                                    <div class="d-flex justify-content-between gap-2">
                                        <span class="fw-semibold text-dark font-size-13">{{ ev.what }}</span>
                                        <span class="font-size-11 text-muted text-nowrap">{{ formatEventTime(ev.at) }}</span>
                                    </div>
                                    <div v-if="ev.who" class="font-size-12 text-muted">{{ ev.who }}</div>
                                    <div v-if="ev.note" class="mt-1 bg-light rounded-2 px-2 py-1 font-size-12 text-dark">
                                        <span :class="ev.kind === 'payment' ? 'font-monospace' : ''">{{ ev.note }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div v-else class="text-center text-muted font-size-12 py-4">
                            <Icon icon="ri:history-line" class="fs-3 d-block mx-auto mb-2 opacity-50" />
                            No history recorded for this receipt yet.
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
                            v-if="canVerifyPayments && canOrderBeReturned(order)"
                            type="button"
                            class="btn btn-soft-danger border border-danger-subtle d-inline-flex align-items-center gap-1 fw-semibold"
                            :disabled="isPrinting || loading"
                            @click="showReturnModal = true"
                        >
                            <Icon icon="ri:refund-2-line" class="fs-5" />
                            <span>Return / Credit Note</span>
                        </button>
                        <span
                            v-else-if="canVerifyPayments && order.return_policy && !order.return_policy.within_window && !order.return_policy.can_return && Number(order.total_amount || 0) > Number(order.refunded_amount || 0)"
                            class="badge bg-light text-muted border font-size-11 px-2 py-1"
                            :title="order.return_policy.blocked_reason || ''"
                        >
                            Past {{ order.return_policy.window_days }}d return limit
                        </span>
                        <!-- One paper choice for both buttons, whichever tab is open (saved on this terminal) -->
                        <label for="rcp-paper-size" class="font-size-12 text-muted mb-0">Paper</label>
                        <select
                            id="rcp-paper-size"
                            class="form-select form-select-sm w-auto"
                            :value="selectedFormat"
                            :disabled="isPrinting"
                            @change="selectFormat($event.target.value)"
                        >
                            <option v-for="prof in formatOptions" :key="prof.key" :value="prof.key">{{ prof.label }}</option>
                        </select>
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
        <CreateReturnNoteModal
            :open="showReturnModal"
            :order="order"
            @close="showReturnModal = false"
            @created="onCreditNoteCreated"
            @open-receipt="onOpenUpdatedReceiptFromReturn"
        />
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
import { computed, reactive, ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import SkeletonLoader from "@/components/Loaders/SkeletonLoader.vue";
import salesApi from "@/api/sales";
import businessApi from "@/api/business";
import { useAuthStore } from "@/stores/auth";
import { formatKES } from "@/utils/currency";
import { getOrderTypeBadge } from "@/utils/orderTypes";
import { verificationMeta, cashCheckMeta } from "@/utils/paymentStatus";
import PaymentStatusBadges from "@/components/Payments/PaymentStatus.Badges.vue";
import CreateReturnNoteModal from "./CreateReturnNoteModal.vue";
import { canOrderBeReturned } from "@/pages/Sell/helpers/creditNoteMeta";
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

const emit = defineEmits(["close", "retry", "printed", "order-updated", "verify-error", "returned"]);

const authStore = useAuthStore();
const activeView = ref("details"); // 'details' | 'preview'
const showReturnModal = ref(false);

function onCreditNoteCreated(cn) {
    emit("returned", cn);
}

function onOpenUpdatedReceiptFromReturn({ order: freshOrder, mode }) {
    showReturnModal.value = false;
    activeView.value = "preview";
    const targetOrder = freshOrder || props.order;
    if (mode === "print" && targetOrder?.id) {
        setTimeout(() => {
            if (props.open && targetOrder?.id) {
                handlePrint(selectedFormat.value);
            }
        }, 120);
    }
}

const hasReturns = computed(() =>
    Number(props.order?.refunded_amount || 0) > 0 || (Array.isArray(props.order?.credit_notes) && props.order.credit_notes.length > 0)
);
const refundedAmount = computed(() => Number(props.order?.refunded_amount || 0));
const netKeptTotal = computed(() => Math.max(0, Number(props.order?.total_amount || 0) - refundedAmount.value));
const isFullyRefunded = computed(() =>
    String(props.order?.order_status || "").toLowerCase() === "refunded" || (hasReturns.value && netKeptTotal.value <= 0.009)
);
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

// One payment's confirmation (verification_status, 27 Nov 2026). Cash shows how it is
// checked (at shift close); a confirmed payment says who confirmed it.
function paymentVerifyBadge(p) {
    const meta = verificationMeta(p?.verification_status);
    if (!meta) {
        return String(p?.method || "").toLowerCase() === "cash" ? cashCheckMeta(props.order?.cash_reconciliation || { status: "counted_at_close" }) : null;
    }
    if (p.verification_status === "verified") {
        const isAuto = ["daraja_stk", "daraja_c2b", "daraja_auto", "statement_match"].includes(String(p?.verification_source || ""));
        return { ...meta, label: isAuto ? "Confirmed by Safaricom" : "Confirmed by a manager" };
    }
    return meta;
}

// Owners and managers can confirm or flag a payment that needs confirming
function needsConfirmationControls(p) {
    return ["unverified", "flagged"].includes(String(p?.verification_status || ""));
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

// The business's own details for the paper come from GET /tenant/business (Business Details).
// authStore has no `business`, so the receipt used to print "PaySol Business" (27 Nov 2026).
const businessInfo = ref(null);
async function loadBusinessInfo() {
    if (businessInfo.value) return;
    try {
        const res = await businessApi.get();
        businessInfo.value = res.data?.data || null;
    } catch {
        // The receipt still prints with the business name from the session
    }
}
const business = computed(() => businessInfo.value || authStore.tenant || {});
const businessName = computed(() => business.value.name || authStore.tenant?.name || "Your business");
const businessLogo = computed(() => business.value.branding?.logo_url || business.value.logo_url || authStore.tenant?.logo_url || null);
const businessAddress = computed(() => business.value.address_line || "");
const businessContact = computed(() =>
    [business.value.phone ? `Tel ${business.value.phone}` : "", business.value.email].filter(Boolean).join(" · ")
);
// The KRA PIN prints unless the business switched it off in its receipt settings
const businessTaxPin = computed(() =>
    business.value.receipt?.show_kra_pin === false ? "" : business.value.kra_pin || ""
);
const footerMessage = computed(
    () => business.value.receipt?.footer || "Thank you for your business!"
);

// What the customer handed over in cash (a dispute is settled with this, not the paid amount)
const cashTendered = computed(() =>
    (props.order?.payments || [])
        .filter((p) => String(p.method || "").toLowerCase() === "cash")
        .reduce((s, p) => s + Number(p.tendered_amount || 0), 0)
);

const discountedLinesCount = computed(
    () => (props.order?.items || []).filter((i) => Number(i.discount_amount) > 0).length
);

// History rows, newest first, each with its icon and colour by kind
const HISTORY_KINDS = {
    tab: { icon: "ri:file-list-2-line", color: "#495057", tint: "#f1f2f4" },
    discount: { icon: "ri:price-tag-3-line", color: "#198754", tint: "#e8f5ee" },
    discount_request: { icon: "ri:price-tag-3-line", color: "#b7791f", tint: "#fff6da" },
    discount_approve: { icon: "ri:shield-check-line", color: "#198754", tint: "#e8f5ee" },
    sale: { icon: "ri:shopping-bag-3-line", color: "#2164f3", tint: "#e9f0fe" },
    payment: { icon: "ri:bank-card-line", color: "#2164f3", tint: "#e9f0fe" },
    confirm: { icon: "ri:check-line", color: "#198754", tint: "#e8f5ee" },
    flag: { icon: "ri:flag-line", color: "#dc3545", tint: "#fcebec" },
    print: { icon: "ri:printer-line", color: "#495057", tint: "#f1f2f4" },
    credit_note: { icon: "ri:refund-2-line", color: "#dc3545", tint: "#fcebec" },
    loyalty: { icon: "ri:star-smile-line", color: "#b7791f", tint: "#fff6da" },
};
const historyEvents = computed(() =>
    (props.order?.history || [])
        .slice()
        .reverse()
        .map((ev) => ({ ...ev, meta: HISTORY_KINDS[ev.kind] || HISTORY_KINDS.tab }))
);

function formatEventTime(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
}

// 0704549858 → 0704 ••• 858: enough for the customer to recognise, not enough to copy
function maskPhone(phone) {
    const digits = String(phone || "").replace(/\s+/g, "");
    if (digits.length < 7) return digits;
    return `${digits.slice(0, 4)} ••• ${digits.slice(-3)}`;
}

function firstName(name) {
    return String(name || "").trim().split(/\s+/)[0] || "";
}

const logoFailed = ref(false);

// Item photos that failed to load fall back to the tinted icon, one by one
const failedPhotos = reactive({});
watch(() => [props.order?.id, props.open], () => {
    Object.keys(failedPhotos).forEach((k) => delete failedPhotos[k]);
    logoFailed.value = false;
});
function showPhoto(item, idx) {
    return !!item?.image_url && !failedPhotos[item.id || idx];
}

// 1,280.00 (no currency) for the struck-out price and the discount tag, as in the design
function plainMoney(n) {
    return Number(n || 0).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// 27/11/2026 17:16: fits a 58 mm line without wrapping
const paperDateTime = computed(() => {
    const d = new Date(props.order?.created_at || "");
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).replace(",", "");
});

// An item without a photo gets a tinted icon guessed from its name, so a bottle looks like a
// bottle and food like food (the order doesn't carry the product's category).
// Whole words only, checked soft drinks first: "Coca-Cola Original" contains "gin" (27 Nov 2026).
const ITEM_TINTS = [
    { test: /\b(cola|coke|soda|fanta|sprite|water|juice|energy|tonic|soft drink)\b/i, icon: "ri:cup-line", bg: "#e6f6f9", fg: "#0b8fa8" },
    { test: /\b(beer|lager|tusker|guinness|white ?cap|pilsner|stout|cider)\b/i, icon: "ri:goblet-line", bg: "#fff8e1", fg: "#cc9a06" },
    { test: /\b(whisk(e)?y|gin|vodka|rum|brandy|wine|tequila|liqueur|spirits?)\b/i, icon: "ri:goblet-2-line", bg: "#f2eefc", fg: "#7b5cd6" },
    { test: /\b(choma|chicken|beef|goat|fish|chips|fries|burger|pizza|rice|ugali|food|meal|plate)\b/i, icon: "ri:restaurant-2-line", bg: "#fdf0e9", fg: "#d9652b" },
];
function itemTint(item) {
    const name = String(item?.product_name || "");
    return ITEM_TINTS.find((t) => t.test.test(name)) || { icon: "ri:shopping-bag-3-line", bg: "#f1f2f4", fg: "#74788d" };
}

// The discount note is written by the Counter as "Discount: <reason> | Approved by: <name>"
// (or with "—"); pull the reason and approver out so they read as a tag, not a quoted string.
function discountInfo(item) {
    const note = String(item?.notes || "").trim();
    if (!note) return { reason: "", approver: "", otherNote: "" };
    const m = note.match(/discount:?\s*(.*?)\s*(?:\||—|-)\s*approved by:?\s*(.+)$/i);
    if (m) return { reason: m[1].trim(), approver: m[2].trim(), otherNote: "" };
    const r = note.match(/^discount:?\s*(.+)$/i);
    if (r && Number(item?.discount_amount) > 0) return { reason: r[1].trim(), approver: "", otherNote: "" };
    return { reason: "", approver: "", otherNote: note };
}

// 10 % reads better than "KES 128" alone when the discount is a round percentage
function discountPercent(item) {
    const base = Number(item?.subtotal || 0);
    const d = Number(item?.discount_amount || 0);
    if (base <= 0 || d <= 0) return 0;
    const pct = (d / base) * 100;
    return Math.abs(pct - Math.round(pct)) < 0.05 ? Math.round(pct) : 0;
}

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
        if (isOpen) {
            loadBusinessInfo();
        }
        if (isOpen && !printerSourceLabel.value) {
            await initPrinterFormat();
        }
        if (isOpen && orderId && !isLoading && props.autoPrintMode && props.autoPrintMode !== "preview") {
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
    const hasReturnsHtml = Number(order.refunded_amount || 0) > 0 || (Array.isArray(order.credit_notes) && order.credit_notes.length > 0);
    const refundedHtmlTotal = Number(order.refunded_amount || 0);
    const netKeptHtmlTotal = Math.max(0, Number(order.total_amount || 0) - refundedHtmlTotal);
    const isFullyRefundedHtml = String(order.order_status || "").toLowerCase() === "refunded" || (hasReturnsHtml && netKeptHtmlTotal <= 0.009);

    // Thermal: name on its own line, then qty × price and the line total, discount under it
    const thermalItems = (order.items || [])
        .map(
            (item) => `
            <div class="item">
                <div class="bold">${escapeHtml(item.product_name)}</div>
                <div class="row"><span>${escapeHtml(formatQty(item.quantity))} x ${escapeHtml(formatKES(item.unit_price))}</span><span class="num">${escapeHtml(formatKES(item.subtotal))}</span></div>
                ${Number(item.returned_quantity) > 0 ? `<div class="sub" style="padding-left:6px;">Returned: ${escapeHtml(formatQty(item.returned_quantity))} | Kept: ${escapeHtml(formatQty(Math.max(0, Number(item.quantity || 0) - Number(item.returned_quantity || 0))))}</div>` : ""}
                ${Number(item.discount_amount) > 0 ? `<div class="row sub" style="padding-left:6px;"><span>${escapeHtml(discountInfo(item).reason || "Discount")}${discountPercent(item) ? ` ${discountPercent(item)}%` : ""}</span><span class="num">-${escapeHtml(formatKES(item.discount_amount))}</span></div>` : ""}
            </div>`
        )
        .join("");

    const itemsRows = (order.items || [])
        .map(
            (item) => `
            <tr>
                <td class="item-name">
                    ${escapeHtml(item.product_name)}
                    ${Number(item.returned_quantity) > 0 ? `<div class="sub">Returned ${escapeHtml(formatQty(item.returned_quantity))} · Kept ${escapeHtml(formatQty(Math.max(0, Number(item.quantity || 0) - Number(item.returned_quantity || 0))))}</div>` : ""}
                    ${Number(item.discount_amount) > 0 ? `<div class="sub">Disc: -${escapeHtml(formatKES(item.discount_amount))}</div>` : ""}
                </td>
                <td class="num center">${escapeHtml(formatQty(item.quantity))}</td>
                <td class="num right">${escapeHtml(formatKES(item.unit_price))}</td>
                <td class="num right bold">${escapeHtml(formatKES(item.total))}</td>
            </tr>`
        )
        .join("");

    // Only what the customer should see: the method, the M-PESA code and cash given / change.
    // The internal payment reference (PAY-…) stays off the paper (27 Nov 2026).
    const paymentRows = (order.payments || [])
        .map(
            (p) => `
            <div class="row">
                <span>${escapeHtml(formatMethod(p.method))}${p.external_reference ? ` ${escapeHtml(p.external_reference)}` : ""}</span>
                <span class="num bold">${escapeHtml(formatKES(p.amount))}</span>
            </div>
            ${Number(p.tendered_amount) > Number(p.amount) ? `<div class="row sub"><span>Cash given</span><span class="num">${escapeHtml(formatKES(p.tendered_amount))}</span></div><div class="row sub"><span>Change</span><span class="num">${escapeHtml(formatKES(p.change_amount))}</span></div>` : ""}`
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
.item { margin: 4px 0; }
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
        ${hasReturnsHtml ? `<div class="bold" style="margin-top:4px;font-size:10px;">${isFullyRefundedHtml ? "*** FULLY REFUNDED RECEIPT ***" : "*** ADJUSTED RECEIPT (AFTER RETURN) ***"}</div>` : ""}
    </div>

    <div class="section">
        <div class="row"><span>Receipt #</span><span class="bold">${escapeHtml(order.order_number)}</span></div>
        <div class="row"><span>Date</span><span>${escapeHtml(paperDateTime.value)}</span></div>
        <div class="row"><span>Order Type</span><span>${escapeHtml(orderTypeLabel.value)}</span></div>
        <div class="row"><span>Served by</span><span>${escapeHtml(firstName(order.cashier?.name) || "Staff")}</span></div>
        ${order.table?.name ? `<div class="row"><span>Table</span><span>${escapeHtml(order.table.name)}</span></div>` : ""}
        ${order.customer ? `<div class="row"><span>Customer</span><span class="bold">${escapeHtml(order.customer.name)}</span></div>` : ""}
        ${order.tax_pin ? `<div class="row"><span>Customer PIN</span><span>${escapeHtml(order.tax_pin)}</span></div>` : ""}
    </div>
    ${deliveryHtml}
    <div class="section">
        ${isThermal ? thermalItems : `<table>
            <thead>
                <tr>
                    <th>Item</th>
                    <th class="center">Qty</th>
                    <th class="right">Price</th>
                    <th class="right">Total</th>
                </tr>
            </thead>
            <tbody>${itemsRows}</tbody>
        </table>`}
    </div>
    <div class="section">
        <div class="row"><span>Subtotal</span><span class="num">${escapeHtml(formatKES(order.subtotal))}</span></div>
        ${Number(order.discount_amount) > 0 ? `<div class="row"><span>Discounts</span><span class="num">-${escapeHtml(formatKES(order.discount_amount))}</span></div>` : ""}
        ${Number(order.tax_amount) > 0 ? `<div class="row"><span>VAT (Incl.)</span><span class="num">${escapeHtml(formatKES(order.tax_amount))}</span></div>` : ""}
        ${Number(order.delivery_fee) > 0 ? `<div class="row"><span>Delivery Fee</span><span class="num">${escapeHtml(formatKES(order.delivery_fee))}</span></div>` : ""}
        <div class="row total-row"><span>${hasReturnsHtml ? "ORIGINAL TOTAL" : "TOTAL PAYABLE"}</span><span class="num">${escapeHtml(formatKES(order.total_amount))}</span></div>
    </div>
    ${hasReturnsHtml ? `<div class="section">
        <div class="label">LESS RETURNS / CREDIT NOTES</div>
        ${(order.credit_notes || []).length > 0
            ? order.credit_notes.map((cn) => `<div class="row sub"><span>${escapeHtml(cn.credit_note_number)}</span><span class="num">-${escapeHtml(formatKES(cn.total_refunded))}</span></div>`).join("")
            : `<div class="row sub"><span>Refunded</span><span class="num">-${escapeHtml(formatKES(refundedHtmlTotal))}</span></div>`}
        <div class="row total-row"><span>${isFullyRefundedHtml ? "NET KEPT (REFUNDED)" : "NET ADJUSTED TOTAL"}</span><span class="num">${escapeHtml(formatKES(netKeptHtmlTotal))}</span></div>
    </div>` : ""}
    <div class="section">
        <div class="label">${(order.payments || []).length > 1 ? "SPLIT PAYMENTS" : "PAYMENT"}</div>
        ${paymentRows}
        <div class="row bold" style="margin-top:4px;"><span>Amount Paid</span><span class="num">${escapeHtml(formatKES(order.paid_amount))}</span></div>
        ${Number(order.outstanding_balance) > 0 ? `<div class="row bold"><span>Balance Due</span><span class="num">${escapeHtml(formatKES(order.outstanding_balance))}</span></div>` : ""}
    </div>
    ${order.customer && Number(order.points_earned) > 0 ? `<div class="section center"><div class="bold">Points earned: +${escapeHtml(order.points_earned)}</div><div class="sub">Balance: ${escapeHtml(order.points_balance_after ?? order.customer.loyalty_points)} points</div></div>` : ""}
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

/* Items section, as in the chosen design (27 Nov 2026) */
.rcp-k {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.3px;
    text-transform: uppercase;
    color: #74788d;
}

.rcp-line {
    border-bottom: 1px solid #eff2f7;
}

.rcp-line.is-last {
    border-bottom: none;
}

.rcp-thumb {
    width: 34px;
    height: 34px;
    border-radius: 6px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background-color: #fff;
    border: 1px solid #eff2f7;
}

.rcp-thumb img {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.rcp-disc-tag {
    background-color: #e8f5ee;
    color: #198754;
    border-radius: 20px;
    padding: 0 8px;
    font-size: 11px;
    font-weight: 500;
}

/* Loyalty strip (27 Nov 2026): points earned on this sale, as plain as the money */
.rcp-loyalty {
    background-color: #fffaeb;
    border: 1px solid #fbe3a6;
}

.rcp-loyalty-icon {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background-color: #fff;
    color: #b7791f;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

/* History timeline (27 Nov 2026): a round icon per step joined by a thin line */
.rcp-hist-dot {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.rcp-hist-line {
    flex: 1;
    width: 2px;
    min-height: 12px;
    background-color: #edf0f5;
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
