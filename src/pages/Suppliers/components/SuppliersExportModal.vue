<template>
  <div
    v-if="open"
    class="modal fade show d-block"
    tabindex="-1"
    style="background-color: rgba(15, 23, 42, 0.55); z-index: 1060;"
    @click.self="handleClose"
  >
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" style="max-width: 620px;">
      <div class="modal-content border-0 rounded-3 overflow-hidden shadow">
        <!-- Header -->
        <div class="modal-header bg-white sup-exp-divider py-3 px-4">
          <div class="d-flex align-items-center gap-3 min-w-0">
            <div
              class="d-flex align-items-center justify-content-center rounded-2 bg-primary-subtle text-primary border border-primary-subtle flex-shrink-0"
              style="width: 38px; height: 38px;"
            >
              <Icon icon="ri:file-download-line" class="fs-5" />
            </div>
            <div class="min-w-0">
              <h5 class="modal-title font-size-16 fw-bold mb-0 text-dark">
                {{ isSingleSupplier ? `Supplier Statement — ${singleSupplier.name}` : 'Download Suppliers Statement' }}
              </h5>
              <div class="font-size-12 text-muted mt-1">
                {{
                  isSingleSupplier
                    ? 'Export this vendor’s delivery ledger and totals as Corporate PDF, Excel, or CSV.'
                    : 'Choose format, status scope, title, and columns for your suppliers statement.'
                }}
              </div>
            </div>
          </div>
          <button
            type="button"
            class="btn p-0 border-0"
            aria-label="Close"
            :disabled="isExporting"
            style="width: 32px; height: 32px; border-radius: 50%; background: rgba(0, 0, 0, .05); display: grid; place-items: center;"
            @click="handleClose"
          >
            <i class="bx bx-x text-dark" style="font-size: 20px; line-height: 1;"></i>
          </button>
        </div>

        <!-- Body -->
        <div class="modal-body p-4 d-flex flex-column gap-3">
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
                  class="w-100 p-3 rounded-2 text-start sup-exp-format-card"
                  :class="{ 'is-active': selectedFormat === fmt.key }"
                  :disabled="isExporting"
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

          <!-- 2. Document Title & Subtitle -->
          <div class="p-3 sup-exp-section-box d-flex flex-column gap-3">
            <div>
              <div class="d-flex align-items-center justify-content-between mb-1">
                <label class="form-label font-size-12 fw-semibold text-dark mb-0">Document Title</label>
                <button
                  type="button"
                  class="btn btn-link btn-sm p-0 font-size-11 text-decoration-none"
                  :disabled="isExporting"
                  @click="resetSuggestedTitles"
                >
                  Reset to suggested
                </button>
              </div>
              <input
                v-model="documentTitle"
                type="text"
                class="form-control font-size-13 fw-semibold"
                maxlength="180"
                :disabled="isExporting"
                placeholder="e.g. SUPPLIERS STATEMENT"
              />
            </div>

            <div>
              <label class="form-label font-size-12 fw-semibold text-dark mb-1">Document Subtitle</label>
              <input
                v-model="documentSubtitle"
                type="text"
                class="form-control form-control-sm font-size-12"
                maxlength="255"
                :disabled="isExporting"
                placeholder="e.g. Active Suppliers · Generated ..."
              />
            </div>

            <!-- Directory Scope Filter (only for directory statement) -->
            <div v-if="!isSingleSupplier">
              <label class="form-label font-size-12 fw-semibold text-dark mb-1">Suppliers Included</label>
              <select v-model="statusScope" class="form-select form-select-sm font-size-12" :disabled="isExporting">
                <option value="all">All Suppliers (Active &amp; Inactive)</option>
                <option value="active">Active Suppliers Only</option>
                <option value="inactive">Inactive Suppliers Only</option>
              </select>
            </div>
          </div>

          <!-- 3. Columns (directory mode only) -->
          <div v-if="!isSingleSupplier" class="p-3 sup-exp-section-box">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <label class="form-label font-size-12 fw-bold text-uppercase text-muted mb-0" style="letter-spacing: 0.35px;">
                Columns Included
              </label>
              <button
                type="button"
                class="btn btn-link btn-sm p-0 font-size-11 text-decoration-none"
                :disabled="isExporting"
                @click="selectedColumnKeys = directoryColumns.map((c) => c.key)"
              >
                Select all
              </button>
            </div>
            <div class="row g-2">
              <div v-for="c in directoryColumns" :key="c.key" class="col-6 col-sm-4">
                <label class="d-flex align-items-center gap-2 font-size-12 text-dark mb-0 cursor-pointer">
                  <input
                    v-model="selectedColumnKeys"
                    type="checkbox"
                    class="form-check-input mt-0"
                    :value="c.key"
                    :disabled="c.locked || isExporting"
                  />
                  <span>{{ c.label }}</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="modal-footer bg-light bg-opacity-50 sup-exp-divider-top py-3 px-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <button type="button" class="btn btn-white" :disabled="isBusy" @click="handleClose">
            Cancel
          </button>
          <div class="d-flex align-items-center gap-2">
            <button
              v-if="selectedFormat === 'pdf'"
              type="button"
              class="btn btn-white d-inline-flex align-items-center gap-2"
              :disabled="isBusy || (!isSingleSupplier && selectedColumnKeys.length === 0)"
              @click="handleOpenFullPreview"
            >
              <span v-if="isLoadingPreview" class="spinner-border spinner-border-sm" role="status"></span>
              <Icon v-else icon="ri:fullscreen-line" class="fs-5 text-primary" />
              <span>{{ isLoadingPreview ? 'Loading...' : 'Preview Full Size' }}</span>
            </button>
            <button
              type="button"
              class="btn btn-primary d-inline-flex align-items-center gap-2 fw-semibold px-4"
              :disabled="isBusy || (!isSingleSupplier && selectedColumnKeys.length === 0)"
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

    <!-- Unified 3-Panel Document Preview & Designer Modal (matches ReceiptsExportModal.vue) -->
    <DocumentDesignerModal
      :open="showFullPreview"
      :orientation="previewOrientation"
      :branding="previewBranding"
      :report-title="(documentTitle || buildSuggestedTitle()).toUpperCase()"
      :report-subtitle="documentSubtitle || buildSuggestedSubtitle()"
      :prepared-by="authStore.user?.name || 'Staff'"
      :prepared-on="format(new Date(), 'dd MMM yyyy h:mm a')"
      :summary-rows="previewSummaryRows"
      :detail-columns="previewDetailColumns"
      :detail-rows="previewDetailRows"
      :detail-total-amount="previewTotalAmount"
      :detail-total-label="previewTotalLabel"
      @close="showFullPreview = false"
      @printed="onDesignerPrinted"
      @preferences-saved="onDesignerPreferencesSaved"
      @title-change="(t) => (documentTitle = t)"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import { format } from "date-fns";
