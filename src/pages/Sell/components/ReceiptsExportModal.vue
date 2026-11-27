<template>
    <div
        v-if="open"
        class="modal fade show d-block"
        tabindex="-1"
        style="background-color: rgba(15, 23, 42, 0.55); z-index: 1060;"
        @click.self="handleClose"
    >
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" style="max-width: 640px;">
            <div class="modal-content border-0 rounded-3 overflow-hidden shadow">
                <!-- Header -->
                <div class="modal-header bg-white exp-divider py-3 px-4">
                    <div class="d-flex align-items-center gap-3 min-w-0">
                        <div
                            class="d-flex align-items-center justify-content-center rounded-2 bg-primary-subtle text-primary border border-primary-subtle flex-shrink-0"
                            style="width: 38px; height: 38px;"
                        >
                            <Icon icon="ri:file-download-line" class="fs-5" />
                        </div>
                        <div class="min-w-0">
                            <h5 class="modal-title font-size-16 fw-bold mb-0 text-dark">Export &amp; Email Receipts Report</h5>
                            <div class="font-size-12 text-muted mt-1">
                                Choose format, date range, title, and columns — or email directly to your team.
                            </div>
                        </div>
                    </div>
                    <button type="button" class="btn-close shadow-none" :disabled="isBusy" @click="handleClose"></button>
                </div>

                <!-- Body -->
                <div class="modal-body p-4 d-flex flex-column gap-3">
                    <!-- Error Alert -->
                    <div v-if="errorMessage" class="alert alert-danger py-2 px-3 mb-0 font-size-12 d-flex align-items-center gap-2">
                        <Icon icon="ri:error-warning-line" class="fs-5 flex-shrink-0" />
                        <span>{{ errorMessage }}</span>
                    </div>

                    <!-- 1. File Format -->
                    <div>
                        <label class="form-label font-size-12 fw-bold text-uppercase text-muted mb-2" style="letter-spacing: 0.35px;">
                            File Format
                        </label>
                        <div class="row g-2">
                            <div v-for="fmt in formatChoices" :key="fmt.key" class="col-4">
                                <button
                                    type="button"
                                    class="w-100 p-3 rounded-2 text-start exp-format-card"
                                    :class="{ 'is-active': selectedFormat === fmt.key }"
                                    :disabled="isBusy"
                                    @click="selectedFormat = fmt.key"
                                >
                                    <div class="d-flex align-items-center gap-2">
                                        <Icon :icon="fmt.icon" class="fs-4" :style="{ color: fmt.color }" />
                                        <span class="fw-bold text-dark font-size-13">{{ fmt.label }}</span>
                                    </div>
                                    <div class="font-size-11 text-muted mt-1">{{ fmt.desc }}</div>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- 2. Document Title, Subtitle & Date Range -->
                    <div class="p-3 exp-section-box d-flex flex-column gap-3">
                        <div>
                            <div class="d-flex align-items-center justify-content-between mb-1">
                                <label class="form-label font-size-12 fw-semibold text-dark mb-0">Document Title</label>
                                <button
                                    type="button"
                                    class="btn btn-link btn-sm p-0 font-size-11 text-decoration-none"
                                    :disabled="isBusy"
                                    @click="resetPredictedTitleAndSubtitle"
                                >
                                    Reset to suggested
                                </button>
                            </div>
                            <input
                                v-model="documentTitle"
                                type="text"
                                class="form-control font-size-13 fw-semibold"
                                maxlength="180"
                                :disabled="isBusy"
                                placeholder="e.g. POS RECEIPTS REPORT"
                            />
                        </div>

                        <div>
                            <label class="form-label font-size-12 fw-semibold text-dark mb-1">Document Subtitle</label>
                            <input
                                v-model="documentSubtitle"
                                type="text"
                                class="form-control form-control-sm font-size-12"
                                maxlength="255"
                                :disabled="isBusy"
                                placeholder="e.g. For The Period ... · Customer: ... · Cashier: ..."
                            />
                            <div class="font-size-11 text-muted mt-1">
                                Title and subtitle update automatically whenever you change filters or dates, and can be edited anytime.
                            </div>
                        </div>

                        <div>
                            <label class="form-label font-size-12 fw-semibold text-dark mb-1">Report Date Range</label>
                            <div class="d-flex align-items-center flex-wrap gap-2">
                                <DateRangePicker v-model:dateFrom="reportDateFrom" v-model:dateTo="reportDateTo" />
                            </div>
                        </div>
                    </div>

                    <!-- 2b. Dedicated Noticeable Collapsible "More Filters" Card -->
                    <div class="exp-more-filters-card" :class="{ 'is-open': showMoreFilters }">
                        <button
                            type="button"
                            class="exp-more-filters-trigger w-100 text-start"
                            @click="showMoreFilters = !showMoreFilters"
                        >
                            <div class="d-flex align-items-center gap-3 min-w-0">
                                <span class="exp-more-filters-icon flex-shrink-0">
                                    <Icon icon="ri:equalizer-line" class="fs-5" />
                                </span>
                                <div class="min-w-0">
                                    <div class="d-flex align-items-center gap-2 flex-wrap">
                                        <span class="font-size-13 fw-bold text-dark">More Filters</span>
                                        <span
                                            v-if="modalActiveFiltersCount > 0"
                                            class="badge bg-primary text-white rounded-pill font-size-10 fw-semibold px-2"
                                        >
                                            {{ modalActiveFiltersCount }} active
                                        </span>
                                    </div>
                                    <div class="font-size-11 text-muted text-truncate">
                                        Filter by Customers, Cashiers, Order Type, Payment Method or Status
                                    </div>
                                </div>
                            </div>
                            <div class="d-flex align-items-center gap-2 flex-shrink-0 ms-2">
                                <span
                                    class="badge rounded-pill font-size-11 fw-semibold px-2 py-1 d-inline-flex align-items-center gap-1"
                                    :class="showMoreFilters ? 'bg-primary text-white' : 'bg-primary-subtle text-primary'"
                                >
                                    <span>{{ showMoreFilters ? 'Hide' : 'Configure' }}</span>
                                    <Icon
                                        :icon="showMoreFilters ? 'ri:arrow-up-s-line' : 'ri:arrow-down-s-line'"
                                        class="font-size-14"
                                    />
                                </span>
                            </div>
                        </button>

                        <div v-if="showMoreFilters" class="p-3 bg-white border-top d-flex flex-column gap-3">
                            <div class="d-flex align-items-center justify-content-between">
                                <span class="font-size-11 text-muted">
                                    Auto-picked from your table — adjust freely for this report.
                                </span>
                                <button
                                    type="button"
                                    class="btn btn-link btn-sm p-0 font-size-11 text-decoration-none fw-semibold"
                                    :disabled="isBusy"
                                    @click="resetToTableFilters"
                                >
                                    Reset to table
                                </button>
                            </div>

                            <!-- Searchable Multi-Select: Customers -->
                            <div>
                                <label class="form-label font-size-11 fw-semibold text-muted mb-1">
                                    Customers (select one or multiple)
                                </label>
                                <SelectSearchBox
                                    v-model="modalCustomerIds"
                                    :options="customerSelectOptions"
                                    :is-multi="true"
                                    :contact-mode="true"
                                    :disabled="isBusy"
                                    placeholder="All Customers — search by name or phone..."
                                />
                            </div>

                            <!-- Searchable Multi-Select: Users / Cashiers -->
                            <div>
                                <label class="form-label font-size-11 fw-semibold text-muted mb-1">
                                    Users / Cashiers (select one or multiple)
                                </label>
                                <SelectSearchBox
                                    v-model="modalCashierIds"
                                    :options="cashierSelectOptions"
                                    :is-multi="true"
                                    :contact-mode="true"
                                    :disabled="isBusy"
                                    placeholder="All Cashiers — search by name..."
                                />
                            </div>

                            <div class="row g-2">
                                <div class="col-12 col-sm-4">
                                    <label class="form-label font-size-11 text-muted mb-1">Order Type</label>
                                    <select v-model="modalOrderType" class="form-select form-select-sm font-size-12" :disabled="isBusy">
                                        <option value="all">All Types</option>
                                        <option value="dine_in">Dine-In</option>
                                        <option value="counter">Counter Sale</option>
                                        <option value="takeaway">Takeaway</option>
                                        <option value="delivery">Delivery</option>
                                    </select>
                                </div>
                                <div class="col-6 col-sm-4">
                                    <label class="form-label font-size-11 text-muted mb-1">Payment Method</label>
                                    <select v-model="modalPaymentMethod" class="form-select form-select-sm font-size-12" :disabled="isBusy">
                                        <option
                                            v-for="opt in effectivePaymentMethodOptions"
                                            :key="`exp-pm-${opt.value}`"
                                            :value="opt.value"
                                        >
                                            {{ opt.label }}
                                        </option>
                                    </select>
                                </div>
                                <div class="col-6 col-sm-4">
                                    <label class="form-label font-size-11 text-muted mb-1">Status</label>
                                    <select v-model="modalPaymentStatus" class="form-select form-select-sm font-size-12" :disabled="isBusy">
                                        <option value="all">All Statuses</option>
                                        <optgroup label="Payment">
                                            <option value="paid">Paid</option>
                                            <option value="partially_paid">Partly paid</option>
                                            <option value="unpaid">Unpaid</option>
                                        </optgroup>
                                        <optgroup label="Confirmation">
                                            <option value="pending_verification">Awaiting confirmation</option>
                                            <option value="verified">Confirmed</option>
                                            <option value="flagged">Flagged</option>
                                        </optgroup>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 3. Select Columns -->
                    <div class="p-3 exp-section-box">
                        <div class="d-flex align-items-center justify-content-between mb-2">
                            <label class="form-label font-size-12 fw-semibold text-dark mb-0">
                                Columns to Include ({{ selectedColumnKeys.length }}/{{ reportColumns.length }})
                            </label>
                            <div class="d-flex align-items-center gap-2">
                                <button
                                    type="button"
                                    class="btn btn-link btn-sm p-0 font-size-11 text-decoration-none"
                                    :disabled="isBusy"
                                    @click="selectAllColumns"
                                >
                                    Select all
                                </button>
                            </div>
                        </div>
                        <div class="row g-2">
                            <div v-for="col in reportColumns" :key="col.key" class="col-6 col-sm-4">
                                <label class="d-flex align-items-center gap-2 font-size-12 text-dark mb-0 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        class="form-check-input mt-0"
                                        :value="col.key"
                                        v-model="selectedColumnKeys"
                                        :disabled="isBusy || (selectedColumnKeys.length === 1 && selectedColumnKeys.includes(col.key))"
                                    />
                                    <span>{{ col.label }}</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <!-- 4. Optional: Send to Email. Owners and managers only: the API refuses
                         other roles (403) and allows 5 a minute (27 Nov 2026) -->
                    <div v-if="canUseEmail" class="p-3 exp-section-box">
                        <div class="d-flex align-items-center justify-content-between gap-2">
                            <div class="d-flex align-items-center gap-2">
                                <Icon icon="ri:mail-send-line" class="fs-5 text-primary" />
                                <div>
                                    <div class="fw-semibold text-dark font-size-13">Send Report via Email</div>
                                    <div class="font-size-11 text-muted">Deliver corporate summary &amp; spreadsheet attachment directly to inbox.</div>
                                </div>
                            </div>
                            <div class="form-check form-switch mb-0">
                                <input
                                    id="toggleSendEmail"
                                    v-model="sendEmailMode"
                                    class="form-check-input"
                                    type="checkbox"
                                    :disabled="isBusy"
                                />
                            </div>
                        </div>

                        <div v-if="sendEmailMode" class="mt-3 pt-3 border-top d-flex flex-column gap-2">
                            <div>
                                <label class="form-label font-size-12 fw-semibold text-dark mb-1">
                                    Recipient Email(s) <span class="text-danger">*</span>
                                </label>
                                <input
                                    v-model="emailRecipientsRaw"
                                    type="text"
                                    class="form-control font-size-13"
                                    :disabled="isBusy"
                                    placeholder="owner@business.co.ke, accountant@business.co.ke"
                                />
                                <div class="font-size-11 text-muted mt-1">Separate multiple email addresses with commas.</div>
                            </div>
                            <div>
                                <label class="form-label font-size-12 fw-semibold text-dark mb-1">
                                    Optional Note
                                </label>
                                <textarea
                                    v-model="emailNote"
                                    rows="2"
                                    maxlength="500"
                                    class="form-control font-size-12"
                                    :disabled="isBusy"
                                    placeholder="e.g. Monthly POS receipts reconciliation for review."
                                ></textarea>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div class="modal-footer bg-white exp-footer-divider py-3 px-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <button type="button" class="btn btn-white" :disabled="isBusy" @click="handleClose">
                        Cancel
                    </button>

                    <div class="d-flex align-items-center gap-2 ms-auto">
                        <button
                            v-if="sendEmailMode"
                            type="button"
                            class="btn btn-primary d-inline-flex align-items-center gap-2 fw-semibold"
                            :disabled="isBusy || !canSendEmail"
                            @click="handleSendEmail"
                        >
                            <span v-if="isSendingEmail" class="spinner-border spinner-border-sm" role="status"></span>
                            <Icon v-else icon="ri:mail-send-line" class="fs-5" />
                            <span>{{ isSendingEmail ? 'Sending...' : 'Send to Email' }}</span>
                        </button>

                        <button
                            v-if="selectedFormat === 'pdf'"
                            type="button"
                            class="btn btn-white d-inline-flex align-items-center gap-2"
                            :disabled="isBusy || selectedColumnKeys.length === 0"
                            @click="handleOpenFullPreview"
                        >
                            <span v-if="isLoadingPreview" class="spinner-border spinner-border-sm" role="status"></span>
                            <Icon v-else icon="ri:fullscreen-line" class="fs-5 text-primary" />
                            <span>{{ isLoadingPreview ? 'Loading...' : 'Preview Full Size' }}</span>
                        </button>

                        <button
                            type="button"
                            class="btn d-inline-flex align-items-center gap-2 fw-semibold"
                            :class="sendEmailMode ? 'btn-white' : 'btn-primary'"
                            :disabled="isBusy || selectedColumnKeys.length === 0"
                            @click="handleDownload"
                        >
                            <span v-if="isExporting" class="spinner-border spinner-border-sm" role="status"></span>
                            <Icon v-else icon="ri:download-2-line" class="fs-5" />
                            <span>{{ isExporting ? 'Generating...' : `Download ${selectedFormat.toUpperCase()}` }}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Unified 3-Panel Document Preview & Designer Modal -->
        <DocumentDesignerModal
            :open="showFullPreview"
            :orientation="selectedColumnKeys.length >= 7 ? 'landscape' : 'portrait'"
            :branding="previewBranding || props.branding || {}"
            :entitlements="previewBranding?.entitlements || props.branding?.entitlements || null"
            :report-title="(documentTitle || buildPredictedTitle()).toUpperCase()"
            :report-subtitle="documentSubtitle || buildPredictedSubtitle()"
            :prepared-by="authStore.user?.name || 'Staff'"
            :prepared-on="format(new Date(), 'dd MMM yyyy h:mm a')"
            :summary-rows="previewSummaryRows"
            :detail-columns="previewDetailColumns"
            :detail-rows="previewDetailRows"
            :detail-total-amount="previewTotalAmount"
            :detail-total-label="previewRawRows.length === 1 ? 'RECEIPT' : 'RECEIPTS'"
            @close="showFullPreview = false"
            @printed="onDesignerPrinted"
            @preferences-saved="onDesignerPreferencesSaved"
            @title-change="(t) => (documentTitle = t)"
        />
    </div>
