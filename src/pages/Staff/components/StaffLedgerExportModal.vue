<template>
    <Teleport to="body">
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
                                <h5 class="modal-title font-size-16 fw-bold mb-0 text-dark">
                                    Download Completed Jobs Ledger
                                </h5>
                                <div class="font-size-12 text-muted mt-1">
                                    Preview in PaySol Design Studio or download as PDF, Excel (.xlsx), or CSV.
                                </div>
                            </div>
                        </div>
                        <button type="button" class="btn-close shadow-none" :disabled="isBusy" @click="handleClose"></button>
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
                                <div v-for="fmt in FORMAT_CHOICES" :key="fmt.key" class="col-4">
                                    <button
                                        type="button"
                                        class="w-100 p-3 rounded-2 text-start exp-format-card h-100"
                                        :class="{ 'is-active': selectedFormat === fmt.key }"
                                        :disabled="isBusy"
                                        @click="selectedFormat = fmt.key"
                                    >
                                        <div class="d-flex align-items-center gap-2">
                                            <Icon :icon="fmt.icon" class="fs-4" :style="{ color: fmt.color }" />
                                            <span class="fw-bold text-dark font-size-13">{{ fmt.label }}</span>
                                        </div>
                                        <div class="font-size-12 text-muted mt-1">{{ fmt.desc }}</div>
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
                                        class="btn btn-link btn-sm p-0 font-size-12 text-decoration-none"
                                        :disabled="isBusy"
                                        @click="resetSuggestedMeta"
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
                                    placeholder="e.g. COMPLETED JOBS LEDGER"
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
                                    placeholder="e.g. For The Period ... · Provider: ..."
                                />
                            </div>

                            <div>
                                <label class="form-label font-size-12 fw-semibold text-dark mb-1">Report Date Range</label>
                                <div class="d-flex align-items-center flex-wrap gap-2">
                                    <DateRangePicker v-model:dateFrom="reportDateFrom" v-model:dateTo="reportDateTo" />
                                </div>
                            </div>
                        </div>

                        <!-- 3. Select Columns -->
                        <div class="p-3 exp-section-box">
                            <div class="d-flex align-items-center justify-content-between mb-2">
                                <label class="form-label font-size-12 fw-semibold text-dark mb-0">
                                    Columns to Include ({{ selectedColumnKeys.length }}/{{ LEDGER_COLUMNS.length }})
                                </label>
                                <button
                                    type="button"
                                    class="btn btn-link btn-sm p-0 font-size-12 text-decoration-none"
                                    :disabled="isBusy"
                                    @click="selectAllColumns"
                                >
                                    Select all
                                </button>
                            </div>
                            <div class="row g-2">
                                <div v-for="col in LEDGER_COLUMNS" :key="col.key" class="col-6 col-sm-4">
                                    <label class="d-flex align-items-center gap-2 font-size-12 text-dark mb-0 cursor-pointer">
                                        <input
                                            v-model="selectedColumnKeys"
                                            type="checkbox"
                                            class="form-check-input mt-0"
                                            :value="col.key"
                                            :disabled="isBusy || (selectedColumnKeys.length === 1 && selectedColumnKeys.includes(col.key))"
                                        />
                                        <span>{{ col.label }}</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Footer -->
                    <div class="modal-footer bg-white exp-footer-divider py-3 px-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <button type="button" class="btn btn-white border" :disabled="isBusy" @click="handleClose">
                            Cancel
                        </button>

                        <div class="d-flex align-items-center gap-2 ms-auto">
                            <button
                                v-if="selectedFormat === 'pdf'"
                                type="button"
                                class="btn btn-white border d-inline-flex align-items-center gap-2"
                                :disabled="isBusy || !selectedColumnKeys.length"
                                @click="handleOpenFullPreview"
                            >
                                <span v-if="isLoadingPreview" class="spinner-border spinner-border-sm" role="status"></span>
                                <Icon v-else icon="ri:fullscreen-line" class="fs-5 text-primary" />
                                <span>{{ isLoadingPreview ? 'Loading...' : 'Preview Full Size' }}</span>
                            </button>

                            <button
                                type="button"
                                class="btn btn-primary d-inline-flex align-items-center gap-2 fw-semibold"
                                :disabled="isBusy || !selectedColumnKeys.length"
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
        </div>

        <!-- Unified 3-Panel PaySol Design Studio Preview -->
        <DocumentDesignerModal
            :open="showFullPreview"
            :orientation="selectedColumnKeys.length >= 7 ? 'landscape' : 'portrait'"
            :branding="designerBranding"
            :entitlements="designerBranding?.entitlements || null"
            :report-title="(documentTitle || suggestedTitle).toUpperCase()"
            :report-subtitle="documentSubtitle || suggestedSubtitle"
            :prepared-by="authStore.user?.name || 'Staff'"
            :prepared-on="format(new Date(), 'dd MMM yyyy h:mm a')"
            :summary-rows="previewSummaryRows"
            :detail-columns="previewDetailColumns"
            :detail-rows="previewDetailRows"
            :detail-total-amount="previewTotalCommission"
            :detail-total-label="previewRawRows.length === 1 ? 'SERVICE JOB' : 'SERVICE JOBS'"
            @close="showFullPreview = false"
            @printed="onDesignerPrinted"
            @preferences-saved="onDesignerPreferencesSaved"
            @title-change="(t) => (documentTitle = t)"
        />
    </Teleport>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffLedgerExportModal — Unified PaySol report exporter for