import SuppliersAPI from "@/api/suppliers";
import DocumentDesignerModal from "@/components/Documents/DocumentDesignerModal.vue";
import { useAuthStore } from "@/stores/auth";
import { formatKES } from "@/utils/currency";
import { printReportDocument } from "@/utils/documentPrint";
import { exportBankStyleCsv, exportBankStyleExcel, roundMoney } from "@/utils/documentSpreadsheet";

const props = defineProps({
  open: { type: Boolean, default: false },
  /** When passed, exports an individual supplier's delivery statement instead of the full directory. */
  singleSupplier: { type: Object, default: null },
  initialStatus: { type: String, default: "all" },
  searchQuery: { type: String, default: "" },
});

const emit = defineEmits(["close", "exported"]);

const authStore = useAuthStore();

const formatChoices = [
  { key: "pdf", label: "PDF", desc: "Corporate A4 with page #s", icon: "ri:file-pdf-2-line", color: "#dc2626" },
  { key: "xlsx", label: "Excel", desc: "Bank-statement .xlsx workbook", icon: "ri:file-excel-2-line", color: "#15803d" },
  { key: "csv", label: "CSV", desc: "Bank-statement CSV format", icon: "ri:file-list-2-line", color: "#2563eb" },
];

const directoryColumns = [
  { key: "name", label: "Supplier", locked: true },
  { key: "tax_pin", label: "KRA PIN" },
  { key: "contact", label: "Contact" },
  { key: "email", label: "Email" },
  { key: "address", label: "Location" },
  { key: "payment_terms", label: "Payment Terms" },
  { key: "deliveries_count", label: "Deliveries" },
  { key: "total_supplied_kes", label: "Total Supplied" },
  { key: "status", label: "Status" },
];