</template>

<script setup>
/**
 * ReceiptsExportModal.vue
 * Corporate report exporter (PDF with Organization Logo, PaySol Logo & Page Numbers,
 * Excel .xlsx, CSV .csv) and Email Delivery modal for POS Receipts.
 */
import { computed, ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import { format } from "date-fns";

import salesApi from "@/api/sales";
import DateRangePicker from "@/components/DatePickers/datePicker.facebookstyle.vue";
import SelectSearchBox from "@/components/SelectSearchBox.vue";
import DocumentDesignerModal from "@/components/Documents/DocumentDesignerModal.vue";
import { useAuthStore } from "@/stores/auth";
import { VERIFICATION_FILTERS, orderPaymentMeta, verificationMeta, cashCheckMeta } from "@/utils/paymentStatus";
import { formatKES } from "@/utils/currency";
import { getOrderTypeBadge } from "@/utils/orderTypes";
import { printReportDocument } from "@/utils/documentPrint";
import { exportBankStyleCsv, exportBankStyleExcel, roundMoney } from "@/utils/documentSpreadsheet";

const props = defineProps({
    open: { type: Boolean, default: false },
    initialDateFrom: { type: [Date, String], default: null },
    initialDateTo: { type: [Date, String], default: null },
    initialColumns: { type: Array, default: () => [] },
    filters: { type: Object, default: () => ({}) },
    cashierOptions: { type: Array, default: () => [] },
    customerOptions: { type: Array, default: () => [] },
    paymentMethodOptions: { type: Array, default: () => [] },
    branding: { type: Object, default: null },
});

const emit = defineEmits(["close", "exported", "emailed"]);

const authStore = useAuthStore();
// Emailing sales data out of the business is for owners and managers (API: tenant.role:owner,manager)
const canUseEmail = computed(() => authStore.hasRole(["owner", "manager"]));

const formatChoices = [
    { key: "pdf", label: "PDF", desc: "Corporate A4 with page #s", icon: "ri:file-pdf-2-line", color: "#dc2626" },
    { key: "xlsx", label: "Excel", desc: "Bank-statement .xlsx workbook", icon: "ri:file-excel-2-line", color: "#15803d" },
    { key: "csv", label: "CSV", desc: "Bank-statement CSV format", icon: "ri:file-list-2-line", color: "#2563eb" },
];

const reportColumns = [
    { key: "receipt_number", label: "Receipt #" },
    { key: "date", label: "Date & Time" },
    { key: "customer", label: "Customer" },
    { key: "order_type", label: "Order Type" },
    { key: "items", label: "Items" },
    { key: "payment_method", label: "Payment Method" },
    { key: "status", label: "Status" },
    { key: "total_amount", label: "Total (KES)" },
    { key: "paid_amount", label: "Amount Paid" },
    { key: "cashier", label: "Cashier" },
];

const selectedFormat = ref("pdf");
const reportDateFrom = ref(null);
const reportDateTo = ref(null);
const documentTitle = ref("");
const documentSubtitle = ref("");
const selectedColumnKeys = ref([]);
const sendEmailMode = ref(false);
const emailRecipientsRaw = ref("");
const emailNote = ref("");
const isExporting = ref(false);
const isSendingEmail = ref(false);
const isLoadingPreview = ref(false);
const showFullPreview = ref(false);
const previewZoom = ref(0.85);
const previewRawRows = ref([]);
const previewSummaryData = ref({});
const previewBranding = ref(null);
const errorMessage = ref("");
const showMoreFilters = ref(false);

// Local editable filters (auto-populated from table on open)
const modalCustomerIds = ref([]);
const modalOrderType = ref("all");
const modalCashierIds = ref([]);
const modalPaymentMethod = ref("all");
const modalPaymentStatus = ref("all");
const modalSearch = ref("");

const isBusy = computed(() => isExporting.value || isSendingEmail.value || isLoadingPreview.value);
const business = computed(() => authStore.business || authStore.tenant || {});
const businessName = computed(() => props.branding?.business_name || business.value.name || "PaySol Business");
const branchName = computed(() => props.branding?.branch_name || business.value.main_branch_name || "");
const businessLogo = computed(() => props.branding?.logo_url || business.value.logo_url || business.value.logo || null);
const businessAddress = computed(() => props.branding?.address || business.value.address || business.value.location || "");
const businessContact = computed(() => {
    const phone = props.branding?.phone || business.value.phone;
    const email = props.branding?.email || business.value.email;
    return [phone, email].filter(Boolean).join(" · ");
});
const businessTaxPin = computed(() => props.branding?.kra_pin || business.value.kra_pin || business.value.tax_pin || "");
const businessTagline = computed(() => props.branding?.tagline || business.value.tagline || "");

const brandPrimaryColor = computed(() => {
    const raw = props.branding?.primary_color || business.value.primary_color || "#1e56a0";
    return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(raw).trim()) ? String(raw).trim() : "#1e56a0";
});

