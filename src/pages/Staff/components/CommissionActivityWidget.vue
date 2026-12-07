<template>
    <div class="commission-profile-widget">
        <!-- Representative loading skeleton matching every visual section -->
        <div v-if="loading && !metrics">
            <!-- 1. Optional Hero -->
            <div v-if="showHero" class="text-center mb-4 d-flex flex-column align-items-center">
                <SkeletonLoader width="72px" height="72px" custom-radius="50%" class="mb-3" />
                <SkeletonLoader width="165px" height="20px" custom-radius="6px" class="mb-2" />
                <SkeletonLoader width="215px" height="12px" custom-radius="4px" />
            </div>

            <!-- 2. 5-Stat Interactive Strip + Line Graph Skeleton -->
            <div class="metric-pill-card mx-auto mb-4">
                <div class="metric-pill-strip">
                    <div v-for="n in 5" :key="`mps-${n}`" class="metric-pill-item d-flex flex-column align-items-center">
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

            <!-- 3. Commission Activity Dot-Matrix Skeleton -->
            <div class="mb-4">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                    <SkeletonLoader width="138px" height="15px" custom-radius="4px" />
                    <div class="d-flex align-items-center gap-3">
                        <SkeletonLoader v-for="w in ['38px', '48px', '68px']" :key="w" :width="w" height="13px" custom-radius="4px" />
                    </div>
                </div>
                <div class="activity-panel">
                    <div class="dot-matrix-layout">
                        <div class="dot-weekdays" aria-hidden="true">
                            <div v-for="d in WEEKDAY_ROWS" :key="`skwd-${d.row}`" class="dot-weekday-slot">
                                <SkeletonLoader
                                    v-if="d.short"
                                    width="22px"
                                    height="9px"
                                    custom-radius="3px"
                                />
                            </div>
                        </div>
                        <div class="dot-grid-scroll">
                            <div class="dot-grid-inner">
                                <div class="dot-columns">
                                    <div v-for="c in 52" :key="`dc-${c}`" class="dot-col">
                                        <span
                                            v-for="r in 7"
                                            :key="`dr-${r}`"
                                            class="activity-dot"
                                            style="background-color: #e6e9ef; cursor: default;"
                                        ></span>
                                    </div>
                                </div>
                                <div class="d-flex justify-content-between align-items-center mt-2">
                                    <SkeletonLoader v-for="m in 12" :key="`ms-${m}`" width="24px" height="10px" custom-radius="4px" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 4. Top Services Horizontal Bar Chart Skeleton -->
            <div class="mb-4">
                <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                    <SkeletonLoader width="94px" height="15px" custom-radius="4px" />
                    <SkeletonLoader width="176px" height="11px" custom-radius="4px" />
                </div>
                <div class="activity-panel">
                    <div class="d-flex flex-column gap-3 py-2">
                        <div
                            v-for="(barW, idx) in ['84%', '60%', '42%', '24%']"
                            :key="`tbs-${idx}`"
                            class="d-flex align-items-center gap-3"
                        >
                            <SkeletonLoader width="110px" height="12px" custom-radius="4px" class="flex-shrink-0" />
                            <div class="flex-grow-1">
                                <SkeletonLoader :width="barW" height="22px" custom-radius="4px" />
                            </div>
                        </div>
                    </div>
                    <div class="d-flex justify-content-between pt-2 ps-5">
                        <SkeletonLoader v-for="t in 5" :key="`xsk-${t}`" width="42px" height="10px" custom-radius="4px" />
                    </div>
                </div>
            </div>

            <!-- 5. Minimized Rate Card Bar Skeleton -->
            <div class="showcase-panel rounded-3 px-3 py-2 d-flex align-items-center justify-content-between gap-2">
                <div class="d-flex align-items-center gap-2">
                    <SkeletonLoader width="142px" height="14px" custom-radius="4px" />
                    <SkeletonLoader width="76px" height="18px" custom-radius="4px" />
                </div>
                <SkeletonLoader width="88px" height="26px" custom-radius="999px" />
            </div>
        </div>

        <template v-else>
            <!-- 1. Centered Identity Header (optional when hosted inside Google-style left-rail profile) -->
            <div v-if="showHero" class="text-center mb-4">
                <div class="profile-hero-avatar mx-auto mb-3">
                    <img
                        v-if="profile?.photoUrl"
                        :src="profile.photoUrl"
                        :alt="profile.name"
                        class="rounded-circle object-fit-cover w-100 h-100"
                    />
                    <span
                        v-else
                        class="avatar-title rounded-circle text-white fw-semibold font-size-22"
                        style="background-color: #e4573d;"
                    >
                        {{ initialsOf(profile?.name || '') }}
                    </span>
                </div>
                <h4 class="fw-bold text-dark mb-1">{{ profile?.name || 'Service Provider' }}</h4>
                <p class="text-muted font-size-13 mb-0">
                    <span v-if="handleSlug">@{{ handleSlug }}</span>
                    <template v-if="profile?.branchName"> · {{ profile.branchName }}</template>
                    <template v-if="profile?.phone"> · {{ profile.phone }}</template>
                </p>
            </div>

            <!-- 2. Clickable Stats Strip + Meta-Style Smooth Line Graph (centered solid-black icons) -->
            <div class="metric-pill-card mx-auto mb-4" :class="{ 'is-refreshing': loading }">
                <div class="metric-pill-strip" role="tablist" aria-label="Commission performance metrics">
                    <template v-for="tile in statTiles" :key="tile.key">
                        <button
                            v-if="tile.chartable"
                            type="button"
                            role="tab"
                            class="metric-pill-item is-clickable"
                            :class="{ 'is-active': selectedMetric === tile.key }"
                            :style="{ '--metric-accent': tile.color }"
                            :aria-selected="selectedMetric === tile.key"
                            :title="tile.tooltip || `Show ${tile.label.toLowerCase()} trend`"
                            @click="selectedMetric = tile.key"
                        >
                            <span class="metric-pill-icon" aria-hidden="true"><Icon :icon="tile.icon" /></span>
                            <span class="metric-pill-value">{{ tile.value }}</span>
                            <span class="metric-pill-label">{{ tile.label }}</span>
                        </button>
                        <div
                            v-else
                            class="metric-pill-item"
                            :title="tile.tooltip || tile.label"
                        >
                            <span class="metric-pill-icon" aria-hidden="true"><Icon :icon="tile.icon" /></span>
                            <div class="metric-pill-value">{{ tile.value }}</div>
                            <div class="metric-pill-label">{{ tile.label }}</div>
                        </div>
                    </template>
                </div>

                <div class="metric-trend-panel">
                    <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 mb-2">
                        <div class="d-flex align-items-baseline gap-2 flex-wrap">
                            <span class="fw-semibold text-dark font-size-13">{{ activeChartMeta.title }}</span>
                            <span class="text-muted font-size-12">
                                · {{ trendBucketLabel }}<template v-if="rangeSubtitle"> · {{ rangeSubtitle }}</template>
                            </span>
                        </div>
                        <span v-if="activeChartMeta.summaryNote" class="text-muted font-size-12">
                            {{ activeChartMeta.summaryNote }}
                        </span>
                    </div>

                    <div v-if="!hasAnyTrendActivity" class="text-center py-4 text-muted font-size-13">
                        No {{ activeChartMeta.label.toLowerCase() }} recorded in this date window yet.
                    </div>
                    <TrendCompareChart
                        v-else
                        :points="trendPoints"
                        :name="activeChartMeta.label"
                        :compare="false"
                        :color="activeChartMeta.color"
                        :height="195"
                        :format="activeChartMeta.format"
                        :axis-format="activeChartMeta.axisFormat"
                    />
                </div>
            </div>

            <!-- 3. Commission Activity Dot Matrix (earned activity before rate card) -->
            <div class="mb-4">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <h6 class="fw-semibold text-dark mb-0">Commission activity</h6>
                        <span v-if="hoveredNote" class="badge bg-light border font-size-11 fw-semibold" style="color: #000000;">
                            {{ hoveredNote }}
                        </span>
                    </div>

                    <div class="d-flex align-items-center gap-3 font-size-13">
                        <button
                            v-for="m in ['daily', 'weekly', 'cumulative']"
                            :key="m"
                            type="button"
                            class="activity-mode-btn"
                            :class="{ 'is-active': activityMode === m }"
                            @click="activityMode = m; clearHover()"
                        >
                            {{ m.charAt(0).toUpperCase() + m.slice(1) }}
                        </button>
                    </div>
                </div>

                <div ref="activityPanelRef" class="activity-panel position-relative" @mouseleave="clearHover">
                    <!-- Floating date/quantity label on dot (Daily) or column (Weekly) hover -->
                    <div
                        v-if="hoverPopover"
                        class="activity-hover-label"
                        :style="{ left: `${hoverPopover.left}px`, top: `${hoverPopover.top}px` }"
                        role="status"
                    >
                        <div class="activity-hover-title">{{ hoverPopover.primary }}</div>
                        <div class="activity-hover-sub">{{ hoverPopover.secondary }}</div>
                    </div>

                    <!-- CUMULATIVE CURVE -->
                    <div v-if="activityMode === 'cumulative'">
                        <div class="d-flex justify-content-between align-items-baseline mb-2 font-size-12 text-muted">
                            <span>Running commission earned ({{ metrics?.from || '' }} to {{ metrics?.to || '' }})</span>
                            <strong class="text-dark">{{ formatKES(metrics?.total_commission_kes || 0) }} total</strong>
                        </div>
                        <div v-if="!daily.length" class="text-center py-3 text-muted font-size-13">
                            No completed service commissions recorded in this window yet.
                        </div>
                        <svg v-else viewBox="0 0 720 115" class="w-100" style="height: 115px; overflow: visible;" role="img" aria-label="Cumulative commission earned">
                            <defs>
                                <linearGradient id="commAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stop-color="#1976f3" stop-opacity="0.20" />
                                    <stop offset="100%" stop-color="#1976f3" stop-opacity="0.01" />
                                </linearGradient>
                            </defs>
                            <path :d="cumulativeAreaPath" fill="url(#commAreaGrad)" />
                            <path :d="cumulativeLinePath" fill="none" stroke="#1976f3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                            <circle
                                v-for="(pt, idx) in cumulativePoints"
                                :key="idx"
                                :cx="pt.x"
                                :cy="pt.y"
                                r="3"
                                fill="#1976f3"
                                class="cursor-pointer"
                                @mouseenter="hoveredNote = `${pt.date} · Total ${formatKES(pt.cum)}`"
                            />
                        </svg>
                    </div>

                    <!-- DAILY OR WEEKLY DOT MATRIX (GitHub-style pinned weekday axis + responsive first letters) -->
                    <div v-else class="dot-matrix-layout">
                        <div class="dot-weekdays" aria-hidden="true">
                            <div
                                v-for="wd in WEEKDAY_ROWS"
                                :key="`wd-${wd.row}`"
                                class="dot-weekday-slot"
                                :title="wd.full || undefined"
                            >
                                <template v-if="wd.short">
                                    <span class="dot-weekday-short">{{ wd.short }}</span>
                                    <span class="dot-weekday-letter">{{ wd.letter }}</span>
                                </template>
                            </div>
                        </div>
                        <div class="dot-grid-scroll">
                            <div class="dot-grid-inner">
                                <div class="dot-columns">
                                    <div
                                        v-for="(col, wIdx) in weekColumns"
                                        :key="`wk-${wIdx}`"
                                        class="dot-col"
                                        :class="{
                                            'is-weekly': activityMode === 'weekly',
                                            'is-col-selected': activityMode === 'weekly' && hoveredColIdx === wIdx,
                                        }"
                                        @mouseenter="activityMode === 'weekly' ? onWeekHover($event, col, wIdx) : null"
                                    >
                                        <span
                                            v-for="(cell, rIdx) in col.cells"
                                            :key="`c-${wIdx}-${rIdx}`"
                                            class="activity-dot"
                                            :class="{ 'is-daily': activityMode === 'daily' }"
                                            :style="{ backgroundColor: cell.color }"
                                            @mouseenter="activityMode === 'daily' ? onDotHover($event, cell) : null"
                                        ></span>
                                    </div>
                                </div>
                                <div class="dot-months mt-2">
                                    <span
                                        v-for="lbl in monthLabels"
                                        :key="`ml-${lbl.colIndex}-${lbl.text}`"
                                        class="dot-month-label"
                                        :style="{ left: `${(lbl.colIndex / Math.max(weekColumns.length, 1)) * 100}%` }"
                                    >{{ lbl.text }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 4. Distribution by Services (Top 5 & Others Highcharts bar chart) -->
            <div v-if="distributionItems.length" class="mb-4">
                <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                    <h6 class="fw-semibold text-dark mb-0">Top services</h6>
                    <small class="text-muted">Distribution by service (Top 5 &amp; others)</small>
                </div>
                <div class="activity-panel">
                    <DistributionBarChart
                        :items="distributionItems"
                        value-label="Commission earned"
                    />
                </div>
            </div>

            <!-- 5. Compact / Minimizable Rate Card (Agreed Services & Cuts) -->
            <div>
                <div class="showcase-panel rounded-3 px-3 py-2">
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                        <div class="d-flex align-items-center gap-2 flex-wrap min-w-0">
                            <h6 class="fw-semibold text-dark mb-0 font-size-13">Agreed services &amp; cuts</h6>
                            <span class="badge bg-white border text-muted font-size-11 fw-medium">
                                <template v-if="!services.length">Default rates</template>
                                <template v-else>
                                    {{ services.length }} {{ services.length === 1 ? 'service' : 'services' }}
                                    <template v-if="customRateCount"> · {{ customRateCount }} custom</template>
                                </template>
                            </span>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <button
                                v-if="canManageRates"
                                type="button"
                                class="btn btn-link btn-sm text-decoration-none p-0 fw-medium"
                                @click="emit('assign-service')"
                            >
                                + Assign rate
                            </button>
                            <button
                                type="button"
                                class="btn btn-sm btn-white border rounded-pill px-2 d-inline-flex align-items-center gap-1 rate-toggle-btn"
                                :aria-expanded="rateCardOpen"
                                @click="rateCardOpen = !rateCardOpen"
                            >
                                <span>{{ rateCardOpen ? 'Minimize' : 'Show rates' }}</span>
                                <Icon
                                    icon="ri:arrow-down-s-line"
                                    class="rate-toggle-chevron"
                                    :class="{ 'is-open': rateCardOpen }"
                                />
                            </button>
                        </div>
                    </div>

                    <div v-if="rateCardOpen" class="mt-2 pt-2 border-top" style="border-color: #e2e8f0 !important;">
                        <div v-if="!services.length" class="d-flex flex-wrap align-items-center justify-content-between gap-2 py-1">
                            <span class="text-muted font-size-12">
                                Using each service's default commission rate.
                            </span>
                            <button
                                v-if="canManageRates"
                                type="button"
                                class="btn btn-sm btn-white border rounded-pill px-3 fw-medium"
                                @click="emit('assign-service')"
                            >
                                Assign service &amp; rate
                            </button>
                        </div>

                        <div
                            v-else
                            class="showcase-grid"
                            :class="{ 'is-single': services.length === 1 }"
                        >
                            <div
                                v-for="s in services"
                                :key="s.product_id"
                                class="service-showcase-card is-compact"
                            >
                                <div class="d-flex align-items-center justify-content-between gap-2">
                                    <div class="d-flex align-items-center gap-2 min-w-0 flex-grow-1">
                                        <div class="service-thumb service-thumb-compact flex-shrink-0">
                                            <img
                                                v-if="s.image_url && !brokenImages[s.product_id]"
                                                :src="s.image_url"
                                                :alt="s.name || 'Service'"
                                                class="w-100 h-100 object-fit-cover"
                                                @error="markBroken(s.product_id)"
                                            />
                                            <Icon v-else icon="ri:scissors-2-line" class="font-size-16 text-primary" />
                                        </div>

                                        <div class="min-w-0 flex-grow-1">
                                            <div class="d-flex align-items-center gap-1 flex-wrap">
                                                <span class="fw-semibold text-dark text-truncate font-size-13">{{ s.name || 'Service' }}</span>
                                                <span
                                                    class="badge font-size-10 fw-semibold rounded-1 px-1 py-0 flex-shrink-0"
                                                    :style="productTagStyle(s.commission?.source === 'override' ? PRODUCT_TAG_TONES.blue : PRODUCT_TAG_TONES.slate)"
                                                >
                                                    {{ s.commission?.source === 'override' ? 'Custom' : 'Default' }}
                                                </span>
                                            </div>
                                            <div class="d-flex align-items-baseline gap-2 flex-wrap font-size-12">
                                                <span class="fw-bold text-primary">{{ formatRuleLabel(s.commission) }}</span>
                                                <small v-if="s.selling_price != null" class="text-muted">
                                                    · Price {{ formatKES(s.selling_price, { decimals: 0 }) }}
                                                </small>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        v-if="canManageRates"
                                        type="button"
                                        class="btn btn-sm btn-white border rounded-pill px-2 flex-shrink-0"
                                        @click="emit('edit-rate', s)"
                                    >
                                        Edit
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </template>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// CommissionActivityWidget — clean profile hero, horizontal stat strip,
// agreed-services showcase, and Daily/Weekly/Cumulative dot activity matrix.
// ---------------------------------------------------------------
import { ref, reactive, computed } from 'vue'
import { Icon } from '@iconify/vue'
import { subDays, format, addDays, startOfWeek } from 'date-fns'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import TrendCompareChart from '@/components/Charts/Trend.Compare.chart.vue'
import DistributionBarChart from '@/components/Charts/Distribution.Bar.chart.vue'
import { formatKES } from '@/utils/currency'
import { buildTrendSeries, formatShortKesAxis } from '@/utils/trendSeries'
import { initialsOf } from '../helpers/staffMeta'
import { formatRuleLabel } from '../helpers/commissionMeta'
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta'

const props = defineProps({
    profile: { type: Object, default: null },
    metrics: { type: Object, default: null },
    services: { type: Array, default: () => [] },
    daily: { type: Array, default: () => [] },
    topServices: { type: Array, default: () => [] },
    serviceDistribution: { type: Array, default: null },
    loading: { type: Boolean, default: false },
    canManageRates: { type: Boolean, default: false },
    defaultMode: { type: String, default: 'weekly' },
    showHero: { type: Boolean, default: true },
})

const emit = defineEmits(['edit-rate', 'assign-service'])

const activityMode = ref(['daily', 'weekly', 'cumulative'].includes(props.defaultMode) ? props.defaultMode : 'weekly')
const selectedMetric = ref('commission')
const hoveredNote = ref('')
const activityPanelRef = ref(null)
const hoveredColIdx = ref(null)
const hoverPopover = ref(null)
const rateCardOpen = ref(false)
const brokenImages = reactive({})

const customRateCount = computed(() =>
    (props.services || []).filter((s) => s.commission?.source === 'override').length,
)

function clearHover() {
    hoveredNote.value = ''
    hoveredColIdx.value = null
    hoverPopover.value = null
}

function positionPopover(targetEl, primary, secondary) {
    const panelEl = activityPanelRef.value
    if (!panelEl || !targetEl) return
    const pRect = panelEl.getBoundingClientRect()
    const tRect = targetEl.getBoundingClientRect()
    const rawLeft = tRect.left - pRect.left + tRect.width / 2
    const left = Math.max(84, Math.min(pRect.width - 84, rawLeft))
    const top = Math.max(4, tRect.top - pRect.top - 6)
    hoverPopover.value = { left: Math.round(left), top: Math.round(top), primary, secondary }
}

function onWeekHover(event, col, wIdx) {
    hoveredColIdx.value = wIdx
    hoveredNote.value = col.weekTooltip
    positionPopover(event.currentTarget, col.weekRange, col.weekQtyLabel)
}

function onDotHover(event, cell) {
    hoveredColIdx.value = null
    hoveredNote.value = cell.title
    positionPopover(event.currentTarget, cell.dateLabel, cell.qtyLabel)
}

function markBroken(key) {
    brokenImages[key] = true
}

const handleSlug = computed(() => {
    const raw = props.profile?.jobTitle || props.profile?.roleLabel || ''
    return String(raw).trim().toLowerCase().replace(/\s+/g, '')
})

const dailyMap = computed(() => {
    const m = new Map()
    for (const d of props.daily || []) m.set(d.date, d)
    return m
})

const CHART_METRIC_CONFIG = {
    commission: {
        label: 'Total commission',
        title: 'Total commission over time',
        field: 'commission_kes',
        color: '#1976f3',
        format: (n) => formatKES(n || 0),
        axisFormat: formatShortKesAxis,
    },
    customers: {
        label: 'Customers served',
        title: 'Customers served over time',
        field: 'customers_count',
        color: '#0d9488',
        format: (n) => `${Math.round(n || 0).toLocaleString('en-KE')} ${Math.round(n || 0) === 1 ? 'customer' : 'customers'}`,
        axisFormat: (n) => Math.round(n || 0).toLocaleString('en-KE'),
    },
    services: {
        label: 'Services done',
        title: 'Services completed over time',
        field: 'jobs_count',
        color: '#4f46e5',
        format: (n) => `${Math.round(n || 0).toLocaleString('en-KE')} ${Math.round(n || 0) === 1 ? 'service' : 'services'}`,
        axisFormat: (n) => Math.round(n || 0).toLocaleString('en-KE'),
    },
    sales: {
        label: 'Service sales',
        title: 'Service sales value over time',
        field: 'sales_value_kes',
        color: '#0284c7',
        format: (n) => formatKES(n || 0),
        axisFormat: formatShortKesAxis,
    },
}

const statTiles = computed(() => {
    const m = props.metrics || {}
    const curStreak = Number(m.current_streak_days ?? 0)
    const bestStreak = Number(m.longest_streak_days ?? 0)
    const custCount = Number(m.customers_count ?? 0)
    const srvCount = Number(m.services_count ?? 0)
    const peakDate = m.peak_day_date || ''

    return [
        {
            key: 'commission',
            chartable: true,
            label: 'Total commission',
            icon: 'ri:wallet-3-line',
            color: CHART_METRIC_CONFIG.commission.color,
            value: formatKES(m.total_commission_kes || 0, { decimals: 0 }),
            tooltip: peakDate
                ? `Click to view commission trend (Peak ${formatKES(m.peak_day_kes || 0, { decimals: 0 })} on ${peakDate})`
                : 'Click to view commission trend',
        },
        {
            key: 'customers',
            chartable: true,
            label: 'Customers served',
            icon: 'ri:group-line',
            color: CHART_METRIC_CONFIG.customers.color,
            value: custCount.toLocaleString('en-KE'),
            tooltip: 'Click to view distinct customer orders served over time',
        },
        {
            key: 'services',
            chartable: true,
            label: 'Services done',
            icon: 'ri:scissors-2-line',
            color: CHART_METRIC_CONFIG.services.color,
            value: srvCount.toLocaleString('en-KE'),
            tooltip: 'Click to view completed service count over time',
        },
        {
            key: 'sales',
            chartable: true,
            label: 'Service sales',
            icon: 'ri:bar-chart-2-line',
            color: CHART_METRIC_CONFIG.sales.color,
            value: formatKES(m.total_sales_value_kes || 0, { decimals: 0 }),
            tooltip: 'Click to view attributed service sales value over time',
        },
        {
            key: 'streak',
            chartable: false,
            label: bestStreak > 0 ? `Active streak (best ${bestStreak}d)` : 'Active streak',
            icon: 'ri:fire-line',
            value: `${curStreak} ${curStreak === 1 ? 'day' : 'days'}`,
            tooltip: `Current streak: ${curStreak} ${curStreak === 1 ? 'day' : 'days'} · Longest streak: ${bestStreak} ${bestStreak === 1 ? 'day' : 'days'}`,
        },
    ]
})

const trendResult = computed(() => {
    const cfg = CHART_METRIC_CONFIG[selectedMetric.value] || CHART_METRIC_CONFIG.commission
    return buildTrendSeries({
        daily: props.daily || [],
        from: props.metrics?.from,
        to: props.metrics?.to,
        field: cfg.field,
    })
})

const trendBucketLabel = computed(() => trendResult.value.bucketLabel)
const rangeSubtitle = computed(() => trendResult.value.rangeLabel)
const trendPoints = computed(() => trendResult.value.points)

const hasAnyTrendActivity = computed(() =>
    (props.daily || []).some((d) => Number(d?.jobs_count || 0) > 0 || Number(d?.commission_kes || 0) > 0),
)

const activeChartMeta = computed(() => {
    const cfg = CHART_METRIC_CONFIG[selectedMetric.value] || CHART_METRIC_CONFIG.commission
    const m = props.metrics || {}
    let summaryNote = ''

    if (selectedMetric.value === 'commission') {
        const peak = Number(m.peak_day_kes || 0)
        summaryNote = peak > 0
            ? `Peak day: ${formatKES(peak, { decimals: 0 })}${m.peak_day_date ? ` (${m.peak_day_date})` : ''}`
            : ''
    } else if (selectedMetric.value === 'customers') {
        const daysCount = Number(m.active_days_count ?? (props.daily || []).length)
        summaryNote = daysCount > 0 ? `Across ${daysCount} active ${daysCount === 1 ? 'day' : 'days'}` : ''
    } else if (selectedMetric.value === 'services') {
        const avg = Number(m.avg_commission_kes || 0)
        summaryNote = avg > 0 ? `Avg ${formatKES(avg)} commission / service` : ''
    } else if (selectedMetric.value === 'sales') {
        const totalSales = Number(m.total_sales_value_kes || 0)
        const totalComm = Number(m.total_commission_kes || 0)
        const ratePct = totalSales > 0 ? Math.round((totalComm / totalSales) * 1000) / 10 : 0
        summaryNote = ratePct > 0 ? `${ratePct}% effective payout` : ''
    }

    return {
        ...cfg,
        summaryNote,
    }
})

const maxDailyComm = computed(() => {
    let max = 0
    for (const d of props.daily || []) {
        if (Number(d.commission_kes) > max) max = Number(d.commission_kes)
    }
    return max || 1
})

// Build 52 rolling weeks ending today cleanly
const weekScaffold = computed(() => {
    const today = new Date()
    const endSunday = startOfWeek(today, { weekStartsOn: 0 })
    const startSunday = subDays(endSunday, 51 * 7)
    const weeks = []
    let maxWeekComm = 0

    for (let w = 0; w < 52; w++) {
        const weekStart = addDays(startSunday, w * 7)
        const days = []
        let wkJobs = 0
        let wkComm = 0
        for (let r = 0; r < 7; r++) {
            const dt = addDays(weekStart, r)
            const iso = format(dt, 'yyyy-MM-dd')
            const entry = dailyMap.value.get(iso) || null
            if (entry) {
                wkJobs += Number(entry.jobs_count || 0)
                wkComm += Number(entry.commission_kes || 0)
            }
            days.push({
                iso,
                label: format(dt, 'EEE, d MMM yyyy'),
                future: dt > today,
                entry,
            })
        }
        if (wkComm > maxWeekComm) maxWeekComm = wkComm
        weeks.push({
            weekStart,
            weekLabel: format(weekStart, 'd MMM yyyy'),
            jobs: wkJobs,
            commission: Math.round(wkComm * 100) / 100,
            days,
        })
    }
    return { weeks, maxWeekComm: maxWeekComm || 1 }
})

function dailyColor(entry, future) {
    if (future) return '#f3f5f8'
    if (!entry || Number(entry.commission_kes) <= 0) return '#eaedf2'
    const ratio = Number(entry.commission_kes) / maxDailyComm.value
    if (ratio >= 0.75) return '#0f5ad6'
    if (ratio >= 0.45) return '#1976f3'
    if (ratio >= 0.2) return '#66a3fa'
    return '#b5d3ff'
}

const weekColumns = computed(() => {
    const { weeks } = weekScaffold.value
    return weeks.map((wk) => {
        const weekEnd = addDays(wk.weekStart, 6)
        const weekRange = `Week · ${format(wk.weekStart, 'd MMM')} – ${format(weekEnd, 'd MMM yyyy')}`
        const jobsWord = wk.jobs === 1 ? 'service' : 'services'
        const weekQtyLabel = wk.jobs > 0
            ? `${wk.jobs} ${jobsWord} · ${formatKES(wk.commission)}`
            : '0 services · KES 0.00'
        const weekTooltip = `${weekRange} · ${weekQtyLabel}`

        // Both Daily & Weekly use the same day intensity dots
        return {
            weekRange,
            weekQtyLabel,
            weekTooltip,
            cells: wk.days.map((d) => {
                const cnt = Number(d.entry?.jobs_count || 0)
                const qtyWord = cnt === 1 ? 'service' : 'services'
                const qtyLabel = cnt > 0
                    ? `${cnt} ${qtyWord} · ${formatKES(d.entry.commission_kes)}`
                    : (d.future ? 'Upcoming' : '0 services')
                return {
                    color: dailyColor(d.entry, d.future),
                    dateLabel: d.label,
                    qtyLabel,
                    title: `${d.label} · ${qtyLabel}`,
                }
            }),
        }
    })
})

const WEEKDAY_ROWS = [
    { row: 0, short: '', letter: '', full: 'Sunday' },
    { row: 1, short: 'Mon', letter: 'M', full: 'Monday' },
    { row: 2, short: '', letter: '', full: 'Tuesday' },
    { row: 3, short: 'Wed', letter: 'W', full: 'Wednesday' },
    { row: 4, short: '', letter: '', full: 'Thursday' },
    { row: 5, short: 'Fri', letter: 'F', full: 'Friday' },
    { row: 6, short: '', letter: '', full: 'Saturday' },
]

const monthLabels = computed(() => {
    const out = []
    let lastMonth = ''
    const total = weekScaffold.value.weeks.length
    weekScaffold.value.weeks.forEach((wk, idx) => {
        const m = format(wk.weekStart, 'MMM')
        if (m !== lastMonth) {
            // Skip trailing partial month too close to the right edge so text never clips
            if ((!out.length || idx - out[out.length - 1].colIndex >= 3) && total - idx >= 3) {
                out.push({ colIndex: idx, text: m })
            }
            lastMonth = m
        }
    })
    return out
})

const cumulativePoints = computed(() => {
    const sorted = (props.daily || []).slice().sort((a, b) => a.date.localeCompare(b.date))
    if (!sorted.length) return []
    const pts = []
    let running = 0
    for (const d of sorted) {
        running += Number(d.commission_kes || 0)
        pts.push({ date: d.date, cum: Math.round(running * 100) / 100 })
    }
    const maxCum = running || 1
    const n = pts.length
    return pts.map((p, i) => ({
        ...p,
        x: n === 1 ? 360 : 18 + (i / (n - 1)) * 684,
        y: 100 - (p.cum / maxCum) * 82,
    }))
})

const cumulativeLinePath = computed(() => {
    const pts = cumulativePoints.value
    if (!pts.length) return ''
    if (pts.length === 1) return `M 18 ${pts[0].y} L 702 ${pts[0].y}`
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
})

const cumulativeAreaPath = computed(() => {
    const pts = cumulativePoints.value
    if (!pts.length) return ''
    if (pts.length === 1) return `M 18 106 L 18 ${pts[0].y} L 702 ${pts[0].y} L 702 106 Z`
    const first = pts[0]
    const last = pts[pts.length - 1]
    return `${cumulativeLinePath.value} L ${last.x.toFixed(1)} 106 L ${first.x.toFixed(1)} 106 Z`
})

const distributionItems = computed(() => {
    const source = Array.isArray(props.serviceDistribution) && props.serviceDistribution.length
        ? props.serviceDistribution
        : (() => {
            const list = (props.topServices || []).slice()
            const grandTotal = list.reduce((s, r) => s + Number(r.commission_kes || 0), 0)
            const top5 = list.slice(0, 5).map((r) => ({
                ...r,
                is_others: false,
                share_pct: grandTotal > 0 ? Math.round((Number(r.commission_kes || 0) / grandTotal) * 1000) / 10 : 0,
            }))
            const rest = list.slice(5)
            if (rest.length) {
                const othersComm = rest.reduce((s, r) => s + Number(r.commission_kes || 0), 0)
                top5.push({
                    product_id: '__others__',
                    product_name: 'Others',
                    is_others: true,
                    services_count: rest.length,
                    jobs_count: rest.reduce((s, r) => s + Number(r.jobs_count || 0), 0),
                    sales_value_kes: rest.reduce((s, r) => s + Number(r.sales_value_kes || 0), 0),
                    commission_kes: Math.round(othersComm * 100) / 100,
                    share_pct: grandTotal > 0 ? Math.round((othersComm / grandTotal) * 1000) / 10 : 0,
                })
            }
            return top5
        })()

    return source.map((row) => ({
        label: row.is_others && row.services_count
            ? `Others (${row.services_count})`
            : (row.product_name || 'Service'),
        value: Number(row.commission_kes || 0),
        count: Number(row.jobs_count || 0),
        jobsCount: Number(row.jobs_count || 0),
        salesValue: Number(row.sales_value_kes || 0),
        servicesCount: Number(row.services_count || 0),
        sharePct: Number(row.share_pct ?? 0),
        isOthers: Boolean(row.is_others),
    }))
})
</script>

<style scoped>
.commission-profile-widget {
    width: 100%;
    max-width: 730px;
    margin: 0 auto;
}

.profile-hero-avatar {
    width: 72px;
    height: 72px;
}

.showcase-panel {
    background-color: #f6f7f9;
    border: 1px solid #e9edf3;
}

.showcase-grid,
.top-services-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

.showcase-grid.is-single,
.top-services-grid.is-single {
    grid-template-columns: minmax(0, 1fr);
}

@media (max-width: 639.98px) {
    .showcase-grid,
    .top-services-grid {
        grid-template-columns: minmax(0, 1fr);
    }
}

.service-showcase-card {
    background-color: #ffffff;
    border: 1px solid #e6e9ef;
    border-radius: 10px;
    padding: 12px 14px;
}

.service-showcase-card.is-compact {
    border-radius: 8px;
    padding: 8px 10px;
}

.service-thumb {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    border: 1px solid #e6e9ef;
    background-color: #eff6ff;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}

.service-thumb-compact {
    width: 34px;
    height: 34px;
    border-radius: 8px;
}

.rate-toggle-chevron {
    transition: transform 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.rate-toggle-chevron.is-open {
    transform: rotate(180deg);
}

.service-thumb-lg {
    width: 52px;
    height: 52px;
    border-radius: 14px;
}

.service-thumb-sm {
    width: 34px;
    height: 34px;
    border-radius: 8px;
}

.top-service-card {
    background-color: #ffffff;
    border: 1px solid #e6e9ef;
    border-radius: 10px;
    padding: 12px 14px;
}

.activity-panel {
    border: 1px solid #e6e9ef;
    border-radius: 12px;
    background-color: #ffffff;
    padding: 14px 16px;
}

.activity-mode-btn {
    border: none;
    background: transparent;
    padding: 2px 4px;
    color: #64748b;
    font-weight: 500;
    cursor: pointer;
}

.activity-mode-btn.is-active {
    color: #0f172a;
    font-weight: 700;
}

.dot-matrix-layout {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    container-type: inline-size;
}

.dot-weekdays {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 2px 0;
    width: 28px;
    flex-shrink: 0;
    user-select: none;
}

.dot-weekday-slot {
    height: 8px;
    line-height: 8px;
    display: flex;
    align-items: center;
    font-size: 10.5px;
    font-weight: 500;
    color: #64748b;
}

.dot-weekday-letter {
    display: none;
}

.dot-grid-scroll {
    flex: 1 1 auto;
    min-width: 0;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    touch-action: pan-x;
    padding-bottom: 2px;
}

.dot-grid-inner {
    width: 100%;
    min-width: 520px;
}

.dot-columns {
    display: grid;
    grid-template-columns: repeat(52, minmax(8px, 1fr));
    gap: 2px;
}

.dot-col {
    display: flex;
    flex-direction: column;
    gap: 3px;
    align-items: center;
    padding: 2px 0;
    border-radius: 999px;
    transition: background-color 0.12s ease, box-shadow 0.12s ease;
}

.dot-col.is-weekly {
    cursor: pointer;
}

.dot-col.is-col-selected {
    background-color: rgba(25, 118, 243, 0.11);
    box-shadow: 0 0 0 1px rgba(25, 118, 243, 0.28);
}

.dot-col.is-col-selected .activity-dot {
    transform: scale(1.08);
}

.activity-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: block;
    transition: transform 0.12s ease, box-shadow 0.12s ease;
}

@container (max-width: 540px) {
    .dot-weekdays {
        width: 12px;
    }
    .dot-weekday-short {
        display: none;
    }
    .dot-weekday-letter {
        display: inline;
        font-size: 10px;
    }
}

@media (max-width: 575.98px) {
    .dot-weekdays {
        width: 12px;
    }
    .dot-weekday-short {
        display: none;
    }
    .dot-weekday-letter {
        display: inline;
        font-size: 10px;
    }
}

.activity-dot.is-daily {
    cursor: pointer;
}

.activity-dot.is-daily:hover {
    transform: scale(1.38);
    box-shadow: 0 0 0 2px #ffffff, 0 0 0 3.5px #1976f3;
}

.activity-hover-label {
    position: absolute;
    transform: translate(-50%, -100%);
    background-color: #ffffff;
    border: 1px solid #cbd5e1;
    color: #000000;
    border-radius: 8px;
    padding: 6px 10px;
    font-size: 11.5px;
    line-height: 1.3;
    white-space: nowrap;
    pointer-events: none;
    z-index: 25;
}

.activity-hover-label::before {
    content: "";
    position: absolute;
    left: 50%;
    top: 100%;
    transform: translateX(-50%);
    border-width: 6px;
    border-style: solid;
    border-color: #cbd5e1 transparent transparent transparent;
}

.activity-hover-label::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 100%;
    transform: translateX(-50%);
    border-width: 5px;
    border-style: solid;
    border-color: #ffffff transparent transparent transparent;
}

.activity-hover-title {
    font-weight: 700;
    color: #000000;
}

.activity-hover-sub {
    color: #475569;
    font-size: 11px;
}

.dot-months {
    position: relative;
    height: 16px;
}

.dot-month-label {
    position: absolute;
    top: 0;
    font-size: 11px;
    color: #64748b;
    white-space: nowrap;
}
</style>