const selectedFormat = ref("pdf");
const statusScope = ref("all");
const documentTitle = ref("");
const documentSubtitle = ref("");
const selectedColumnKeys = ref(directoryColumns.map((c) => c.key));
const isExporting = ref(false);
const isLoadingPreview = ref(false);
const showFullPreview = ref(false);
const errorMessage = ref("");

const isBusy = computed(() => isExporting.value || isLoadingPreview.value);

// Full-size designer preview state
const previewSummaryRows = ref([]);
const previewDetailColumns = ref([]);
const previewDetailRows = ref([]);
const previewTotalAmount = ref(0);
const previewTotalLabel = ref("SUPPLIERS");
const previewOrientation = ref("portrait");
const previewRecordCount = ref(0);
const customReportPrefs = ref({});

const isSingleSupplier = computed(() => Boolean(props.singleSupplier?.id));

const business = computed(() => authStore.business || authStore.tenant || authStore.user?.business || {});
const branch = computed(() => authStore.activeBranch || {});
const businessName = computed(() => business.value?.name || "PaySol Business");
const branchName = computed(() => branch.value?.name || business.value?.main_branch_name || "");
const businessLogo = computed(() => business.value?.logo_url || business.value?.logo || "");
const businessAddress = computed(() => branch.value?.address || business.value?.address || business.value?.location || "");
const businessTaxPin = computed(() => business.value?.kra_pin || business.value?.tax_pin || "");

const previewBranding = computed(() => ({
  business_name: businessName.value,
  branch_name: branchName.value,
  logo_url: businessLogo.value,
  address: businessAddress.value,
  phone: business.value?.phone || "",
  email: business.value?.email || "",
  kra_pin: businessTaxPin.value,
  report: customReportPrefs.value,
}));

function slugify(str) {
  return (
    String(str || "suppliers-statement")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "suppliers-statement"
  );
}

function buildSuggestedTitle() {
  if (isSingleSupplier.value) {
    return `SUPPLIER STATEMENT — ${String(props.singleSupplier.name || "").toUpperCase()}`;
  }
  return "SUPPLIERS ACCOUNT STATEMENT";
}

function buildSuggestedSubtitle() {
  const todayStr = format(new Date(), "dd MMM yyyy");
  if (isSingleSupplier.value) {
    const parts = [`As at ${todayStr}`];
    if (props.singleSupplier.tax_pin) parts.push(`PIN: ${props.singleSupplier.tax_pin}`);
    if (props.singleSupplier.payment_terms) parts.push(`Terms: ${props.singleSupplier.payment_terms}`);
    return parts.join(" · ");
  }
  const scopeLabel =
    statusScope.value === "active"
      ? "Active Suppliers"
      : statusScope.value === "inactive"
        ? "Inactive Suppliers"
        : "All Registered Suppliers";
  const parts = [scopeLabel, `As at ${todayStr}`];
  if (props.searchQuery?.trim()) parts.push(`Search: "${props.searchQuery.trim()}"`);
  return parts.join(" · ");
}

function resetSuggestedTitles() {
  documentTitle.value = buildSuggestedTitle();
  documentSubtitle.value = buildSuggestedSubtitle();
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      errorMessage.value = "";
      statusScope.value = props.initialStatus || "all";
      resetSuggestedTitles();
    }
  }
);

watch(statusScope, () => {
  if (props.open && !isSingleSupplier.value) {
    documentSubtitle.value = buildSuggestedSubtitle();
  }
});

function handleClose() {
  if (!isBusy.value) emit("close");
}

function onDesignerPrinted() {
  showFullPreview.value = false;
  emit("exported", {
    format: "pdf",
    count: previewRecordCount.value,
    label: isSingleSupplier.value ? props.singleSupplier.name : "Suppliers statement",
  });
}

