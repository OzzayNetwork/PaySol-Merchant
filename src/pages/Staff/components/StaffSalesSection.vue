<template>
    <div class="card flat-card mb-0 d-flex flex-column">
        <!-- 1. TOP BAND: HEADER & DATE RANGE AT THE TOP -->
        <div class="staff-dash-section d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div>
                <h5 class="fw-semibold text-black mb-1">Sales &amp; receipts</h5>
                <p class="text-muted font-size-13 mb-0">
                    Sales receipts rung up by {{ staffName || 'this staff member' }}, including discounts, voids, and payment checks.
                </p>
            </div>
            <div class="d-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar">
                <DateRangePicker v-model:dateFrom="dateFrom" v-model:dateTo="dateTo" />
            </div>
        </div>

        <!-- 2. CLICKABLE STATS STRIP + META-STYLE SMOOTH LINE GRAPH -->
        <div class="staff-dash-section">
            <div v-if="loading && !orders.length && !summary" class="metric-pill-card">
                <div class="metric-pill-strip">
                    <div v-for="n in 5" :key="`ssmp-${n}`" class="metric-pill-item d-flex flex-column align-items-center">
                        <SkeletonLoader width="20px" height="20px" custom-radius="6px" class="mb-2" />
                        <SkeletonLoader width="68px" height="14px" custom-radius="4px" class="mb-2" />
                        <SkeletonLoader width="60px" height="10px" custom-radius="4px" />
                    </div>
                </div>
                <div class="metric-trend-panel">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <SkeletonLoader width="175px" height="13px" custom-radius="4px" />
                        <SkeletonLoader width="128px" height="11px" custom-radius="4px" />
                    </div>
                    <SkeletonLoader width="100%" height="180px" custom-radius="8px" />
                </div>
            </div>

            <div v-else class="metric-pill-card" :class="{ 'is-refreshing': loading }">
                <div class="metric-pill-strip" role="tablist" aria-label="Staff sales performance metrics">
                    <template v-for="tile in statTiles" :key="tile.key">
                        <button
                            v-if="tile.chartable"
                            type="button"
                            role="tab"
                            class="metric-pill-item is-clickable"
                            :class="{ 'is-active': selectedMetric === tile.key }"
                            :style="{ '--metric-accent': tile.color }"
                            :aria-selected="selectedMetric === tile.key"
                            :title="tile.tooltip"
                            @click="selectedMetric = tile.key"
                        >
                            <span class="metric-pill-icon" aria-hidden="true"><Icon :icon="tile.icon" /></span>
                            <span class="metric-pill-value">{{ tile.value }}</span>
                            <span class="metric-pill-label">{{ tile.label }}</span>
                        </button>
                        <div
                            v-else
                            class="metric-pill-item"
                            :title="tile.tooltip"
                        >
                            <span class="metric-pill-icon" aria-hidden="true"><Icon :icon="tile.icon" /></span>
                            <div class="metric-pill-value" :class="tile.valueClass">{{ tile.value }}</div>
                            <div class="metric-pill-label">{{ tile.label }}</div>
                        </div>
                    </template>
                </div>

                <div class="metric-trend-panel">
                    <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 mb-2">
                        <div class="d-flex align-items-baseline gap-2 flex-wrap">
                            <span class="fw-semibold text-dark font-size-13">{{ activeChartMeta.title }}</span>
                            <span class="text-muted font-size-12">
                                · {{ salesTrend.bucketLabel }}<template v-if="salesTrend.rangeLabel"> · {{ salesTrend.rangeLabel }}</template>
                            </span>
                        </div>
                        <span v-if="activeChartMeta.summaryNote" class="text-muted font-size-12">
                            {{ activeChartMeta.summaryNote }}
                        </span>
                    </div>

                    <div v-if="!hasAnyTrendActivity" class="text-center py-4 text-muted font-size-13">
                        No {{ activeChartMeta.label.toLowerCase() }} recorded in these dates yet.
                    </div>
                    <TrendCompareChart
                        v-else
                        :points="salesTrend.points"
                        :name="activeChartMeta.label"
                        :compare="false"
                        :color="activeChartMeta.color"
                        :height="195"
                        :format="activeChartMeta.format"
                        :axis-format="activeChartMeta.axisFormat"
                    />
                </div>
            </div>
        </div>

        <!-- 3. TABLE SEARCH & FILTERS + RECEIPTS TABLE (AFTER STATS) -->
        <div class="border-top flex-grow-1 d-flex flex-column">
            <div class="px-3 px-md-4 py-3 border-bottom bg-white d-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar">
                <div class="search-box mb-0 me-0 flex-grow-1" style="min-width: 210px;">
                    <div class="position-relative">
                        <input
                            v-model="searchQuery"
                            type="text"
                            class="form-control bg-light rounded"
                            style="padding-right: 34px;"
                            placeholder="Search receipt #, customer, ref..."
                            spellcheck="false"
                            aria-label="Search staff sales and receipts"
                            @input="onSearchInput"
                        />
                        <i class="bx bx-search-alt search-icon fs-4"></i>
                        <i
                            v-if="searchQuery"
                            title="Clear search"
                            style="right: 12px; left: unset;"
                            class="mdi mdi-close search-icon cursor-pointer fs-4"
                            @click="clearSearch"
                        ></i>
                    </div>
                </div>

                <div class="position-relative d-flex flex-shrink-0">
                    <button
                        type="button"
                        class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        <Icon icon="ri:wallet-3-line" class="fs-5" :class="{ 'text-primary': !!paymentMethodFilter }" />
                        <span :class="{ 'text-primary': !!paymentMethodFilter }">{{ paymentMethodLabel }}</span>
                        <i class="mdi mdi-chevron-down fs-5"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 190px;">
                        <h6 class="dropdown-header">Payment Method</h6>
                        <a
                            v-for="opt in PAYMENT_METHOD_OPTIONS"
                            :key="`pm-${opt.value || 'all'}`"
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: paymentMethodFilter === opt.value }"
                            @click="paymentMethodFilter = opt.value; loadOrders(1)"
                        >
                            {{ opt.label }}
                        </a>
                    </div>
                </div>

                <div class="position-relative d-flex flex-shrink-0">
                    <button
                        type="button"
                        class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        <Icon icon="ri:restaurant-2-line" class="fs-5" :class="{ 'text-primary': !!orderTypeFilter }" />
                        <span :class="{ 'text-primary': !!orderTypeFilter }">{{ orderTypeLabel }}</span>
                        <i class="mdi mdi-chevron-down fs-5"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 185px;">
                        <h6 class="dropdown-header">Order Type</h6>
                        <a
                            v-for="opt in ORDER_TYPE_OPTIONS"
                            :key="`ot-${opt.value || 'all'}`"
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: orderTypeFilter === opt.value }"
                            @click="orderTypeFilter = opt.value; loadOrders(1)"
                        >
                            {{ opt.label }}
                        </a>
                    </div>
                </div>

                <div class="position-relative d-flex flex-shrink-0">
                    <button
                        type="button"
                        class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        <Icon icon="ri:price-tag-3-line" class="fs-5" :class="{ 'text-primary': discountFilter !== '' }" />
                        <span :class="{ 'text-primary': discountFilter !== '' }">{{ discountFilterLabel }}</span>
                        <i class="mdi mdi-chevron-down fs-5"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 195px;">
                        <h6 class="dropdown-header">Discount</h6>
                        <a
                            v-for="opt in DISCOUNT_OPTIONS"
                            :key="`dsc-${opt.value || 'all'}`"
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: discountFilter === opt.value }"
                            @click="discountFilter = opt.value; loadOrders(1)"
                        >
                            {{ opt.menuLabel }}
                        </a>
                    </div>
                </div>

                <div class="position-relative d-flex flex-shrink-0">
                    <button
                        type="button"
                        class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        <Icon icon="ri:shield-check-line" class="fs-5" :class="{ 'text-primary': activeFilter !== 'all' }" />
                        <span :class="{ 'text-primary': activeFilter !== 'all' }">{{ statusFilterLabel }}</span>
                        <i class="mdi mdi-chevron-down fs-5"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 175px;">
                        <h6 class="dropdown-header">Status</h6>
                        <a
                            v-for="opt in ORDER_FILTERS"
                            :key="opt.key"
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: activeFilter === opt.key }"
                            @click="setFilter(opt.key)"
                        >
                            {{ opt.menuLabel }}
                        </a>
                    </div>
                </div>

                <LedgerViewDropdown
                    v-model="salesViewMode"
                    :options="SALES_VIEW_OPTIONS"
                    header-label="Receipts view"
                />

                <button
                    v-if="hasActiveTableFilters"
                    type="button"
                    class="btn btn-white border text-muted"
                    @click="clearTableFilters"
                >
                    Clear
                </button>
            </div>
            <div v-if="loading" :class="salesViewMode === 'table' ? 'flex-grow-1' : 'px-3 px-md-4 py-3 flex-grow-1'">
                <StaffSalesDays
                    :orders="[]"
                    :daily="[]"
                    :loading="true"
                    :view-mode="salesViewMode"
                    :week-starts-on="weekStartsOn"
                    :reference-date="dateTo"
                />
            </div>

            <div v-else-if="loadError" class="card-body p-4 text-center flex-grow-1 d-flex flex-column align-items-center justify-content-center">
                <p class="text-danger mb-2">{{ loadError }}</p>
                <button type="button" class="btn btn-sm btn-white border" @click="loadOrders(1)">Retry</button>
            </div>

            <div v-else-if="!orders.length" class="card-body p-5 text-center text-muted flex-grow-1 d-flex flex-column align-items-center justify-content-center">
                <Icon icon="ri:bill-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                <div class="fw-semibold text-dark mb-1">
                    {{ hasActiveTableFilters ? 'No matching receipts' : 'No receipts in these dates' }}
                </div>
                <p class="small mb-0">
                    {{ hasActiveTableFilters ? 'Adjust your search or filters to inspect other receipts.' : `Sales completed or voided by ${staffName || 'this staff member'} will appear here.` }}
                </p>
                <button v-if="hasActiveTableFilters" type="button" class="btn btn-sm btn-white border mt-3" @click="clearTableFilters">
                    Clear filters
                </button>
            </div>

            <template v-else>
                <div :class="salesViewMode === 'table' ? 'flex-grow-1' : 'px-3 px-md-4 py-3 flex-grow-1'">
                    <StaffSalesDays
                        :orders="orders"
                        :daily="dailyRows"
                        :view-mode="salesViewMode"
                        :week-starts-on="weekStartsOn"
                        :reference-date="dateTo"
                        :selected-day-receipts="selectedDayReceipts"
                        :selected-day-loading="selectedDayLoading"
                        :sort-by="sortBy"
                        :sort-order="sortOrder"
                        :last-page="meta.last_page || 1"
                        :total-count="meta.total || orders.length"
                        :period-summary="summary"
                        @select-day="onCalendarDaySelected"
                        @open-receipt="openReceipt($event, null)"
                        @reprint-receipt="openReceipt($event, 'print')"
                        @pdf-receipt="openReceipt($event, 'pdf')"
                        @sort="toggleSort"
                    />
                </div>

                <div
                    v-if="salesViewMode !== 'table'"
                    class="px-3 px-md-4 py-2 bg-light border-top d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-13"
                >
                    <span class="fw-semibold text-dark">
                        Totals ({{ summary?.total_receipts ?? meta.total ?? orders.length }}
                        {{ (summary?.total_receipts ?? meta.total ?? orders.length) === 1 ? 'receipt' : 'receipts' }}
                        · {{ summary?.items_sold ?? salesTotals.itemsQty }} items<template v-if="Number(summary?.total_discount_amount || 0) > 0"> · Disc -{{ formatKES(summary.total_discount_amount) }}</template>)
                    </span>
                    <span class="d-inline-flex flex-wrap align-items-center gap-3 ledger-day-num">
                        <span v-if="isPaginatedSalesView && (meta.last_page || 1) > 1" class="text-muted">
                            This page: <strong class="fw-semibold text-dark">{{ formatKES(salesTotals.totalAmount) }}</strong>
                        </span>
                        <span class="text-dark">
                            Period sales: <strong class="fw-bold">{{ formatKES(summary?.total_sales_value ?? salesTotals.totalAmount) }}</strong>
                        </span>
                    </span>
                </div>

                <div class="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <small class="text-muted">
                        <template v-if="isPaginatedSalesView">
                            <template v-if="salesViewMode === 'table' && (meta.last_page || 1) > 1">
                                Page <strong class="text-dark">{{ page }}</strong> of <strong class="text-dark">{{ meta.last_page }}</strong>
                            </template>
                            <template v-else>
                                Showing {{ orders.length }} of {{ meta.total || orders.length }} receipts
                            </template>
                        </template>
                        <template v-else>
                            Covering all {{ summary?.total_receipts ?? meta.total ?? orders.length }} receipts in selected dates
                        </template>
                    </small>
                    <div v-if="isPaginatedSalesView && (meta.last_page || 1) > 1" class="btn-group btn-group-sm">
                        <button type="button" class="btn btn-white border" :disabled="page <= 1" @click="loadOrders(page - 1)">Previous</button>
                        <button type="button" class="btn btn-white border" :disabled="page >= meta.last_page" @click="loadOrders(page + 1)">Next</button>
                    </div>
                </div>
            </template>
        </div>
    </div>

    <Teleport to="body">
        <ReceiptDetailsModal
            :open="showDetailsModal"
            :order="selectedReceipt"
            :loading="isLoadingDetails"
            :error-message="detailsError"
            :is-reprint="true"
            :auto-print-mode="autoPrintMode"
            @close="closeDetailsModal"
            @retry="retrySelectedReceipt"
            @printed="onReceiptPrinted"
            @order-updated="onOrderVerificationUpdated"
            @verify-error="(msg) => showToast('error', 'Verification Failed', msg)"
        />
    </Teleport>

    <ImageToast
        :status="toastStatus"
        :title="toastTitle"
        :message="toastMessage"
        :image="toastImage"
        :imageHeight="70"
        @hide="toastStatus = null"
    />