// Completed jobs ledger (Corporate PDF via printReportDocument +
// PaySol Design Studio DocumentDesignerModal, plus bank-style
// Excel .xlsx & CSV spreadsheets).
// ---------------------------------------------------------------
import { computed, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { format } from 'date-fns'

// API
import BusinessAPI from '@/api/business'
import CommissionsAPI from '@/api/commissions'

// Components
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import DocumentDesignerModal from '@/components/Documents/DocumentDesignerModal.vue'

// Utils
import { useAuthStore } from '@/stores/auth'
import { formatKES } from '@/utils/currency'
import { formatDateTime } from '@/utils/dates'
import { printReportDocument } from '@/utils/documentPrint'
import { exportBankStyleCsv, exportBankStyleExcel, roundMoney } from '@/utils/documentSpreadsheet'

const FORMAT_CHOICES = [
    { key: 'pdf', label: 'PDF', desc: 'Corporate A4 with page #s', icon: 'ri:file-pdf-2-line', color: '#dc2626' },
    { key: 'xlsx', label: 'Excel', desc: 'Workbook (.xlsx)', icon: 'ri:file-excel-2-line', color: '#15803d' },
    { key: 'csv', label: 'CSV', desc: 'Statement CSV', icon: 'ri:file-list-2-line', color: '#2563eb' },
]

const LEDGER_COLUMNS = [
    { key: 'order_number', label: 'Order #', mono: true },
    { key: 'at', label: 'Date & Time' },
    { key: 'product_name', label: 'Service' },
    { key: 'quantity', label: 'Qty', align: 'right' },
    { key: 'branch', label: 'Branch' },
    { key: 'share', label: 'Split Share', align: 'right' },
    { key: 'sales_value_kes', label: 'Sales Value (KES)', align: 'right' },
    { key: 'commission_kes', label: 'Commission (KES)', align: 'right' },
]

const props = defineProps({
    open: { type: Boolean, default: false },
    workerId: { type: String, required: true },
    workerName: { type: String, default: '' },
    initialDateFrom: { type: [Date, String], default: null },
    initialDateTo: { type: [Date, String], default: null },
})

const emit = defineEmits(['close', 'exported'])

const authStore = useAuthStore()

const selectedFormat = ref('pdf')
const reportDateFrom = ref(null)
const reportDateTo = ref(null)
const documentTitle = ref('')
const documentSubtitle = ref('')
const selectedColumnKeys = ref(LEDGER_COLUMNS.map((c) => c.key))
const isExporting = ref(false)
const isLoadingPreview = ref(false)
const showFullPreview = ref(false)
const previewRawRows = ref([])
const businessRecord = ref(null)
const errorMessage = ref('')

const isBusy = computed(() => isExporting.value || isLoadingPreview.value)

const tenantInfo = computed(() => businessRecord.value || authStore.tenant || {})
const designerBranding = computed(() => {
    const b = tenantInfo.value
    return {
        business_name: b.name || 'PaySol Business',
        branch_name: b.main_branch_name || authStore.activeBranch?.name || '',
        logo_url: b.logo_url || b.logo || null,
        address: b.address || b.location || '',
        phone: b.phone || '',
        email: b.email || '',
        kra_pin: b.kra_pin || b.tax_pin || '',
        tagline: b.tagline || '',
        primary_color: b.primary_color || '#1e56a0',
        accent_color: b.accent_color || '#0f172a',
        report: b.report || b.settings?.report || {},
        entitlements: b.entitlements || null,
    }
})

const suggestedTitle = computed(() => {
    const who = props.workerName ? ` — ${props.workerName}` : ''
    return `COMPLETED JOBS LEDGER${who}`.toUpperCase()
})

const suggestedSubtitle = computed(() => {
    const fromLabel = reportDateFrom.value ? format(new Date(reportDateFrom.value), 'dd MMM yyyy') : ''
    const toLabel = reportDateTo.value ? format(new Date(reportDateTo.value), 'dd MMM yyyy') : ''
    const periodPart = fromLabel && toLabel ? `For The Period ${fromLabel} - ${toLabel}` : 'All Recorded Dates'
    return [periodPart, props.workerName ? `Provider: ${props.workerName}` : null].filter(Boolean).join(' · ')
})

function resetSuggestedMeta() {
    documentTitle.value = suggestedTitle.value
    documentSubtitle.value = suggestedSubtitle.value
}

function selectAllColumns() {
    selectedColumnKeys.value = LEDGER_COLUMNS.map((c) => c.key)
}

watch(
    () => props.open,
    (isOpen) => {
        if (!isOpen) return
        errorMessage.value = ''
        reportDateFrom.value = props.initialDateFrom ? new Date(props.initialDateFrom) : null
        reportDateTo.value = props.initialDateTo ? new Date(props.initialDateTo) : null
        resetSuggestedMeta()
        if (!selectedColumnKeys.value.length) selectAllColumns()
    },
)

function buildBreakdownParams() {
    const params = {}
    if (reportDateFrom.value) params.from = format(new Date(reportDateFrom.value), 'yyyy-MM-dd')
    if (reportDateTo.value) params.to = format(new Date(reportDateTo.value), 'yyyy-MM-dd')
    return params
}

async function fetchExportData() {
    const [ledgerRes, bizRes] = await Promise.all([
        CommissionsAPI.workerBreakdown(props.workerId, buildBreakdownParams()),
        businessRecord.value ? Promise.resolve(null) : BusinessAPI.get().catch(() => null),
    ])
    if (bizRes?.data?.data) {
        businessRecord.value = bizRes.data.data
    }
    return Array.isArray(ledgerRes?.data?.data) ? ledgerRes.data.data : []
}

function buildSummaryBreakdown(rows) {
    const map = new Map()
    for (const row of rows) {
        const key = row.product_name || 'Service'
        const current = map.get(key) || { category: key, count: 0, amount: 0 }
        current.count += Number(row.quantity || 1)
        current.amount = roundMoney(current.amount + Number(row.commission_kes || 0))
        map.set(key, current)
    }
    return [...map.values()].sort((a, b) => b.amount - a.amount)
}

function formatCellForDocument(row, key) {
    switch (key) {
        case 'order_number':
            return row.order_number || '—'
        case 'at':
            return row.at ? formatDateTime(row.at) : '—'
        case 'product_name':
            return row.product_name || 'Service'
        case 'quantity':
            return String(Number(row.quantity || 0))
        case 'branch':
            return row.branch || '—'
        case 'share':
            return `${Math.round(Number(row.share ?? 1) * 100)}%`
        case 'sales_value_kes':
            return formatKES(row.sales_value_kes || 0)
        case 'commission_kes':
            return formatKES(row.commission_kes || 0)
        default:
            return ''
    }
}

function formatCellForSpreadsheet(row, key) {
    switch (key) {
        case 'at':
            return row.at ? format(new Date(row.at), 'yyyy-MM-dd HH:mm') : ''
        case 'quantity':
            return Number(row.quantity || 0)
        case 'sales_value_kes':
            return roundMoney(row.sales_value_kes)
        case 'commission_kes':
            return roundMoney(row.commission_kes)
        default:
            return formatCellForDocument(row, key)
    }
}

const previewSummaryRows = computed(() => buildSummaryBreakdown(previewRawRows.value))

const previewDetailColumns = computed(() =>
    LEDGER_COLUMNS.filter((c) => selectedColumnKeys.value.includes(c.key)).map((c) => ({
        key: c.key,
        label: c.label,
        align: c.align || 'left',
        mono: !!c.mono,
    })),
)

const previewDetailRows = computed(() =>
    previewRawRows.value.map((row) => {
        const mapped = {}
        for (const col of previewDetailColumns.value) {
            mapped[col.key] = formatCellForDocument(row, col.key)
        }
        return mapped
    }),
)

const previewTotalCommission = computed(() =>
    roundMoney(previewRawRows.value.reduce((acc, r) => acc + Number(r.commission_kes || 0), 0)),
)

function exportCorporatePdf(rows) {
    const b = designerBranding.value
    const r = b.report || {}
    const cols = previewDetailColumns.value
    const formattedRows = rows.map((row) => {
        const obj = {}
        for (const col of cols) obj[col.key] = formatCellForDocument(row, col.key)
        return obj
    })
    const totalCommission = roundMoney(rows.reduce((acc, row) => acc + Number(row.commission_kes || 0), 0))

    printReportDocument({
        orientation: cols.length >= 7 ? 'landscape' : 'portrait',
        headerStyle: r.header_style || 'angled_ribbon',
        fontPairing: r.font_pairing || 'corporate',
        fontScale: r.font_scale || 'standard',
        paletteId: r.palette_id || 'brand_primary',
        logoPosition: r.logo_position || 'left',
        showBranch: r.show_branch !== false,
        showKraPin: r.show_kra_pin !== false,
        showTagline: r.show_tagline !== false,
        primaryColor: b.primary_color,
        accentColor: b.accent_color,
        businessName: b.business_name,
        branchName: b.branch_name,
        logoUrl: b.logo_url || '',
        address: b.address,
        phone: b.phone,
        email: b.email,
        kraPin: b.kra_pin,
        tagline: b.tagline,
        reportTitle: (documentTitle.value.trim() || suggestedTitle.value).toUpperCase(),
        reportSubtitle: documentSubtitle.value.trim() || suggestedSubtitle.value,
        footerLabel: r.footer_label || 'Confidential · Internal Commission Ledger',
        disclaimer: r.disclaimer || 'Commission amounts reflect completed services recorded in PaySol for the selected period.',
        preparedBy: authStore.user?.name || 'Staff',
        preparedOn: format(new Date(), 'dd MMM yyyy h:mm a'),
        summaryRows: buildSummaryBreakdown(rows),
        detailColumns: cols,
        detailRows: formattedRows,
        detailTotalAmount: totalCommission,
        detailTotalLabel: rows.length === 1 ? 'SERVICE JOB' : 'SERVICE JOBS',
    })
}

function exportSpreadsheet(rows, formatType) {
    const cols = LEDGER_COLUMNS.filter((c) => selectedColumnKeys.value.includes(c.key))
    const title = documentTitle.value.trim() || suggestedTitle.value
    const summaryRows = buildSummaryBreakdown(rows)
    const totalSales = roundMoney(rows.reduce((acc, r) => acc + Number(r.sales_value_kes || 0), 0))
    const totalCommission = roundMoney(rows.reduce((acc, r) => acc + Number(r.commission_kes || 0), 0))

    const periodText =
        reportDateFrom.value && reportDateTo.value
            ? `${format(new Date(reportDateFrom.value), 'dd.MM.yyyy')} - ${format(new Date(reportDateTo.value), 'dd.MM.yyyy')}`
            : 'All Recorded Dates'

    const b = designerBranding.value
    const headerMeta = {
        title,
        generatedAt: format(new Date(), 'dd/MM/yyyy HH:mm:ss'),
        businessName: b.business_name,
        branchName: b.branch_name,
        kraPin: b.kra_pin,
        period: periodText,
        filtersSummary: props.workerName ? `Provider: ${props.workerName}` : '',
        metricLines: [
            `Completed Jobs: ${rows.length}   Sales Value: ${formatKES(totalSales)}   Total Commission: ${formatKES(totalCommission)}`,
        ],
        preparedBy: authStore.user?.name || 'Staff',
        source: b.branch_name ? `PaySol POS — ${b.branch_name}` : 'PaySol POS',
    }

    const headers = [...cols.map((c) => c.label), 'Running Commission (KES)']
    let runningCommission = 0
    const statementRows = rows.map((row) => {
        runningCommission = roundMoney(runningCommission + Number(row.commission_kes || 0))
        return [...cols.map((c) => formatCellForSpreadsheet(row, c.key)), runningCommission]
    })

    const filename = (title || 'completed-jobs-ledger')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'completed-jobs-ledger'

    if (formatType === 'csv') {
        exportBankStyleCsv({
            filename,
            headerMeta,
            headers,
            rows: statementRows,
        })
    } else {
        exportBankStyleExcel({
            filename,
            statementSheetName: 'Completed Jobs',
            headerMeta,
            headers,
            rows: statementRows,
            summarySheet: {
                name: 'Service Summary',
                headers: ['#', 'Service', 'Qty', 'Commission (KES)'],
                rows: summaryRows.map((s, idx) => [idx + 1, s.category, Number(s.count || 0), roundMoney(s.amount)]),
                totalsRow: ['', 'TOTAL', rows.reduce((acc, r) => acc + Number(r.quantity || 1), 0), totalCommission],
            },
        })
    }
}

async function handleOpenFullPreview() {
    if (isBusy.value || !selectedColumnKeys.value.length) return
    isLoadingPreview.value = true
    errorMessage.value = ''
    try {
        const rows = await fetchExportData()
        if (!rows.length) {
            errorMessage.value = 'No completed jobs found for those dates.'
            return
        }
        previewRawRows.value = rows
        showFullPreview.value = true
    } catch (err) {
        console.error('Failed to load ledger preview:', err)
        errorMessage.value = err?.response?.data?.message || 'Could not load document preview.'
    } finally {
        isLoadingPreview.value = false
    }
}

function onDesignerPrinted() {
    emit('exported', { format: 'pdf', count: previewRawRows.value.length, title: documentTitle.value })
}

function onDesignerPreferencesSaved(payload) {
    if (!businessRecord.value) businessRecord.value = { ...(tenantInfo.value || {}) }
    businessRecord.value = {
        ...businessRecord.value,
        report: {
            ...(businessRecord.value.report || {}),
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
    }
}

async function handleDownload() {
    if (isBusy.value || !selectedColumnKeys.value.length) return
    isExporting.value = true
    errorMessage.value = ''
    try {
        const rows = await fetchExportData()
        if (!rows.length) {
            errorMessage.value = 'No completed jobs found for those dates.'
            return
        }

        if (selectedFormat.value === 'pdf') {
            exportCorporatePdf(rows)
        } else {
            exportSpreadsheet(rows, selectedFormat.value)
        }

        emit('exported', { format: selectedFormat.value, count: rows.length, title: documentTitle.value })
        emit('close')
    } catch (err) {
        console.error('Failed to export completed jobs ledger:', err)
        errorMessage.value = err?.response?.data?.message || 'Could not generate ledger export.'
    } finally {
        isExporting.value = false
    }
}

function handleClose() {
    if (isBusy.value) return
    emit('close')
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
</style>