function onDesignerPreferencesSaved(payload) {
  customReportPrefs.value = {
    ...customReportPrefs.value,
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
  };
}

async function handleOpenFullPreview() {
  if (isBusy.value) return;
  isLoadingPreview.value = true;
  errorMessage.value = "";
  try {
    if (isSingleSupplier.value) {
      const { data } = await SuppliersAPI.get(props.singleSupplier.id);
      const supplier = data?.data || props.singleSupplier;
      const deliveries = Array.isArray(supplier.recent_deliveries) ? supplier.recent_deliveries : [];
      const totalSupplied = roundMoney(
        supplier.total_supplied_kes ?? deliveries.reduce((acc, d) => acc + Number(d.total_cost || 0), 0)
      );

      previewOrientation.value = "portrait";
      previewSummaryRows.value = [
        {
          category: supplier.name,
          count: Number(supplier.deliveries_count ?? deliveries.length),
          amount: totalSupplied,
        },
      ];
      previewDetailColumns.value = [
        { key: "date", label: "Date", align: "left" },
        { key: "invoice_number", label: "Invoice #", align: "left", mono: true },
        { key: "product_name", label: "Product / Item", align: "left" },
        { key: "quantity", label: "Qty", align: "right" },
        { key: "unit_cost", label: "Unit Cost", align: "right" },
        { key: "total_cost", label: "Total Cost", align: "right" },
      ];
      previewDetailRows.value = deliveries.map((d) => ({
        date: d.created_at ? format(new Date(d.created_at), "dd MMM yyyy") : "—",
        invoice_number: d.invoice_number || "—",
        product_name: d.product_name || "Stock delivery",
        quantity: `${d.quantity_received ?? 0}${Number(d.bonus_quantity) > 0 ? ` (+${d.bonus_quantity} bonus)` : ""}`,
        unit_cost: d.unit_cost != null ? formatKES(d.unit_cost) : "—",
        total_cost: d.total_cost != null ? formatKES(d.total_cost) : "—",
      }));
      previewTotalAmount.value = totalSupplied;
      previewTotalLabel.value = deliveries.length === 1 ? "DELIVERY" : "DELIVERIES";
      previewRecordCount.value = deliveries.length;
    } else {
      const params = {
        page: 1,
        per_page: 250,
        status: statusScope.value,
        sort_by: "total_supplied_kes",
        sort_order: "desc",
      };
      if (props.searchQuery?.trim()) params.search = props.searchQuery.trim();
      const { data } = await SuppliersAPI.list(params);
      const rows = Array.isArray(data?.data) ? data.data : [];
      const cols = directoryColumns.filter((c) => selectedColumnKeys.value.includes(c.key));
      const totalSupplied = roundMoney(rows.reduce((acc, s) => acc + Number(s.total_supplied_kes || 0), 0));
      const activeRows = rows.filter((s) => s.is_active);
      const inactiveRows = rows.filter((s) => !s.is_active);

      const sRows = [
        {
          category: "Active Suppliers",
          count: activeRows.length,
          amount: roundMoney(activeRows.reduce((acc, s) => acc + Number(s.total_supplied_kes || 0), 0)),
        },
      ];
      if (inactiveRows.length > 0) {
        sRows.push({
          category: "Inactive Suppliers",
          count: inactiveRows.length,
          amount: roundMoney(inactiveRows.reduce((acc, s) => acc + Number(s.total_supplied_kes || 0), 0)),
        });
      }

      previewOrientation.value = cols.length >= 6 ? "landscape" : "portrait";
      previewSummaryRows.value = sRows;
      previewDetailColumns.value = cols.map((c) => ({
        key: c.key,
        label: c.label,
        align: ["deliveries_count", "total_supplied_kes"].includes(c.key) ? "right" : "left",
        mono: c.key === "tax_pin",
      }));
      previewDetailRows.value = rows.map((s) => {
        const obj = {};
        for (const c of previewDetailColumns.value) obj[c.key] = formatDirectoryCell(s, c.key, false);
        return obj;
      });
      previewTotalAmount.value = totalSupplied;
      previewTotalLabel.value = rows.length === 1 ? "SUPPLIER" : "SUPPLIERS";
      previewRecordCount.value = rows.length;
    }

    showFullPreview.value = true;
  } catch (err) {
    console.error("Failed to load statement preview:", err);
    errorMessage.value = err?.response?.data?.message || "Could not load document preview.";
  } finally {
    isLoadingPreview.value = false;
  }
}