</template>

<script setup>
// ---------------------------------------------------------------
// StaffSalesSection — receipts, discounts, voids, and payment
// confirmation flags for sales handled by a single staff user.
// ---------------------------------------------------------------
import { ref, computed, watch, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import { format, subDays } from 'date-fns'

// API
import SalesAPI from '@/api/sales'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import TrendCompareChart from '@/components/Charts/Trend.Compare.chart.vue'
import ImageToast from '@/components/ImageToast.vue'
import ReceiptDetailsModal from '@/pages/Sell/components/ReceiptDetailsModal.vue'
import LedgerViewDropdown from './LedgerViewDropdown.vue'
import StaffSalesDays from './StaffSalesDays.vue'

// Utils
import { useAuthStore } from '@/stores/auth'
import { resolveWeekStartsOn } from '@/utils/payCycles'
import { buildTrendSeries, formatShortKesAxis } from '@/utils/trendSeries'
import { dayKey } from '@/pages/ActivityLog/helpers/activityMeta'
import { formatKES } from '@/utils/currency'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const ORDER_FILTERS = [
    { key: 'all', label: 'Status', menuLabel: 'All statuses' },
    { key: 'voided', label: 'Voided', menuLabel: 'Voided' },
    { key: 'flagged', label: 'Flagged', menuLabel: 'Flagged' },
]

const PAYMENT_METHOD_OPTIONS = [
    { value: '', label: 'All methods' },
    { value: 'cash', label: 'Cash' },
    { value: 'mpesa', label: 'M-PESA' },
    { value: 'split', label: 'Split payment' },
]

const ORDER_TYPE_OPTIONS = [
    { value: '', label: 'All types' },
    { value: 'counter', label: 'Counter sale' },
    { value: 'dine_in', label: 'Dine-In' },
    { value: 'takeaway', label: 'Takeaway' },
    { value: 'delivery', label: 'Delivery' },
]

const DISCOUNT_OPTIONS = [
    { value: '', label: 'Discount', menuLabel: 'All sales' },
    { value: '1', label: 'Discounted', menuLabel: 'Discounted receipts' },
    { value: '0', label: 'Full price', menuLabel: 'Full price (no discount)' },
]

const SALES_VIEW_OPTIONS = [
    { key: 'detailed', label: 'Grouped by day', icon: 'ri:list-check-2', hint: 'Receipts grouped inside daily boxes' },
    { key: 'table', label: 'Table', icon: 'ri:table-line', hint: 'Classic multi-column receipts table' },
    { key: 'summary', label: 'Daily totals', icon: 'ri:calendar-check-line', hint: 'One combined total row per day' },
    { key: 'calendar', label: 'Calendar', icon: 'ri:calendar-2-line', hint: 'Monthly schedule showing sales per day' },
]

const SALES_CHART_CONFIG = {
    sales: {
        label: 'Total sales',
        title: 'Total sales value over time',
        field: 'sales_value_kes',
        color: '#1976f3',
        format: (n) => formatKES(n || 0),
        axisFormat: formatShortKesAxis,
    },
    receipts: {
        label: 'Receipts handled',
        title: 'Receipts handled over time',
        field: 'receipts_count',
        color: '#0d9488',
        format: (n) => `${Math.round(n || 0).toLocaleString('en-KE')} ${Math.round(n || 0) === 1 ? 'receipt' : 'receipts'}`,
        axisFormat: (n) => Math.round(n || 0).toLocaleString('en-KE'),
    },
    items: {
        label: 'Items sold',
        title: 'Items & services sold over time',
        field: 'items_sold',
        color: '#4f46e5',
        format: (n) => `${Math.round(n || 0).toLocaleString('en-KE')} items`,
        axisFormat: (n) => Math.round(n || 0).toLocaleString('en-KE'),
    },
    discounts: {
        label: 'Discounts given',
        title: 'Discounts applied over time',
        field: 'discount_amount_kes',
        color: '#d97706',
        format: (n) => formatKES(n || 0),
        axisFormat: formatShortKesAxis,
    },
}

const props = defineProps({
    userId: { type: [Number, String], required: true },
    staffName: { type: String, default: '' },
})

const authStore = useAuthStore()
const weekStartsOn = computed(() => resolveWeekStartsOn(authStore.workSchedule))

const loading = ref(true)
const loadError = ref('')
const orders = ref([])
const meta = ref({ total: 0, last_page: 1, summary: null })
const page = ref(1)
const activeFilter = ref('all')
const paymentMethodFilter = ref('')
const orderTypeFilter = ref('')
const discountFilter = ref('')
const searchQuery = ref('')
const dateFrom = ref(subDays(new Date(), 29))
const dateTo = ref(new Date())
const selectedMetric = ref('sales')
const salesViewMode = ref('detailed')
const isPaginatedSalesView = computed(() => salesViewMode.value === 'detailed' || salesViewMode.value === 'table')
const calendarDayKey = ref('')
const calendarDayCache = ref({})
const selectedDayLoading = ref(false)
const sortBy = ref('created_at')
const sortOrder = ref('desc')

const hasActiveTableFilters = computed(() =>
    !!(searchQuery.value.trim() || activeFilter.value !== 'all' || paymentMethodFilter.value || orderTypeFilter.value || discountFilter.value !== ''),
)

const paymentMethodLabel = computed(() =>
    paymentMethodFilter.value
        ? (PAYMENT_METHOD_OPTIONS.find((o) => o.value === paymentMethodFilter.value)?.label || 'Payment')
        : 'Payment',
)

const orderTypeLabel = computed(() =>
    orderTypeFilter.value
        ? (ORDER_TYPE_OPTIONS.find((o) => o.value === orderTypeFilter.value)?.label || 'Order Type')
        : 'Order Type',
)

const statusFilterLabel = computed(() =>
    ORDER_FILTERS.find((o) => o.key === activeFilter.value)?.label || 'Status',
)

const discountFilterLabel = computed(() =>
    DISCOUNT_OPTIONS.find((o) => o.value === discountFilter.value)?.label || 'Discount',
)

const salesTotals = computed(() => {
    let itemsQty = 0
    let discountAmount = 0
    let discountedCount = 0
    let totalAmount = 0
    for (const o of orders.value) {
        itemsQty += Number(o.items_sum_quantity ?? o.items_count ?? (o.items?.length || 0))
        const disc = Number(o.discount_amount || 0)
        discountAmount += disc
        if (disc > 0 || Number(o.bill_discount_amount || 0) > 0) discountedCount += 1
        totalAmount += Number(o.total_amount || 0)
    }
    return {
        itemsQty: Math.round(itemsQty * 100) / 100,
        discountAmount,
        discountedCount,
        totalAmount,
    }
})

const summary = computed(() => meta.value?.summary || null)
const dailyRows = computed(() => summary.value?.daily || [])
const flaggedOrPending = computed(() =>
    Number(summary.value?.flagged_count || 0) + Number(summary.value?.pending_verification_count || 0),
)

const statTiles = computed(() => {
    const receiptsCount = Number(summary.value?.total_receipts ?? meta.value?.total ?? 0)
    const salesTotal = Number(summary.value?.total_sales_value || 0)
    const itemsSold = Number(summary.value?.items_sold ?? 0)
    const discountTotal = Number(summary.value?.total_discount_amount || 0)
    const attentionCount = flaggedOrPending.value
    return [
        {
            key: 'sales',
            chartable: true,
            label: 'Total sales',
            icon: 'ri:cash-line',
            color: SALES_CHART_CONFIG.sales.color,
            value: formatKES(salesTotal, { decimals: 0 }),
            tooltip: 'Click to view total sales value over time',
        },
        {
            key: 'receipts',
            chartable: true,
            label: 'Receipts handled',
            icon: 'ri:bill-line',
            color: SALES_CHART_CONFIG.receipts.color,
            value: receiptsCount.toLocaleString('en-KE'),
            tooltip: 'Click to view receipts handled per day',
        },
        {
            key: 'items',
            chartable: true,
            label: 'Items sold',
            icon: 'ri:shopping-bag-3-line',
            color: SALES_CHART_CONFIG.items.color,
            value: Math.round(itemsSold).toLocaleString('en-KE'),
            tooltip: 'Click to view units and services sold over time',
        },
        {
            key: 'discounts',
            chartable: true,
            label: 'Discounts given',
            icon: 'ri:price-tag-3-line',
            color: SALES_CHART_CONFIG.discounts.color,
            value: formatKES(discountTotal, { decimals: 0 }),
            tooltip: 'Click to view discount totals over time',
        },
        {
            key: 'attention',
            chartable: false,
            label: attentionCount > 0 ? 'Needs manager check' : 'Payment checks',
            icon: attentionCount > 0 ? 'ri:alert-line' : 'ri:shield-check-line',
            value: attentionCount > 0 ? String(attentionCount) : 'All clear',
            valueClass: attentionCount > 0 ? 'text-warning' : 'text-success',
            tooltip: attentionCount > 0
                ? `${attentionCount} receipts flagged or pending M-PESA confirmation`
                : 'No flagged or unverified receipts in these dates',
        },
    ]
})

const salesTrend = computed(() => {
    const cfg = SALES_CHART_CONFIG[selectedMetric.value] || SALES_CHART_CONFIG.sales
    return buildTrendSeries({
        daily: dailyRows.value,
        from: dateFrom.value,
        to: dateTo.value,
        field: cfg.field,
    })
})

const hasAnyTrendActivity = computed(() =>
    dailyRows.value.some((d) => Number(d?.receipts_count || 0) > 0 || Number(d?.sales_value_kes || 0) > 0),
)

const activeChartMeta = computed(() => {
    const cfg = SALES_CHART_CONFIG[selectedMetric.value] || SALES_CHART_CONFIG.sales
    const s = summary.value || {}
    let summaryNote = ''

    if (selectedMetric.value === 'sales') {
        const cash = Number(s.cash_amount || 0)
        const mpesa = Number(s.mpesa_amount || 0)
        if (cash > 0 || mpesa > 0) {
            summaryNote = `Cash ${formatKES(cash, { decimals: 0 })} · M-PESA ${formatKES(mpesa, { decimals: 0 })}`
        }
    } else if (selectedMetric.value === 'receipts') {
        const activeDays = dailyRows.value.filter((d) => Number(d?.receipts_count || 0) > 0).length
        summaryNote = activeDays > 0 ? `Across ${activeDays} active ${activeDays === 1 ? 'day' : 'days'}` : ''
    } else if (selectedMetric.value === 'items') {
        const receipts = Number(s.total_receipts || 0)
        const items = Number(s.items_sold || 0)
        if (receipts > 0 && items > 0) {
            summaryNote = `Avg ${(items / receipts).toFixed(1)} items / receipt`
        }
    } else if (selectedMetric.value === 'discounts') {
        const discountedDays = dailyRows.value.filter((d) => Number(d?.discounted_count || 0) > 0).length
        summaryNote = discountedDays > 0 ? `Applied on ${discountedDays} ${discountedDays === 1 ? 'day' : 'days'}` : ''
    }

    return { ...cfg, summaryNote }
})

function buildQueryParams(overrides = {}) {
    const params = {
        cashier_id: props.userId,
        sort_by: sortBy.value,
        sort_order: sortOrder.value,
        ...overrides,
    }
    if (activeFilter.value === 'voided') params.status = 'voided'
    if (activeFilter.value === 'flagged') params.verification_status = 'flagged'
    if (paymentMethodFilter.value) params.payment_method = paymentMethodFilter.value
    if (orderTypeFilter.value) params.order_type = orderTypeFilter.value
    if (discountFilter.value !== '') params.discounted = discountFilter.value
    if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
    if (!params.from && dateFrom.value) params.from = format(dateFrom.value, 'yyyy-MM-dd')
    if (!params.to && dateTo.value) params.to = format(dateTo.value, 'yyyy-MM-dd')
    return params
}

async function loadOrders(targetPage = 1) {
    if (!props.userId) return
    page.value = targetPage
    loading.value = true
    loadError.value = ''
    calendarDayCache.value = {}
    try {
        const params = buildQueryParams({
            page: targetPage,
            per_page: 20,
            include_daily: 1,
        })

        const { data } = await SalesAPI.list(params)
        orders.value = data.data || []
        meta.value = data.meta || { total: orders.value.length, last_page: 1, summary: null }
        if (calendarDayKey.value) {
            onCalendarDaySelected(calendarDayKey.value)
        }
    } catch (err) {
        console.error('Error fetching staff receipts:', err)
        loadError.value = err.response?.data?.message || 'Could not load receipts for this staff member.'
    } finally {
        loading.value = false
    }
}

const selectedDayReceipts = computed(() => {
    const key = calendarDayKey.value
    if (!key) return []
    if (Array.isArray(calendarDayCache.value[key])) return calendarDayCache.value[key]
    if ((meta.value?.last_page || 1) <= 1) {
        return orders.value.filter(
            (o) => o?.created_at && Number.isFinite(Date.parse(o.created_at)) && dayKey(o.created_at) === key,
        )
    }
    return []
})

async function onCalendarDaySelected(dayIso) {
    calendarDayKey.value = dayIso || ''
    if (!dayIso || !props.userId) return
    if ((meta.value?.last_page || 1) <= 1) return
    if (Array.isArray(calendarDayCache.value[dayIso])) return

    const summaryRow = dailyRows.value.find((d) => d.date === dayIso)
    if (!summaryRow || Number(summaryRow.receipts_count || 0) === 0) {
        calendarDayCache.value = { ...calendarDayCache.value, [dayIso]: [] }
        return
    }

    selectedDayLoading.value = true
    try {
        const params = buildQueryParams({
            from: dayIso,
            to: dayIso,
            page: 1,
            per_page: 100,
        })
        const { data } = await SalesAPI.list(params)
        calendarDayCache.value = { ...calendarDayCache.value, [dayIso]: data.data || [] }
    } catch (err) {
        console.error('Error fetching day receipts:', err)
    } finally {
        selectedDayLoading.value = false
    }
}

function setFilter(key) {
    activeFilter.value = key
    loadOrders(1)
}

function toggleSort(col) {
    if (sortBy.value === col) {
        sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    } else {
        sortBy.value = col
        sortOrder.value = col === 'order_number' ? 'asc' : 'desc'
    }
    loadOrders(1)
}

// Receipt Details Modal + Notifications
const showDetailsModal = ref(false)
const selectedReceiptId = ref(null)
const selectedReceipt = ref(null)
const autoPrintMode = ref(null)
const isLoadingDetails = ref(false)
const detailsError = ref('')

const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
const toastImage = ref(null)

function showToast(status, title, message) {
    toastStatus.value = status
    toastTitle.value = title
    toastMessage.value = message
    toastImage.value = status === 'error' ? errorImage : successImage
}

async function openReceipt(order, printMode = null) {
    if (!order?.id) return
    selectedReceiptId.value = order.id
    selectedReceipt.value = order
    autoPrintMode.value = printMode
    detailsError.value = ''
    showDetailsModal.value = true
    await fetchReceiptDetails(order.id)
}

async function fetchReceiptDetails(orderId) {
    isLoadingDetails.value = true
    detailsError.value = ''
    try {
        const { data } = await SalesAPI.get(orderId)
        selectedReceipt.value = data?.order || data?.data || selectedReceipt.value
    } catch (err) {
        console.error('Error fetching receipt details:', err)
        detailsError.value = err.response?.data?.message || 'Could not load full receipt details.'
    } finally {
        isLoadingDetails.value = false
    }
}

function retrySelectedReceipt() {
    if (selectedReceiptId.value) fetchReceiptDetails(selectedReceiptId.value)
}

function closeDetailsModal() {
    showDetailsModal.value = false
    autoPrintMode.value = null
}

function onReceiptPrinted({ order, format: printFmt }) {
    autoPrintMode.value = null
    const label = printFmt === 'pdf'
        ? 'PDF export'
        : (printFmt === 'a4' ? 'A4 print' : `${String(printFmt || '').replace('thermal_', '')}mm thermal print`)
    showToast('success', 'Receipt Ready', `${order.order_number} sent to ${label}.`)
}

function onOrderVerificationUpdated({ order, action }) {
    selectedReceipt.value = order
    const idx = orders.value.findIndex((r) => r.id === order.id)
    if (idx !== -1) {
        orders.value[idx] = { ...orders.value[idx], ...order }
    }
    showToast(
        action === 'verify' ? 'success' : 'error',
        action === 'verify' ? 'Payment Verified' : 'Payment Flagged',
        action === 'verify'
            ? `Payment on ${order.order_number} marked as verified.`
            : `Payment on ${order.order_number} flagged for review.`,
    )
    loadOrders(page.value)
}

let searchTimer = null
function onSearchInput() {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => loadOrders(1), 350)
}

function clearSearch() {
    clearTimeout(searchTimer)
    searchQuery.value = ''
    loadOrders(1)
}

function clearTableFilters() {
    clearTimeout(searchTimer)
    searchQuery.value = ''
    activeFilter.value = 'all'
    paymentMethodFilter.value = ''
    orderTypeFilter.value = ''
    discountFilter.value = ''
    loadOrders(1)
}

let dateTimer = null
watch([dateFrom, dateTo], () => {
    clearTimeout(dateTimer)
    dateTimer = setTimeout(() => loadOrders(1), 50)
})

watch(() => props.userId, () => loadOrders(1))
onMounted(() => loadOrders(1))
</script>