const brandAccentColor = computed(() => {
    const raw = props.branding?.accent_color || business.value.accent_color || "#0f172a";
    return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(raw).trim()) ? String(raw).trim() : "#0f172a";
});

const effectivePaymentMethodOptions = computed(() => {
    if (Array.isArray(props.paymentMethodOptions) && props.paymentMethodOptions.length > 0) {
        return props.paymentMethodOptions;
    }
    return [
        { value: "all", label: "All Methods" },
        { value: "cash", label: "Cash" },
        { value: "mpesa", label: "M-PESA" },
        { value: "split", label: "Split Payment" },
    ];
});

function resolvePaymentMethodLabel(val) {
    if (!val || val === "all") return "";
    return effectivePaymentMethodOptions.value.find((o) => o.value === val)?.label || String(val).toUpperCase();
}

function getInitials(name) {
    return String(name || "?")
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

const customerSelectOptions = computed(() => [
    { value: "walk_in", label: "Walk-in Customers", phone: "No customer profile", email: "", initials: "WI" },
    ...(props.customerOptions || []).map((c) => ({
        value: String(c.id),
        label: c.name,
        phone: c.phone || "",
        email: c.email || "",
        initials: getInitials(c.name),
    })),
]);

const cashierSelectOptions = computed(() => {
    const meName = authStore.user?.name || "You";
    const opts = [
        { value: "mine", label: `Mine (${meName})`, phone: "Current user", email: "", initials: getInitials(meName) },
    ];
    for (const u of props.cashierOptions || []) {
        opts.push({
            value: String(u.id),
            label: u.name,
            phone: "Staff",
            email: u.email || "",
            initials: getInitials(u.name),
        });
    }
    return opts;
});

const orderTypeNames = {
    dine_in: "Dine-In",
    counter: "Counter Sale",
    takeaway: "Takeaway",
    delivery: "Delivery",
};

function resolveSelectedCustomerLabels() {
    const ids = Array.isArray(modalCustomerIds.value) ? modalCustomerIds.value : [];
    return ids.map((id) => {
        if (id === "walk_in") return "Walk-in";
        return props.customerOptions.find((c) => String(c.id) === String(id))?.name || "Customer";
    });
}

function resolveSelectedCashierLabels() {
    const ids = Array.isArray(modalCashierIds.value) ? modalCashierIds.value : [];
    return ids.map((id) => {
        if (id === "mine") return authStore.user?.name || "My Sales";
        return props.cashierOptions.find((u) => String(u.id) === String(id))?.name || "Cashier";
    });
}

const modalActiveFiltersCount = computed(() => {
    let n = 0;
    if (Array.isArray(modalCustomerIds.value) && modalCustomerIds.value.length > 0) n += 1;
    if (Array.isArray(modalCashierIds.value) && modalCashierIds.value.length > 0) n += 1;
    if (modalOrderType.value !== "all") n += 1;
    if (modalPaymentMethod.value !== "all") n += 1;
    if (modalPaymentStatus.value !== "all") n += 1;
    return n;
});

const activeFiltersSummary = computed(() => {
    const parts = [];
    const custLabels = resolveSelectedCustomerLabels();
    if (custLabels.length > 0) {
        parts.push(`Customer${custLabels.length > 1 ? "s" : ""}: ${custLabels.join(", ")}`);
    }
    if (modalOrderType.value !== "all") {
        parts.push(`Order Type: ${orderTypeNames[modalOrderType.value] || modalOrderType.value}`);
    }
    const cashLabels = resolveSelectedCashierLabels();
    if (cashLabels.length > 0) {
        parts.push(`Cashier${cashLabels.length > 1 ? "s" : ""}: ${cashLabels.join(", ")}`);
    }
    if (modalPaymentMethod.value !== "all") {
        parts.push(`Payment: ${resolvePaymentMethodLabel(modalPaymentMethod.value)}`);
    }
    if (modalPaymentStatus.value !== "all") {
        parts.push(`Status: ${modalPaymentStatus.value.replace(/_/g, " ")}`);
    }
    if (modalSearch.value.trim()) {
        parts.push(`Search: "${modalSearch.value.trim()}"`);
    }
    return parts.join(" · ");
});

function buildPredictedTitle() {
    const tags = [];
    if (modalOrderType.value !== "all") {
        tags.push(orderTypeNames[modalOrderType.value] || modalOrderType.value);
    }
    if (modalPaymentMethod.value !== "all") {
        tags.push(resolvePaymentMethodLabel(modalPaymentMethod.value));
    }
    if (modalPaymentStatus.value !== "all") {
        tags.push(modalPaymentStatus.value.replace(/_/g, " "));
    }
    const custLabels = resolveSelectedCustomerLabels();
    if (custLabels.length === 1) {
        tags.push(custLabels[0]);
    } else if (custLabels.length > 1) {
        tags.push(`${custLabels.length} Customers`);
    }
    const cashLabels = resolveSelectedCashierLabels();
    if (cashLabels.length === 1) {
        tags.push(cashLabels[0]);
    } else if (cashLabels.length > 1) {
        tags.push(`${cashLabels.length} Cashiers`);
    }
    return tags.length > 0 ? `POS RECEIPTS REPORT — ${tags.join(" · ").toUpperCase()}` : "POS RECEIPTS REPORT";
}

function buildPredictedSubtitle() {
    const period =
        reportDateFrom.value && reportDateTo.value
            ? `For The Period ${format(new Date(reportDateFrom.value), "do MMM yyyy")} To ${format(new Date(reportDateTo.value), "do MMM yyyy")}`
            : "For All Recorded Dates";
    return activeFiltersSummary.value ? `${period} · ${activeFiltersSummary.value}` : period;
}

function resetPredictedTitleAndSubtitle() {
    documentTitle.value = buildPredictedTitle();
    documentSubtitle.value = buildPredictedSubtitle();
}

function resetToTableFilters() {
    reportDateFrom.value = props.initialDateFrom ? new Date(props.initialDateFrom) : null;
    reportDateTo.value = props.initialDateTo ? new Date(props.initialDateTo) : null;
    modalCustomerIds.value = props.filters?.customer_id ? [String(props.filters.customer_id)] : [];
    modalOrderType.value = props.filters?.order_type || "all";
    modalCashierIds.value = props.filters?.cashier_id ? [String(props.filters.cashier_id)] : [];
    modalPaymentMethod.value = props.filters?.payment_method || "all";
    modalPaymentStatus.value = props.filters?.payment_status || "all";
    modalSearch.value = props.filters?.search || "";
    resetPredictedTitleAndSubtitle();
}

// Always refresh title & subtitle whenever any filter or date range selection changes
watch(
    [modalCustomerIds, modalOrderType, modalCashierIds, modalPaymentMethod, modalPaymentStatus, reportDateFrom, reportDateTo],
    () => {
        documentTitle.value = buildPredictedTitle();
        documentSubtitle.value = buildPredictedSubtitle();
    },
    { deep: true }
);

function selectAllColumns() {
    selectedColumnKeys.value = reportColumns.map((c) => c.key);
}

const parsedRecipients = computed(() =>
    emailRecipientsRaw.value
        .split(/[,;\s]+/)
        .map((e) => e.trim())
        .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
);

const canSendEmail = computed(
    () => parsedRecipients.value.length > 0 && selectedColumnKeys.value.length > 0
);

watch(
    () => props.open,
    (isOpen) => {
        if (!isOpen) return;
        errorMessage.value = "";
        resetToTableFilters();
        showMoreFilters.value = modalActiveFiltersCount.value > 0;
        selectedColumnKeys.value =
            props.initialColumns && props.initialColumns.length > 0
                ? props.initialColumns.filter((k) => reportColumns.some((c) => c.key === k))
                : ["receipt_number", "date", "customer", "order_type", "items", "payment_method", "paid_amount", "cashier"];
        if (selectedColumnKeys.value.length === 0) selectAllColumns();
        if (!emailRecipientsRaw.value && authStore.user?.email) {
            emailRecipientsRaw.value = authStore.user.email;
        }
    }
);

function buildQueryParams() {
    const params = {
        export: 1,
        per_page: 500,
        page: 1,
        sort_by: props.filters?.sort_by || "created_at",
        sort_order: props.filters?.sort_order || "desc",
    };
    if (reportDateFrom.value) params.date_from = format(new Date(reportDateFrom.value), "yyyy-MM-dd");
    if (reportDateTo.value) params.date_to = format(new Date(reportDateTo.value), "yyyy-MM-dd");
    if (Array.isArray(modalCustomerIds.value) && modalCustomerIds.value.length > 0) {
        params.customer_ids = modalCustomerIds.value.join(",");
    }
    if (modalOrderType.value !== "all") params.order_type = modalOrderType.value;
    if (Array.isArray(modalCashierIds.value) && modalCashierIds.value.length > 0) {
        params.cashier_ids = modalCashierIds.value.join(",");
    }
    if (modalPaymentMethod.value !== "all") params.payment_method = modalPaymentMethod.value;
    // Money values filter payment_status, confirmation values verification_status (27 Nov 2026)
    if (modalPaymentStatus.value !== "all") {
        params[VERIFICATION_FILTERS.includes(modalPaymentStatus.value) ? "verification_status" : "payment_status"] = modalPaymentStatus.value;
    }
    if (modalSearch.value.trim()) params.search = modalSearch.value.trim();
    return params;
}

function formatDateTime(ts) {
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
}

function formatCellValue(rcp, key) {
    if (key === "receipt_number") return rcp.receipt_number || rcp.order_number || "";
    if (key === "date") return formatDateTime(rcp.created_at);
    if (key === "customer") return rcp.customer?.name || "Walk-in";
    if (key === "order_type") return getOrderTypeBadge(rcp).label;
    if (key === "items") {
        const preview = Array.isArray(rcp.items_preview) ? rcp.items_preview : [];
        if (preview.length === 0) return `${rcp.items_count || 0} item(s)`;
        const head = preview.slice(0, 2).map((i) => `${Number(i.quantity)}x ${i.name}`).join(", ");
        const extra = Math.max(0, Number(rcp.items_count || preview.length) - 2);
        return extra > 0 ? `${head} (+${extra})` : head;
    }
    if (key === "payment_method") {
        const methods = (rcp.payment_methods || []).map((m) => String(m).toUpperCase());
        return rcp.is_split_payment ? `Split (${methods.join(" + ")})` : methods.join(", ") || "—";
    }
    if (key === "status") {
        // "Paid · Awaiting confirmation" — the money, then its confirmation (27 Nov 2026)
        const check = verificationMeta(rcp.verification_status) || cashCheckMeta(rcp.cash_reconciliation);
        return [orderPaymentMeta(rcp.payment_status).label, check?.label].filter(Boolean).join(" · ");
    }
    if (key === "total_amount") return formatKES(rcp.total_amount);
    if (key === "paid_amount") return formatKES(rcp.paid_amount);
    if (key === "cashier") return rcp.cashier?.name || "Staff";
    return "";
}

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function slugify(str) {
    return String(str || "receipts-report")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "receipts-report";
}

function buildSummaryBreakdown(rows, summaryData) {
    const items = [];
    const cashAmt = Number(summaryData.cash_amount || 0);
    const cashCnt = Number(summaryData.cash_count || 0);
    const mpesaAmt = Number(summaryData.mpesa_amount || 0);
    const mpesaCnt = Number(summaryData.mpesa_count || 0);
    const otherAmt = Number(summaryData.other_amount || 0);
    const otherCnt = Number(summaryData.other_count || 0);

    if (cashCnt > 0 || cashAmt > 0) {
        items.push({ category: "Cash Payments", count: cashCnt, amount: cashAmt });
    }
    if (mpesaCnt > 0 || mpesaAmt > 0) {
        items.push({ category: "M-PESA Payments", count: mpesaCnt, amount: mpesaAmt });
    }
    if (otherCnt > 0 || otherAmt > 0) {
        items.push({ category: "Card / Bank / Other", count: otherCnt, amount: otherAmt });
    }

    // Fallback if summary counts weren't populated
    if (items.length === 0 && rows.length > 0) {
        const totalPaid = rows.reduce((acc, r) => acc + Number(r.paid_amount || 0), 0);
        items.push({ category: "Recorded POS Sales", count: rows.length, amount: totalPaid });
    }
    return items;
}


function exportCorporatePdf(rows, summaryData, liveBranding = null) {
    const b = liveBranding || previewBranding.value || props.branding || {};
    const r = b.report || {};
    const cols = reportColumns
        .filter((c) => selectedColumnKeys.value.includes(c.key))
        .map((c) => ({
            key: c.key,
            label: c.label,
            align: ["total_amount", "paid_amount"].includes(c.key) ? "right" : "left",
            mono: c.key === "receipt_number",
        }));
    const formattedRows = rows.map((rcp) => {
        const obj = {};
        for (const col of cols) obj[col.key] = formatCellValue(rcp, col.key);
        return obj;
    });
    const totalCollected = Number(
        summaryData?.total_paid_amount ?? rows.reduce((acc, row) => acc + Number(row.paid_amount || 0), 0)
    );
    printReportDocument({
        orientation: cols.length >= 7 ? "landscape" : "portrait",
        headerStyle: r.header_style || "angled_ribbon",
        fontPairing: r.font_pairing || "corporate",
        fontScale: r.font_scale || "standard",
        paletteId: r.palette_id || "brand_primary",
        logoPosition: r.logo_position || "left",
        showBranch: r.show_branch !== false,
        showKraPin: r.show_kra_pin !== false,
        showTagline: r.show_tagline !== false,
        primaryColor: b.primary_color || brandPrimaryColor.value,
        accentColor: b.accent_color || brandAccentColor.value,
        businessName: b.business_name || businessName.value,
        branchName: b.branch_name || branchName.value,
        logoUrl: b.logo_url || businessLogo.value || "",
        address: b.address || businessAddress.value,
        phone: b.phone || business.value.phone || "",
        email: b.email || business.value.email || "",
        kraPin: b.kra_pin || businessTaxPin.value,
        tagline: b.tagline || businessTagline.value,
        reportTitle: (documentTitle.value.trim() || buildPredictedTitle()).toUpperCase(),
        reportSubtitle: documentSubtitle.value.trim() || buildPredictedSubtitle(),
        footerLabel: r.footer_label || "Confidential · Internal Management Report",
        disclaimer: r.disclaimer || "The amounts shown on this report reflect recorded POS transactions as at this report generation date.",
        preparedBy: authStore.user?.name || "Staff",
        preparedOn: format(new Date(), "dd MMM yyyy h:mm a"),
        summaryRows: buildSummaryBreakdown(rows, summaryData || {}),
        detailColumns: cols,
        detailRows: formattedRows,
        detailTotalAmount: totalCollected,
        detailTotalLabel: rows.length === 1 ? "RECEIPT" : "RECEIPTS",
    });
}

function formatSpreadsheetCell(rcp, key) {
    switch (key) {
        case "created_at":
            return rcp.created_at ? format(new Date(rcp.created_at), "yyyy-MM-dd HH:mm") : "";
        case "total_amount":
            return roundMoney(rcp.total_amount);
        case "paid_amount":
            return roundMoney(rcp.paid_amount);
        case "items_count":
            return Number(rcp.items_count || 0);
        default:
            return formatCellValue(rcp, key);
    }
}

function getSpreadsheetColumnHeader(col) {
    if (col.key === "created_at") return "Transaction Date";
    if (col.key === "receipt_number") return "Receipt Reference";
    if (col.key === "total_amount") return "Total Billed (KES)";
    if (col.key === "paid_amount") return "Amount Paid (KES)";
    return col.label;
}

function exportSpreadsheet(rows, summaryData, formatType) {
    const cols = reportColumns.filter((c) => selectedColumnKeys.value.includes(c.key));
    const title = documentTitle.value.trim() || buildPredictedTitle();
    const summaryRows = buildSummaryBreakdown(rows, summaryData);
    const totalCollected = roundMoney(
        summaryData.total_paid_amount ?? rows.reduce((acc, r) => acc + Number(r.paid_amount || 0), 0)
    );
    const totalBilled = roundMoney(
        rows.reduce((acc, r) => acc + Number(r.total_amount || 0), 0)
    );

    const periodText =
        reportDateFrom.value && reportDateTo.value
            ? `${format(new Date(reportDateFrom.value), "dd.MM.yyyy")} - ${format(new Date(reportDateTo.value), "dd.MM.yyyy")}`
            : "All Recorded Dates";

    const breakdownLine = summaryRows
        .map((s) => `${s.category}: ${formatKES(s.amount)} (${s.count})`)
        .join("   ");

    const headerMeta = {
        title,
        generatedAt: format(new Date(), "dd/MM/yyyy HH:mm:ss"),
        businessName: businessName.value,
        branchName: branchName.value,
        kraPin: businessTaxPin.value,
        period: periodText,
        filtersSummary: activeFiltersSummary.value,
        metricLines: [
            `Total Receipts: ${rows.length}   Total Billed: ${formatKES(totalBilled)}   Total Collected: ${formatKES(totalCollected)}`,
            breakdownLine || null,
        ].filter(Boolean),
        preparedBy: authStore.user?.name || "Staff",
        source: branchName.value ? `PaySol POS — ${branchName.value}` : "PaySol POS",
    };

    // Bank-statement-style headers + cumulative Running Total (like KCB Ledger Balance)
    const headers = [...cols.map(getSpreadsheetColumnHeader), "Running Total (KES)"];

    let runningTotal = 0;
    const statementRows = rows.map((rcp) => {
        runningTotal = roundMoney(runningTotal + Number(rcp.paid_amount || 0));
        return [...cols.map((c) => formatSpreadsheetCell(rcp, c.key)), runningTotal];
    });

    const filename = slugify(title);

    if (formatType === "csv") {
        exportBankStyleCsv({
            filename,
            headerMeta,
            headers,
            rows: statementRows,
        });
    } else {
        exportBankStyleExcel({
            filename,
            statementSheetName: "Receipts Statement",
            headerMeta,
            headers,
            rows: statementRows,
            summarySheet: {
                name: "Payment Summary",
                headers: ["#", "Payment Category", "Transactions", "Collected Amount (KES)"],
                rows: summaryRows.map((s, idx) => [idx + 1, s.category, Number(s.count || 0), roundMoney(s.amount)]),
                totalsRow: ["", "TOTAL", Number(summaryData.total_receipts || rows.length), totalCollected],
            },
        });
    }
}

const previewSummaryRows = computed(() =>
    buildSummaryBreakdown(previewRawRows.value, previewSummaryData.value || {})
);

const previewDetailColumns = computed(() =>
    reportColumns
        .filter((c) => selectedColumnKeys.value.includes(c.key))
        .map((c) => ({
            key: c.key,
            label: c.label,
            align: ["total_amount", "paid_amount"].includes(c.key) ? "right" : "left",
            mono: c.key === "receipt_number",
        }))
);

const previewDetailRows = computed(() =>
    previewRawRows.value.map((rcp) => {
        const obj = {};
        for (const col of previewDetailColumns.value) {
            obj[col.key] = formatCellValue(rcp, col.key);
        }
        return obj;
    })
);

const previewTotalAmount = computed(() =>
    Number(
        previewSummaryData.value?.total_paid_amount ??
            previewRawRows.value.reduce((acc, r) => acc + Number(r.paid_amount || 0), 0)
    )
);

async function handleOpenFullPreview() {
    if (isBusy.value || selectedColumnKeys.value.length === 0) return;
    isLoadingPreview.value = true;
    errorMessage.value = "";
    try {
        const res = await salesApi.list(buildQueryParams());
        previewRawRows.value = Array.isArray(res.data?.data) ? res.data.data : [];
        previewSummaryData.value = res.data?.meta?.summary || {};
        previewBranding.value = res.data?.meta?.branding || props.branding || null;
        previewZoom.value = 0.85;
        showFullPreview.value = true;
    } catch (err) {
        console.error("Failed to load full preview:", err);
        errorMessage.value = err?.response?.data?.message || "Could not load document preview.";
    } finally {
        isLoadingPreview.value = false;
    }
}

function onDesignerPrinted() {
    emit("exported", { format: "pdf", count: previewRawRows.value.length, title: documentTitle.value });
}

function onDesignerPreferencesSaved(payload) {
    if (!previewBranding.value) previewBranding.value = { ...(props.branding || {}) };
    previewBranding.value = {
        ...previewBranding.value,
        report: {
            ...(previewBranding.value.report || {}),
            header_style: payload.report_header_style,
            font_pairing: payload.report_font_pairing,
            font_scale: payload.report_font_scale,
            palette_id: payload.report_palette_id,
            logo_position: payload.report_logo_position,
            show_branch: payload.report_show_branch,
            show_kra_pin: payload.report_show_kra_pin,
            show_tagline: payload.report_show_tagline,
            footer_label: payload.report_footer_label,
            disclaimer: payload.report_disclaimer,
        },
    };
}

async function handleDownload() {
    if (isBusy.value || selectedColumnKeys.value.length === 0) return;
    isExporting.value = true;
    errorMessage.value = "";
    try {
        const res = await salesApi.list(buildQueryParams());
        const rows = Array.isArray(res.data?.data) ? res.data.data : [];
        const summaryData = res.data?.meta?.summary || {};

        if (selectedFormat.value === "pdf") {
            exportCorporatePdf(rows, summaryData, res.data?.meta?.branding || null);
        } else {
            exportSpreadsheet(rows, summaryData, selectedFormat.value);
        }

        emit("exported", { format: selectedFormat.value, count: rows.length, title: documentTitle.value });
        emit("close");
    } catch (err) {
        console.error("Failed to export receipts report:", err);
        errorMessage.value = err?.response?.data?.message || "Could not generate report. Please try again.";
    } finally {
        isExporting.value = false;
    }
}

async function handleSendEmail() {
    if (isBusy.value || !canSendEmail.value) return;
    isSendingEmail.value = true;
    errorMessage.value = "";
    try {
        const payload = {
            ...buildQueryParams(),
            recipients: parsedRecipients.value,
            title: documentTitle.value.trim() || buildPredictedTitle(),
            subtitle: documentSubtitle.value.trim() || buildPredictedSubtitle(),
            note: emailNote.value.trim() || null,
            columns: selectedColumnKeys.value,
        };
        const res = await salesApi.emailReport(payload);
        emit("emailed", {
            recipientsCount: res.data?.recipients_count || parsedRecipients.value.length,
            rowsCount: res.data?.rows_count || 0,
        });
        emit("close");
    } catch (err) {
        console.error("Failed to email receipts report:", err);
        const status = err?.response?.status;
        errorMessage.value =
            (status === 429 && "You've sent 5 reports in the last minute. Please wait a minute and try again.") ||
            (status === 403 && "Only owners and managers can email reports.") ||
            err?.response?.data?.message ||
            Object.values(err?.response?.data?.errors || {})?.flat()?.[0] ||
            "Could not send email report.";
    } finally {
        isSendingEmail.value = false;
    }
}

function handleClose() {
    if (isBusy.value) return;
    emit("close");
}
</script>

<style scoped>
.exp-divider {
    border-bottom: 1px solid #edf0f5 !important;
}

.exp-footer-divider {
    border-top: 1px solid #edf0f5 !important;
}

.exp-section-box {
    border: 1px solid #edf0f5;
    border-radius: 8px;
    background-color: #f8fafc;
}

.exp-format-card {
    border: 1px solid #e2e8f0;
    background-color: #ffffff;
    cursor: pointer;
    transition: border-color 0.15s ease, background-color 0.15s ease;
}

.exp-format-card:hover:not(:disabled) {
    border-color: #93c5fd;
    background-color: #f8fafc;
}

.exp-format-card.is-active {
    border-color: #2563eb;
    background-color: rgba(37, 99, 235, 0.05);
    box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.2);
}

.exp-more-filters-card {
    border: 1.5px solid rgba(37, 99, 235, 0.28);
    border-radius: 10px;
    background-color: rgba(37, 99, 235, 0.04);
    overflow: visible;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.exp-more-filters-card:hover {
    border-color: rgba(37, 99, 235, 0.55);
}

.exp-more-filters-card.is-open {
    border-color: #2563eb;
    box-shadow: 0 2px 10px rgba(37, 99, 235, 0.08);
}

.exp-more-filters-trigger {
    background: transparent;
    border: none;
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
}

.exp-more-filters-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    background-color: rgba(37, 99, 235, 0.12);
    color: #2563eb;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
</style>