function formatDirectoryCell(s, key, forSpreadsheet = false) {
  switch (key) {
    case "name":
      return s.name || "—";
    case "tax_pin":
      return s.tax_pin || "—";
    case "contact":
      return [s.contact_person, s.phone].filter(Boolean).join(" · ") || "—";
    case "email":
      return s.email || "—";
    case "address":
      return s.address || (s.latitude != null ? `${s.latitude}, ${s.longitude}` : "—");
    case "payment_terms":
      return s.payment_terms || "—";
    case "deliveries_count":
      return forSpreadsheet ? Number(s.deliveries_count || 0) : String(s.deliveries_count ?? 0);
    case "total_supplied_kes":
      return forSpreadsheet ? roundMoney(s.total_supplied_kes) : formatKES(s.total_supplied_kes || 0);
    case "status":
      return s.is_active ? "Active" : "Inactive";
    default:
      return "—";
  }
}

async function handleDownload() {
  isExporting.value = true;
  errorMessage.value = "";

  try {
    if (isSingleSupplier.value) {
      const { data } = await SuppliersAPI.get(props.singleSupplier.id);
      const supplier = data?.data || props.singleSupplier;
      const deliveries = Array.isArray(supplier.recent_deliveries) ? supplier.recent_deliveries : [];
      exportSingleSupplierStatement(supplier, deliveries);
      emit("exported", {
        format: selectedFormat.value,
        count: deliveries.length,
        label: supplier.name,
      });
    } else {
      const params = {
        page: 1,
        per_page: 250,
        status: statusScope.value,
        sort_by: "total_supplied_kes",
        sort_order: "desc",
      };
      if (props.searchQuery?.trim()) params.search = props.searchQuery.trim();

      const { data } = await SuppliersAPI.list(params);
      const rows = Array.isArray(data?.data) ? data.data : [];
      const summary = data?.meta?.summary || {};
      exportDirectoryStatement(rows, summary);
      emit("exported", {
        format: selectedFormat.value,
        count: rows.length,
        label: "Suppliers statement",
      });
    }
  } catch (err) {
    console.error("Failed to export supplier statement:", err);
    errorMessage.value = err?.response?.data?.message || "Could not generate the statement. Please try again.";
  } finally {
    isExporting.value = false;
  }
}

function exportDirectoryStatement(rows, summary) {
  const title = documentTitle.value.trim() || buildSuggestedTitle();
  const subtitle = documentSubtitle.value.trim() || buildSuggestedSubtitle();
  const cols = directoryColumns.filter((c) => selectedColumnKeys.value.includes(c.key));
  const totalSupplied = roundMoney(rows.reduce((acc, s) => acc + Number(s.total_supplied_kes || 0), 0));
  const totalDeliveries = rows.reduce((acc, s) => acc + Number(s.deliveries_count || 0), 0);
  const activeRows = rows.filter((s) => s.is_active);
  const inactiveRows = rows.filter((s) => !s.is_active);

  const summaryRows = [
    {
      category: "Active Suppliers",
      count: activeRows.length,
      amount: roundMoney(activeRows.reduce((acc, s) => acc + Number(s.total_supplied_kes || 0), 0)),
    },
  ];
  if (inactiveRows.length > 0) {
    summaryRows.push({
      category: "Inactive Suppliers",
      count: inactiveRows.length,
      amount: roundMoney(inactiveRows.reduce((acc, s) => acc + Number(s.total_supplied_kes || 0), 0)),
    });
  }

  if (selectedFormat.value === "pdf") {
    const detailColumns = cols.map((c) => ({
      key: c.key,
      label: c.label,
      align: ["deliveries_count", "total_supplied_kes"].includes(c.key) ? "right" : "left",
      mono: c.key === "tax_pin",
    }));

    const detailRows = rows.map((s) => {
      const obj = {};
      for (const c of detailColumns) obj[c.key] = formatDirectoryCell(s, c.key, false);
      return obj;
    });

    printReportDocument({
      orientation: cols.length >= 6 ? "landscape" : "portrait",
      businessName: businessName.value,
      branchName: branchName.value,
      logoUrl: businessLogo.value,
      address: businessAddress.value,
      phone: business.value?.phone || "",
      email: business.value?.email || "",
      kraPin: businessTaxPin.value,
      reportTitle: title.toUpperCase(),
      reportSubtitle: subtitle,
      footerLabel: "Confidential · Supplier Ledger Statement",
      disclaimer:
        "Totals reflect recorded stock receipts linked to each registered supplier in PaySol as at the generation date.",
      preparedBy: authStore.user?.name || "Staff",
      preparedOn: format(new Date(), "dd MMM yyyy h:mm a"),
      summaryRows,
      detailColumns,
      detailRows,
      detailTotalAmount: totalSupplied,
      detailTotalLabel: rows.length === 1 ? "SUPPLIER" : "SUPPLIERS",
    });
    return;
  }

  const headerMeta = {
    title,
    generatedAt: format(new Date(), "dd/MM/yyyy HH:mm:ss"),
    businessName: businessName.value,
    branchName: branchName.value,
    kraPin: businessTaxPin.value,
    filtersSummary: subtitle,
    metricLines: [
      `Total Suppliers: ${rows.length}   Active: ${summary.active_suppliers ?? activeRows.length}   Total Deliveries: ${totalDeliveries}   Total Supplied: ${formatKES(totalSupplied)}`,
    ],
    preparedBy: authStore.user?.name || "Staff",
    source: branchName.value ? `PaySol POS — ${branchName.value}` : "PaySol POS",
  };

  const headers = [
    ...cols.map((c) => (c.key === "total_supplied_kes" ? "Total Supplied (KES)" : c.label)),
    "Running Total (KES)",
  ];
  let running = 0;
  const statementRows = rows.map((s) => {
    running = roundMoney(running + Number(s.total_supplied_kes || 0));
    return [...cols.map((c) => formatDirectoryCell(s, c.key, true)), running];
  });

  const filename = slugify(title);
  if (selectedFormat.value === "csv") {
    exportBankStyleCsv({ filename, headerMeta, headers, rows: statementRows });
  } else {
    exportBankStyleExcel({
      filename,
      statementSheetName: "Suppliers Statement",
      headerMeta,
      headers,
      rows: statementRows,
      summarySheet: {
        name: "Summary",
        headers: ["#", "Supplier Group", "Suppliers", "Total Supplied (KES)"],
        rows: summaryRows.map((r, i) => [i + 1, r.category, r.count, r.amount]),
        totalsRow: ["", "TOTAL", rows.length, totalSupplied],
      },
    });
  }
}

function exportSingleSupplierStatement(supplier, deliveries) {
  const title = documentTitle.value.trim() || buildSuggestedTitle();
  const subtitle = documentSubtitle.value.trim() || buildSuggestedSubtitle();
  const totalSupplied = roundMoney(
    supplier.total_supplied_kes ?? deliveries.reduce((acc, d) => acc + Number(d.total_cost || 0), 0)
  );

  if (selectedFormat.value === "pdf") {
    const detailColumns = [
      { key: "date", label: "Date", align: "left" },
      { key: "invoice_number", label: "Invoice #", align: "left", mono: true },
      { key: "product_name", label: "Product / Item", align: "left" },
      { key: "quantity", label: "Qty", align: "right" },
      { key: "unit_cost", label: "Unit Cost", align: "right" },
      { key: "total_cost", label: "Total Cost", align: "right" },
    ];

    const detailRows = deliveries.map((d) => ({
      date: d.created_at ? format(new Date(d.created_at), "dd MMM yyyy") : "—",
      invoice_number: d.invoice_number || "—",
      product_name: d.product_name || "Stock delivery",
      quantity: `${d.quantity_received ?? 0}${Number(d.bonus_quantity) > 0 ? ` (+${d.bonus_quantity} bonus)` : ""}`,
      unit_cost: d.unit_cost != null ? formatKES(d.unit_cost) : "—",
      total_cost: d.total_cost != null ? formatKES(d.total_cost) : "—",
    }));

    printReportDocument({
      orientation: "portrait",
      businessName: businessName.value,
      branchName: branchName.value,
      logoUrl: businessLogo.value,
      address: businessAddress.value,
      phone: business.value?.phone || "",
      email: business.value?.email || "",
      kraPin: businessTaxPin.value,
      reportTitle: title.toUpperCase(),
      reportSubtitle: subtitle,
      footerLabel: `Supplier Statement · ${supplier.name}`,
      disclaimer:
        "This statement reflects recorded stock deliveries received from this supplier in PaySol as at the generation date.",
      preparedBy: authStore.user?.name || "Staff",
      preparedOn: format(new Date(), "dd MMM yyyy h:mm a"),
      summaryRows: [
        {
          category: supplier.name,
          count: Number(supplier.deliveries_count ?? deliveries.length),
          amount: totalSupplied,
        },
      ],
      detailColumns,
      detailRows,
      detailTotalAmount: totalSupplied,
      detailTotalLabel: deliveries.length === 1 ? "DELIVERY" : "DELIVERIES",
    });
    return;
  }

  const headerMeta = {
    title,
    generatedAt: format(new Date(), "dd/MM/yyyy HH:mm:ss"),
    businessName: businessName.value,
    branchName: branchName.value,
    kraPin: businessTaxPin.value,
    filtersSummary: [
      `Supplier: ${supplier.name}`,
      supplier.phone ? `Phone: ${supplier.phone}` : null,
      supplier.tax_pin ? `Vendor PIN: ${supplier.tax_pin}` : null,
      supplier.payment_terms ? `Terms: ${supplier.payment_terms}` : null,
    ]
      .filter(Boolean)
      .join("   "),
    metricLines: [
      `Total Deliveries: ${supplier.deliveries_count ?? deliveries.length}   Total Supplied: ${formatKES(totalSupplied)}`,
    ],
    preparedBy: authStore.user?.name || "Staff",
    source: branchName.value ? `PaySol POS — ${branchName.value}` : "PaySol POS",
  };

  const headers = [
    "Date",
    "Invoice #",
    "Product",
    "Qty Received",
    "Bonus Qty",
    "Unit Cost (KES)",
    "Total Cost (KES)",
    "Recorded By",
    "Running Total (KES)",
  ];
  let running = 0;
  const statementRows = deliveries.map((d) => {
    const cost = roundMoney(d.total_cost || 0);
    running = roundMoney(running + cost);
    return [
      d.created_at ? format(new Date(d.created_at), "yyyy-MM-dd HH:mm") : "",
      d.invoice_number || "",
      d.product_name || "Stock delivery",
      Number(d.quantity_received || 0),
      Number(d.bonus_quantity || 0),
      d.unit_cost != null ? roundMoney(d.unit_cost) : "",
      cost,
      d.user || "",
      running,
    ];
  });

  const filename = slugify(title);
  if (selectedFormat.value === "csv") {
    exportBankStyleCsv({ filename, headerMeta, headers, rows: statementRows });
  } else {
    exportBankStyleExcel({
      filename,
      statementSheetName: "Supplier Statement",
      headerMeta,
      headers,
      rows: statementRows,
    });
  }
}
</script>

<style scoped>
.sup-exp-divider {
  border-bottom: 1px solid #edf0f5;
}

.sup-exp-divider-top {
  border-top: 1px solid #edf0f5;
}

.sup-exp-section-box {
  background: #f8fafc;
  border: 1px solid #edf0f5;
  border-radius: 10px;
}

.sup-exp-format-card {
  background: #ffffff;
  border: 1.5px solid #e6ebf1;
  transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
}

.sup-exp-format-card:hover {
  border-color: #cbd5e1;
}

.sup-exp-format-card.is-active {
  border-color: var(--bs-primary, #2164f3);
  background: rgba(33, 100, 243, 0.04);
  box-shadow: 0 0 0 2px rgba(33, 100, 243, 0.12);
}
</style>
