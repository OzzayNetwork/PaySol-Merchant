<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                    <h4 class="mb-0 font-size-18">Commissions</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item text-muted">Reports</li>
                            <li class="breadcrumb-item active">Commissions</li>
                        </ol>
                    </div>
                </div>

                <div class="d-flex flex-wrap align-items-center gap-2 staff-dash-toolbar">
                    <PayCycleQuickBar
                        v-model:date-from="dateFrom"
                        v-model:date-to="dateTo"
                        picker-variant="header"
                    />
                    <div class="ps-segmented" role="group" aria-label="Summary display">
                        <button
                            type="button"
                            class="ps-segmented-btn"
                            :class="{ 'is-active': overviewMode === 'summary' }"
                            :aria-pressed="overviewMode === 'summary'"
                            title="Show summary stat cards"
                            @click="overviewMode = 'summary'"
                        >
                            <Icon icon="ri:layout-grid-line" />
                            <span>Stats</span>
                        </button>
                        <button
                            type="button"
                            class="ps-segmented-btn"
                            :class="{ 'is-active': overviewMode === 'chart' }"
                            :aria-pressed="overviewMode === 'chart'"
                            title="Show interactive trend chart"
                            @click="overviewMode = 'chart'"
                        >
                            <Icon icon="ri:line-chart-line" />
                            <span>Chart</span>
                        </button>
                    </div>
                    <button
                        type="button"
                        class="btn btn-white border waves-effect d-inline-flex align-items-center gap-1"
                        :disabled="loading"
                        title="Download PDF, Excel, or CSV report"
                        @click="showExportModal = true"
                    >
                        <Icon icon="ri:download-2-line" />
                        <span>Download</span>
                    </button>
                    <router-link to="/staff?tab=workers" class="btn btn-primary d-inline-flex align-items-center gap-1">
                        <Icon icon="ri:team-line" />
                        <span>Manage team</span>
                    </router-link>
                </div>
            </div>
        </div>
    </div>

    <!-- Top KPI strip (initial 4 summary cards by default, optional Trend chart toggle) -->
    <div v-if="overviewMode === 'summary'" class="row g-3 mb-3">
        <div class="col-6 col-xl-3">
            <div class="card mini-stats-wid flat-card mb-0 h-100">
                <div class="card-body">
                    <div class="d-flex align-items-center">
                        <div class="flex-grow-1 min-w-0">
                            <p class="text-muted fw-medium mb-1 text-truncate font-size-13">Total commission owed</p>
                            <template v-if="loading">
                                <SkeletonLoader type="text" width="75%" height="22px" class="my-1" />
                                <SkeletonLoader type="text" width="55%" height="11px" />
                            </template>
                            <template v-else>
                                <h4 class="mb-0 text-truncate font-size-20 fw-bold text-success ledger-day-num">{{ formatKES(summary.total_commission_kes || 0) }}</h4>
                                <div v-if="commissionDeltas.commission" class="d-flex align-items-center gap-1 mt-1" :title="commissionDeltas.commission.title">
                                    <span class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1.5 py-0.5 rounded-1 ledger-day-num" :class="commissionDeltas.commission.badgeClass">
                                        <Icon :icon="commissionDeltas.commission.icon" class="font-size-11" />
                                        <span>{{ commissionDeltas.commission.pctLabel }}</span>
                                    </span>
                                    <span class="font-size-11 text-muted text-truncate ledger-day-num">{{ commissionDeltas.commission.diffLabel }}</span>
                                </div>
                                <p class="font-size-12 mb-0 mt-1 text-muted text-truncate">{{ dateRangeLabel }}</p>
                            </template>
                        </div>
                        <span class="avatar-sm flex-shrink-0 ms-2">
                            <span class="avatar-title rounded-circle tone-chip font-size-22" style="--tone: #10b981;">
                                <Icon icon="ri:wallet-3-line" />
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-6 col-xl-3">
            <div class="card mini-stats-wid flat-card mb-0 h-100">
                <div class="card-body">
                    <div class="d-flex align-items-center">
                        <div class="flex-grow-1 min-w-0">
                            <p class="text-muted fw-medium mb-1 text-truncate font-size-13">Service sales value</p>
                            <template v-if="loading">
                                <SkeletonLoader type="text" width="75%" height="22px" class="my-1" />
                                <SkeletonLoader type="text" width="55%" height="11px" />
                            </template>
                            <template v-else>
                                <h4 class="mb-0 text-truncate font-size-20 fw-bold text-dark ledger-day-num">{{ formatKES(summary.total_sales_value_kes || 0, { decimals: 0 }) }}</h4>
                                <div v-if="commissionDeltas.sales" class="d-flex align-items-center gap-1 mt-1" :title="commissionDeltas.sales.title">
                                    <span class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1.5 py-0.5 rounded-1 ledger-day-num" :class="commissionDeltas.sales.badgeClass">
                                        <Icon :icon="commissionDeltas.sales.icon" class="font-size-11" />
                                        <span>{{ commissionDeltas.sales.pctLabel }}</span>
                                    </span>
                                    <span class="font-size-11 text-muted text-truncate ledger-day-num">{{ commissionDeltas.sales.diffLabel }}</span>
                                </div>
                                <p class="font-size-12 mb-0 mt-1 text-muted text-truncate">Attributed revenue</p>
                            </template>
                        </div>
                        <span class="avatar-sm flex-shrink-0 ms-2">
                            <span class="avatar-title rounded-circle tone-chip font-size-22" style="--tone: #2164f3;">
                                <Icon icon="ri:bar-chart-2-line" />
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-6 col-xl-3">
            <div class="card mini-stats-wid flat-card mb-0 h-100">
                <div class="card-body">
                    <div class="d-flex align-items-center">
                        <div class="flex-grow-1 min-w-0">
                            <p class="text-muted fw-medium mb-1 text-truncate font-size-13">Services completed</p>
                            <template v-if="loading">
                                <SkeletonLoader type="text" width="50%" height="22px" class="my-1" />
                                <SkeletonLoader type="text" width="60%" height="11px" />
                            </template>
                            <template v-else>
                                <h4 class="mb-0 text-truncate font-size-20 fw-bold text-dark ledger-day-num">{{ summary.total_services || 0 }}</h4>
                                <div v-if="commissionDeltas.services" class="d-flex align-items-center gap-1 mt-1" :title="commissionDeltas.services.title">
                                    <span class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1.5 py-0.5 rounded-1 ledger-day-num" :class="commissionDeltas.services.badgeClass">
                                        <Icon :icon="commissionDeltas.services.icon" class="font-size-11" />
                                        <span>{{ commissionDeltas.services.pctLabel }}</span>
                                    </span>
                                    <span class="font-size-11 text-muted text-truncate ledger-day-num">{{ commissionDeltas.services.diffLabel }}</span>
                                </div>
                                <p class="font-size-12 mb-0 mt-1 text-muted text-truncate">Across {{ summary.workers_count || 0 }} {{ summary.workers_count === 1 ? 'person' : 'people' }}</p>
                            </template>
                        </div>
                        <span class="avatar-sm flex-shrink-0 ms-2">
                            <span class="avatar-title rounded-circle tone-chip font-size-22" style="--tone: #4f46e5;">
                                <Icon icon="ri:scissors-2-line" />
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-6 col-xl-3">
            <div
                class="card mini-stats-wid flat-card mb-0 h-100"
                :class="{ 'cursor-pointer': !!topEarner }"
                @click="topEarner ? openBreakdown(topEarner, 'earnings') : null"
            >
                <div class="card-body">
                    <div class="d-flex align-items-center">
                        <div class="flex-grow-1 min-w-0">
                            <p class="text-muted fw-medium mb-1 text-truncate font-size-13">Top earner</p>
                            <template v-if="loading">
                                <SkeletonLoader type="text" width="75%" height="22px" class="my-1" />
                                <SkeletonLoader type="text" width="60%" height="11px" />
                            </template>
                            <template v-else-if="topEarner">
                                <h4 class="mb-0 text-truncate font-size-18 fw-bold text-dark">{{ topEarner.worker_name }}</h4>
                                <div v-if="commissionDeltas.top" class="d-flex align-items-center gap-1 mt-1" :title="commissionDeltas.top.title">
                                    <span class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1.5 py-0.5 rounded-1 ledger-day-num" :class="commissionDeltas.top.badgeClass">
                                        <Icon :icon="commissionDeltas.top.icon" class="font-size-11" />
                                        <span>{{ commissionDeltas.top.pctLabel }}</span>
                                    </span>
                                    <span class="font-size-11 text-muted text-truncate ledger-day-num">{{ commissionDeltas.top.diffLabel }}</span>
                                </div>
                                <p class="font-size-12 mb-0 mt-1 text-success fw-medium text-truncate ledger-day-num">{{ formatKES(topEarner.commission_kes) }} · {{ topEarner.services_count }} jobs</p>
                            </template>
                            <template v-else>
                                <h4 class="mb-0 text-muted font-size-18 fw-bold">—</h4>
                                <div v-if="commissionDeltas.top" class="d-flex align-items-center gap-1 mt-1" :title="commissionDeltas.top.title">
                                    <span class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1.5 py-0.5 rounded-1 ledger-day-num" :class="commissionDeltas.top.badgeClass">
                                        <Icon :icon="commissionDeltas.top.icon" class="font-size-11" />
                                        <span>{{ commissionDeltas.top.pctLabel }}</span>
                                    </span>
                                    <span class="font-size-11 text-muted text-truncate ledger-day-num">{{ commissionDeltas.top.diffLabel }}</span>
                                </div>
                                <p class="font-size-12 mb-0 mt-1 text-muted text-truncate">No completed jobs yet</p>
                            </template>
                        </div>
                        <span class="avatar-sm flex-shrink-0 ms-2">
                            <span class="avatar-title rounded-circle tone-chip font-size-22" style="--tone: #f59e0b;">
                                <Icon icon="ri:trophy-line" />
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Clickable KPI strip + Meta-style smooth trend line graph (when Chart toggle is active) -->
    <div v-else class="mb-3">
        <div v-if="loading" class="metric-pill-card">
            <div class="metric-pill-strip">
                <div v-for="n in 5" :key="`cmp-${n}`" class="metric-pill-item d-flex flex-column align-items-center">
                    <SkeletonLoader width="20px" height="20px" custom-radius="6px" class="mb-2" />
                    <SkeletonLoader width="74px" height="14px" custom-radius="4px" class="mb-2" />
                    <SkeletonLoader width="64px" height="10px" custom-radius="4px" />
                </div>
            </div>
            <div class="metric-trend-panel">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <SkeletonLoader width="180px" height="13px" custom-radius="4px" />
                    <SkeletonLoader width="130px" height="11px" custom-radius="4px" />
                </div>
                <SkeletonLoader width="100%" height="180px" custom-radius="8px" />
            </div>
        </div>

        <div v-else class="metric-pill-card" :class="{ 'is-refreshing': loading }">
            <div class="metric-pill-strip" role="tablist" aria-label="Team commission metrics">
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
                        <span
                            v-if="tile.delta"
                            class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1.5 py-0 mt-1 rounded-1 ledger-day-num"
                            :class="tile.delta.badgeClass"
                            :title="tile.delta.title"
                        >
                            <Icon :icon="tile.delta.icon" class="font-size-10" />
                            <span>{{ tile.delta.pctLabel }}</span>
                        </span>
                    </button>
                    <div
                        v-else
                        class="metric-pill-item"
                        :class="{ 'is-clickable': !!topEarner }"
                        :title="tile.tooltip"
                        @click="topEarner ? openBreakdown(topEarner, 'earnings') : null"
                    >
                        <span class="metric-pill-icon" aria-hidden="true"><Icon :icon="tile.icon" /></span>
                        <div class="metric-pill-value text-truncate" style="max-width: 150px;">{{ tile.value }}</div>
                        <div class="metric-pill-label">{{ tile.label }}</div>
                        <span
                            v-if="tile.delta"
                            class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1.5 py-0 mt-1 rounded-1 ledger-day-num"
                            :class="tile.delta.badgeClass"
                            :title="tile.delta.title"
                        >
                            <Icon :icon="tile.delta.icon" class="font-size-10" />
                            <span>{{ tile.delta.pctLabel }}</span>
                        </span>
                    </div>
                </template>
            </div>

            <div class="metric-trend-panel">
                <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 mb-2">
                    <div class="d-flex align-items-baseline gap-2 flex-wrap">
                        <span class="fw-semibold text-dark font-size-13">{{ activeChartMeta.title }}</span>
                        <span class="text-muted font-size-12">
                            · {{ commissionTrend.bucketLabel }}<template v-if="commissionTrend.rangeLabel"> · {{ commissionTrend.rangeLabel }}</template>
                        </span>
                    </div>
                    <span v-if="activeChartMeta.summaryNote" class="text-muted font-size-12">
                        {{ activeChartMeta.summaryNote }}
                    </span>
                </div>

                <div v-if="!hasAnyTrendActivity" class="text-center py-4 text-muted font-size-13">
                    No {{ activeChartMeta.label.toLowerCase() }} recorded in {{ dateRangeLabel }}.
                </div>
                <TrendCompareChart
                    v-else
                    :points="commissionTrend.points"
                    :name="activeChartMeta.label"
                    :compare="false"
                    :color="activeChartMeta.color"
                    :height="200"
                    :format="activeChartMeta.format"
                    :axis-format="activeChartMeta.axisFormat"
                />
            </div>
        </div>
    </div>

    <!-- Main card -->
    <div class="row">
        <div class="col-12">
            <div class="card flat-card">
                <div class="card-body border-bottom">
                    <div class="d-flex gap-2 gap-md-3 align-items-center">
                        <button
                            type="button"
                            title="Refresh commissions"
                            class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0"
                            @click="loadReport()"
                        >
                            <span class="avatar-title bg-transparent text-reset">
                                <Icon icon="boxicons:refresh-ccw" class="fs-4" />
                            </span>
                        </button>

                        <div class="flex-grow-1" style="min-width: 0;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form class="input-group bg-light rounded pb-0 flex-nowrap" @submit.prevent="loadReport()">
                                        <div class="flex-grow-1">
                                            <input
                                                v-model="searchQuery"
                                                style="border-radius: 0px; padding-right: 35px;"
                                                type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search by name, phone or job role (e.g. Barber)..."
                                                spellcheck="false"
                                                aria-label="Search commissions"
                                                @input="onSearchInput"
                                            >
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i
                                                v-if="searchQuery !== ''"
                                                title="Clear search"
                                                style="right: 15px; left: unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="searchQuery = ''; loadReport()"
                                            ></i>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <!-- Mobile filter trigger -->
                        <div class="position-relative d-flex d-lg-none">
                            <button
                                type="button"
                                title="Filter commissions"
                                class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                                data-bs-toggle="dropdown"
                                data-bs-auto-close="outside"
                                aria-expanded="false"
                            >
                                <span class="avatar-title bg-transparent text-reset"><i class="mdi mdi-filter-variant fs-4"></i></span>
                                <span v-if="jobTitleFilter || branchFilter" class="filter-dot"></span>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 245px; max-height: 70vh; overflow-y: auto;">
                                <h6 class="dropdown-header">Job role</h6>
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: !jobTitleFilter }"
                                    @click="pickFilter('jobTitle', '')"
                                >All job roles</a>
                                <a
                                    v-for="jt in jobTitles"
                                    :key="`m-cjt-${jt.value}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: jobTitleFilter === jt.value }"
                                    @click="pickFilter('jobTitle', jt.value)"
                                >{{ jt.label }} ({{ jt.count }})</a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Branch</h6>
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: !branchFilter }"
                                    @click="pickFilter('branch', '')"
                                >All branches</a>
                                <a
                                    v-for="b in branches"
                                    :key="`m-cb-${b.id}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: String(branchFilter) === String(b.id) }"
                                    @click="pickFilter('branch', String(b.id))"
                                >{{ b.name }}</a>
                            </div>
                        </div>

                        <!-- Desktop: Job role filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="jobTitleFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:briefcase-4-line" class="fs-4" />
                                <span>{{ jobTitleFilter || 'Job role' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 220px; max-height: 320px; overflow-y: auto;">
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: !jobTitleFilter }"
                                    @click="pickFilter('jobTitle', '', $event)"
                                >All job roles</a>
                                <a
                                    v-for="jt in jobTitles"
                                    :key="`d-cjt-${jt.value}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: jobTitleFilter === jt.value }"
                                    @click="pickFilter('jobTitle', jt.value, $event)"
                                >
                                    <span>{{ jt.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ jt.count }}</span>
                                </a>
                                <span v-if="!jobTitles.length" class="dropdown-item-text small text-muted px-2 py-1">
                                    No job titles yet (e.g. Barber)
                                </span>
                            </div>
                        </div>

                        <!-- Desktop: Branch filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="branchFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:store-2-line" class="fs-4" />
                                <span>{{ activeBranchLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 210px; max-height: 320px; overflow-y: auto;">
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: !branchFilter }"
                                    @click="pickFilter('branch', '', $event)"
                                >All branches</a>
                                <a
                                    v-for="b in branches"
                                    :key="`d-cb-${b.id}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: String(branchFilter) === String(b.id) }"
                                    @click="pickFilter('branch', String(b.id), $event)"
                                >{{ b.name }}</a>
                            </div>
                        </div>
                        <!-- View switcher (By provider table / Daily totals / Calendar) -->
                        <div class="staff-dash-toolbar d-flex">
                            <LedgerViewDropdown
                                v-model="reportViewMode"
                                :options="REPORT_VIEW_OPTIONS"
                                header-label="Commissions view"
                            />
                        </div>
                    </div>
                </div>

                <!-- Totals & include_zero row -->
                <div class="card-body py-2 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-13">
                    <div class="d-flex flex-wrap align-items-center gap-2">
                        <div v-if="loading">
                            <SkeletonLoader type="text" :lines="1" height="10px" width="160px" />
                        </div>
                        <span v-else-if="reportViewMode === 'table'" class="text-muted">
                            Showing <span class="fw-bold text-black">{{ sortedRows.length }}</span>
                            {{ sortedRows.length === 1 ? 'provider' : 'providers' }}
                        </span>
                        <span v-else class="text-muted">
                            Showing <span class="fw-bold text-black">{{ dailyRows.length }}</span>
                            active {{ dailyRows.length === 1 ? 'day' : 'days' }} across {{ summary.workers_count || 0 }} {{ summary.workers_count === 1 ? 'provider' : 'providers' }}
                        </span>

                        <template v-if="chips.length">
                            <span class="text-muted">· Filters in use:</span>
                            <span
                                v-for="c in chips"
                                :key="c.key"
                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                                :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
                            >
                                <span>{{ c.label }}</span>
                                <a
                                    href="javascript:void(0);"
                                    class="d-inline-flex align-items-center"
                                    :style="{ color: PRODUCT_TAG_TONES.blue.color }"
                                    @click="c.clear()"
                                ><i class="mdi mdi-close"></i></a>
                            </span>
                            <a v-if="chips.length > 1" href="javascript:void(0);" class="font-size-12" @click="clearFilters">Clear all</a>
                        </template>
                    </div>

                    <div class="form-check mb-0 d-flex align-items-center gap-2">
                        <input
                            id="includeZeroProviders"
                            v-model="includeZero"
                            class="form-check-input mt-0 cursor-pointer"
                            type="checkbox"
                            @change="loadReport"
                        >
                        <label class="form-check-label font-size-13 text-dark fw-medium mb-0 cursor-pointer" for="includeZeroProviders">
                            {{ reportViewMode === 'table' ? 'Include providers with 0 jobs in period' : 'Include providers with 0 jobs' }}
                        </label>
                    </div>
                </div>

                <div class="card-body p-0" style="min-height: 50vh;">
                    <div v-if="loadError" class="text-center p-5">
                        <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
                        <h5 class="fw-bold text-dark">Could not load commissions</h5>
                        <p class="text-muted mb-3">{{ loadError }}</p>
                        <button type="button" class="btn btn-white border" @click="loadReport()">Try again</button>
                    </div>

                    <CommissionReportDays
                        v-else-if="reportViewMode !== 'table'"
                        :daily="dailyRows"
                        :providers="rows"
                        :include-zero="includeZero"
                        :loading="loading"
                        :view-mode="reportViewMode"
                        :week-starts-on="weekStartsOn"
                        :reference-date="dateTo"
                        @open-worker="openCalendarWorker"
                    />

                    <div v-else-if="!loading && !sortedRows.length" class="text-center p-5">
                        <Icon icon="ri:scissors-2-line" class="text-black opacity-25" style="font-size: 96px;" />
                        <h4 class="fw-bold text-dark mb-2">{{ chips.length ? 'Nobody matches those filters' : 'No completed service jobs in this range' }}</h4>
                        <p class="text-muted mb-3">
                            {{ chips.length
                                ? 'Clear filters or tick "Include providers with 0 jobs" to view all service providers.'
                                : 'When services are sold and attributed to providers at Counter POS checkout, their commissions calculate automatically here.' }}
                        </p>
                        <button v-if="chips.length" type="button" class="btn btn-white border me-2" @click="clearFilters">Clear filters</button>
                        <button v-if="!includeZero" type="button" class="btn btn-primary" @click="includeZero = true; loadReport()">
                            Show all providers
                        </button>
                    </div>

                    <template v-else>
                        <!-- Desktop table -->
                        <div class="table-responsive d-none d-md-block">
                            <table class="table verticle-middle table-hover mb-0">
                                <thead class="table-light text-nowrap">
                                    <tr>
                                        <th class="sortable" @click="toggleSort('name')">
                                            Individual <i v-if="sortBy === 'name'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th>Account &amp; Branch</th>
                                        <th>Assigned services</th>
                                        <th class="sortable text-end" @click="toggleSort('services')">
                                            Jobs done <i v-if="sortBy === 'services'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th class="sortable text-end" @click="toggleSort('sales')">
                                            Sales value <i v-if="sortBy === 'sales'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th class="sortable text-end" @click="toggleSort('commission')">
                                            Commission earned <i v-if="sortBy === 'commission'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th class="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody v-if="loading">
                                    <tr v-for="n in 5" :key="`csk-${n}`">
                                        <td v-for="c in 7" :key="c"><SkeletonLoader type="text" :lines="1" height="12px" width="90px" /></td>
                                    </tr>
                                </tbody>
                                <tbody v-else>
                                    <tr
                                        v-for="r in sortedRows"
                                        :key="r.worker_id"
                                        class="staff-row"
                                        @click="openBreakdown(r, 'earnings')"
                                    >
                                        <td>
                                            <div class="d-flex align-items-center gap-2">
                                                <div class="avatar-xs flex-shrink-0">
                                                    <img
                                                        v-if="r.profile_photo_url"
                                                        :src="r.profile_photo_url"
                                                        :alt="r.worker_name"
                                                        class="rounded-circle object-fit-cover w-100 h-100"
                                                    />
                                                    <span v-else class="avatar-title rounded-circle bg-secondary bg-soft text-dark fw-semibold font-size-11">
                                                        {{ initialsOf(r.worker_name) }}
                                                    </span>
                                                </div>
                                                <div class="min-w-0">
                                                    <div class="fw-bold text-dark text-truncate" style="max-width: 210px;">
                                                        {{ r.worker_name }}
                                                    </div>
                                                    <small class="text-muted d-block text-truncate">
                                                        {{ r.job_title || 'Service staff' }}
                                                        <template v-if="r.worker_phone"> · {{ r.worker_phone }}</template>
                                                    </small>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span
                                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1"
                                                :style="productTagStyle(r.is_login ? PRODUCT_TAG_TONES.blue : PRODUCT_TAG_TONES.slate)"
                                            >
                                                {{ r.is_login ? 'Has login' : 'No login' }}
                                            </span>
                                            <small class="d-block text-muted mt-1">{{ r.branch_name || 'Any branch' }}</small>
                                        </td>
                                        <td>
                                            <span class="fw-medium text-dark">
                                                {{ r.assigned_services_count
                                                    ? `${r.assigned_services_count} ${r.assigned_services_count === 1 ? 'service' : 'services'}`
                                                    : 'Standard services' }}
                                            </span>
                                        </td>
                                        <td class="text-end fw-medium text-dark">{{ r.services_count }}</td>
                                        <td class="text-end text-nowrap">{{ formatKES(r.sales_value_kes) }}</td>
                                        <td class="text-end text-nowrap">
                                            <div class="fw-bold" :class="r.commission_kes > 0 ? 'text-success' : 'text-muted'">
                                                {{ formatKES(r.commission_kes) }}
                                            </div>
                                            <small v-if="r.services_count > 0" class="text-muted">
                                                Avg {{ formatKES(r.commission_kes / r.services_count, { decimals: 0 }) }} / job
                                            </small>
                                        </td>
                                        <td class="text-end" @click.stop>
                                            <RowActionsMenu
                                                :sections="menuSectionsFor(r)"
                                                :label="`Actions for ${r.worker_name}`"
                                                @select="onRowAction(r, $event)"
                                            />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Mobile cards -->
                        <div class="d-md-none">
                            <template v-if="loading">
                                <div v-for="n in 4" :key="`cmk-${n}`" class="p-3 border-bottom"><SkeletonLoader type="text" :lines="2" height="12px" /></div>
                            </template>
                            <template v-else>
                                <div
                                    v-for="r in sortedRows"
                                    :key="`cm-${r.worker_id}`"
                                    class="staff-card"
                                    @click="openBreakdown(r, 'earnings')"
                                >
                                <div class="avatar-sm flex-shrink-0">
                                    <img
                                        v-if="r.profile_photo_url"
                                        :src="r.profile_photo_url"
                                        :alt="r.worker_name"
                                        class="rounded-circle object-fit-cover w-100 h-100"
                                    />
                                    <span v-else class="avatar-title rounded-circle bg-secondary bg-soft text-dark fw-semibold">
                                        {{ initialsOf(r.worker_name) }}
                                    </span>
                                </div>
                                <div class="flex-grow-1 min-w-0">
                                    <div class="d-flex align-items-center justify-content-between gap-2">
                                        <span class="fw-bold text-dark text-truncate">{{ r.worker_name }}</span>
                                        <span class="fw-bold text-success text-nowrap">{{ formatKES(r.commission_kes) }}</span>
                                    </div>
                                    <div class="font-size-12 text-muted text-truncate">
                                        {{ r.job_title || 'Service staff' }} · {{ r.services_count }} jobs · {{ formatKES(r.sales_value_kes, { decimals: 0 }) }} sales
                                    </div>
                                </div>
                                <RowActionsMenu
                                    :sections="menuSectionsFor(r)"
                                    :label="`Actions for ${r.worker_name}`"
                                    @select="onRowAction(r, $event)"
                                />
                                </div>
                            </template>
                        </div>
                    </template>
                </div>
            </div>
        </div>
    </div>

    <Teleport to="body">
        <ProviderServicesDrawer
            ref="drawer"
            @updated="loadReport()"
            @toast="({ title, message }) => showToast('success', title, message)"
            @error="({ title, message }) => showToast('error', title, message)"
        />
    </Teleport>

    <CommissionsReportExportModal
        :open="showExportModal"
        :initial-date-from="dateFrom"
        :initial-date-to="dateTo"
        :branch-id="branchFilter"
        :branch-name="branchFilter ? activeBranchLabel : ''"
        :job-title="jobTitleFilter"
        :search="searchQuery"
        :include-zero="includeZero"
        @close="showExportModal = false"
        @exported="onReportExported"
    />

    <ImageToast
        :status="toastStatus"
        :title="toastTitle"
        :message="toastMessage"
        :image="toastStatus === 'success' ? successImage : errorImage"
        :image-height="70"
        @hide="toastStatus = null"
    />
</template>

<script setup>
// ---------------------------------------------------------------
// Reports › Commissions — per-individual service & commission hub.
// Lists every service provider's completed jobs, sales value, and
// commissions earned over a date range, with click-through to each
// person's Services & Rates + itemized Commission Ledger drawer.
// ---------------------------------------------------------------
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { format, parseISO, isValid } from 'date-fns'

// API
import CommissionsAPI from '@/api/commissions'
import BranchesAPI from '@/api/branches'

// Components
import PayCycleQuickBar from '@/components/DatePickers/PayCycleQuickBar.vue'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import TrendCompareChart from '@/components/Charts/Trend.Compare.chart.vue'
import RowActionsMenu from '@/components/Data-tools/RowActionsMenu.vue'
import ImageToast from '@/components/ImageToast.vue'
import LedgerViewDropdown from '@/pages/Staff/components/LedgerViewDropdown.vue'
import CommissionReportDays from './components/CommissionReportDays.vue'
import CommissionsReportExportModal from './components/CommissionsReportExportModal.vue'
import ProviderServicesDrawer from '@/pages/Staff/components/ProviderServicesDrawer.vue'

// Utils
import { useAuthStore } from '@/stores/auth'
import { getPayCycleRanges, resolveWeekStartsOn } from '@/utils/payCycles'
import { buildTrendSeries, formatShortKesAxis } from '@/utils/trendSeries'
import { formatKES } from '@/utils/currency'
import { buildPeriodDelta } from '@/utils/periodDelta'
import { initialsOf } from '@/pages/Staff/helpers/staffMeta'
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const router = useRouter()
const authStore = useAuthStore()
const initialCycle = getPayCycleRanges(authStore.workSchedule).current
const weekStartsOn = computed(() => resolveWeekStartsOn(authStore.workSchedule))
const dateFrom = ref(initialCycle.from)
const dateTo = ref(initialCycle.to)
const searchQuery = ref('')
const jobTitleFilter = ref('')
const branchFilter = ref('')
const includeZero = ref(true)
const overviewMode = ref('summary')
const selectedMetric = ref('commission')
const reportViewMode = ref('table')

const REPORT_VIEW_OPTIONS = [
    { key: 'table', label: 'By provider', icon: 'ri:team-line', hint: 'Commission totals per service provider' },
    { key: 'summary', label: 'Daily totals', icon: 'ri:calendar-check-line', hint: 'Commission totals for each day by provider' },
    { key: 'calendar', label: 'Calendar', icon: 'ri:calendar-2-line', hint: 'Monthly schedule showing payouts per day' },
]

const TEAM_CHART_CONFIG = {
    commission: {
        label: 'Total commission',
        title: 'Team commission owed over time',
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
        label: 'Services completed',
        title: 'Services completed over time',
        field: 'jobs_count',
        color: '#4f46e5',
        format: (n) => `${Math.round(n || 0).toLocaleString('en-KE')} ${Math.round(n || 0) === 1 ? 'service' : 'services'}`,
        axisFormat: (n) => Math.round(n || 0).toLocaleString('en-KE'),
    },
    sales: {
        label: 'Service sales',
        title: 'Attributed service sales over time',
        field: 'sales_value_kes',
        color: '#0284c7',
        format: (n) => formatKES(n || 0),
        axisFormat: formatShortKesAxis,
    },
}

const rows = ref([])
const dailyRows = ref([])
const summary = ref({
    workers_count: 0,
    total_services: 0,
    customers_count: 0,
    active_days_count: 0,
    total_sales_value_kes: 0,
    total_commission_kes: 0,
    previous_period: null,
})
const jobTitles = ref([])
const branches = ref([])
const loading = ref(false)
const loadError = ref('')
const showExportModal = ref(false)

const sortBy = ref('commission')
const sortOrder = ref('desc')
const sortIcon = computed(() => (sortOrder.value === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down'))

const drawer = ref(null)
const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')

function showToast(status, title, message) {
    toastStatus.value = status
    toastTitle.value = title
    toastMessage.value = message
}

const dateRangeLabel = computed(() => {
    if (!dateFrom.value || !dateTo.value) return 'Selected dates'
    return `${format(dateFrom.value, 'dd MMM')} – ${format(dateTo.value, 'dd MMM yyyy')}`
})

const activeBranchLabel = computed(() => {
    if (!branchFilter.value) return 'Branch'
    return branches.value.find((b) => String(b.id) === String(branchFilter.value))?.name || 'Branch'
})

const topEarner = computed(() => {
    const sorted = rows.value.slice().sort((a, b) => b.commission_kes - a.commission_kes)
    return sorted[0] && sorted[0].commission_kes > 0 ? sorted[0] : null
})

const commissionDeltas = computed(() => {
    const s = summary.value || {}
    const prev = s.previous_period
    const earner = topEarner.value
    const prevTop = prev?.top_earner

    return {
        commission: buildPeriodDelta(s.total_commission_kes, prev?.total_commission_kes, prev, { type: 'money' }),
        sales: buildPeriodDelta(s.total_sales_value_kes, prev?.total_sales_value_kes, prev, { type: 'money' }),
        services: buildPeriodDelta(s.total_services, prev?.total_services, prev, { type: 'count' }),
        customers: buildPeriodDelta(s.customers_count, prev?.customers_count, prev, { type: 'count' }),
        top: buildPeriodDelta(earner?.commission_kes || 0, prevTop?.commission_kes || 0, prev, {
            type: 'money',
            titleNote: prevTop ? prevTop.worker_name : 'No completed jobs',
        }),
    }
})

const statTiles = computed(() => {
    const s = summary.value || {}
    const earner = topEarner.value
    const deltas = commissionDeltas.value
    return [
        {
            key: 'commission',
            chartable: true,
            label: 'Total commission',
            icon: 'ri:wallet-3-line',
            color: TEAM_CHART_CONFIG.commission.color,
            value: formatKES(s.total_commission_kes || 0, { decimals: 0 }),
            delta: deltas.commission,
            tooltip: 'Click to view team commission owed over time',
        },
        {
            key: 'customers',
            chartable: true,
            label: 'Customers served',
            icon: 'ri:group-line',
            color: TEAM_CHART_CONFIG.customers.color,
            value: Number(s.customers_count ?? 0).toLocaleString('en-KE'),
            delta: deltas.customers,
            tooltip: 'Click to view distinct customer orders served over time',
        },
        {
            key: 'services',
            chartable: true,
            label: 'Services done',
            icon: 'ri:scissors-2-line',
            color: TEAM_CHART_CONFIG.services.color,
            value: Number(s.total_services ?? 0).toLocaleString('en-KE'),
            delta: deltas.services,
            tooltip: 'Click to view services completed across the team',
        },
        {
            key: 'sales',
            chartable: true,
            label: 'Service sales',
            icon: 'ri:bar-chart-2-line',
            color: TEAM_CHART_CONFIG.sales.color,
            value: formatKES(s.total_sales_value_kes || 0, { decimals: 0 }),
            delta: deltas.sales,
            tooltip: 'Click to view attributed service revenue over time',
        },
        {
            key: 'top',
            chartable: false,
            label: earner ? `Top · ${formatKES(earner.commission_kes, { decimals: 0 })}` : 'Top earner',
            icon: 'ri:trophy-line',
            value: earner ? earner.worker_name : '—',
            delta: deltas.top,
            tooltip: earner
                ? `Click to inspect ${earner.worker_name} (${formatKES(earner.commission_kes)} · ${earner.services_count} jobs)`
                : 'No completed jobs yet in selected dates',
        },
    ]
})

const commissionTrend = computed(() => {
    const cfg = TEAM_CHART_CONFIG[selectedMetric.value] || TEAM_CHART_CONFIG.commission
    return buildTrendSeries({
        daily: dailyRows.value,
        from: dateFrom.value,
        to: dateTo.value,
        field: cfg.field,
    })
})

const hasAnyTrendActivity = computed(() =>
    dailyRows.value.some((d) => Number(d?.jobs_count || 0) > 0 || Number(d?.commission_kes || 0) > 0),
)

const activeChartMeta = computed(() => {
    const cfg = TEAM_CHART_CONFIG[selectedMetric.value] || TEAM_CHART_CONFIG.commission
    const s = summary.value || {}
    let summaryNote = ''

    if (selectedMetric.value === 'commission') {
        const activeDays = Number(s.active_days_count ?? dailyRows.value.length)
        summaryNote = activeDays > 0 ? `Across ${activeDays} active ${activeDays === 1 ? 'day' : 'days'}` : ''
    } else if (selectedMetric.value === 'customers') {
        const cust = Number(s.customers_count ?? 0)
        const srvs = Number(s.total_services ?? 0)
        if (cust > 0 && srvs > 0) {
            summaryNote = `Avg ${(srvs / cust).toFixed(1)} services / customer`
        }
    } else if (selectedMetric.value === 'services') {
        const workers = rows.value.filter((r) => r.services_count > 0).length
        summaryNote = workers > 0 ? `Across ${workers} active ${workers === 1 ? 'provider' : 'providers'}` : ''
    } else if (selectedMetric.value === 'sales') {
        const totalSales = Number(s.total_sales_value_kes || 0)
        const totalComm = Number(s.total_commission_kes || 0)
        if (totalSales > 0) {
            summaryNote = `${Math.round((totalComm / totalSales) * 1000) / 10}% effective commission`
        }
    }

    return { ...cfg, summaryNote }
})

const chips = computed(() => {
    const out = []
    if (jobTitleFilter.value) {
        out.push({ key: 'jt', label: `Role: ${jobTitleFilter.value}`, clear: () => { jobTitleFilter.value = ''; loadReport() } })
    }
    if (branchFilter.value) {
        out.push({ key: 'br', label: activeBranchLabel.value, clear: () => { branchFilter.value = ''; loadReport() } })
    }
    if (searchQuery.value.trim()) {
        out.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = ''; loadReport() } })
    }
    return out
})

const sortedRows = computed(() => {
    const dir = sortOrder.value === 'asc' ? 1 : -1
    return rows.value.slice().sort((a, b) => {
        if (sortBy.value === 'name') return a.worker_name.localeCompare(b.worker_name) * dir
        if (sortBy.value === 'services') return (a.services_count - b.services_count) * dir || a.worker_name.localeCompare(b.worker_name)
        if (sortBy.value === 'sales') return (a.sales_value_kes - b.sales_value_kes) * dir || a.worker_name.localeCompare(b.worker_name)
        return (a.commission_kes - b.commission_kes) * dir || a.worker_name.localeCompare(b.worker_name)
    })
})

function toggleSort(col) {
    if (sortBy.value === col) sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    else {
        sortBy.value = col
        sortOrder.value = col === 'name' ? 'asc' : 'desc'
    }
}

function buildParams(extra = {}) {
    const params = { ...extra }
    if (dateFrom.value) params.from = format(dateFrom.value, 'yyyy-MM-dd')
    if (dateTo.value) params.to = format(dateTo.value, 'yyyy-MM-dd')
    if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
    if (jobTitleFilter.value) params.job_title = jobTitleFilter.value
    if (branchFilter.value) params.branch_id = Number(branchFilter.value)
    if (includeZero.value) params.include_zero = 1
    return params
}

let loadSeq = 0
async function loadReport() {
    const seq = ++loadSeq
    loading.value = true
    loadError.value = ''
    try {
        const { data } = await CommissionsAPI.list(buildParams({ include_daily: 1 }))
        if (seq !== loadSeq) return
        rows.value = data.data || []
        summary.value = data.summary || {
            workers_count: 0,
            total_services: 0,
            customers_count: 0,
            active_days_count: 0,
            total_sales_value_kes: 0,
            total_commission_kes: 0,
        }
        dailyRows.value = data.meta?.daily || []
        jobTitles.value = data.meta?.job_titles || []
    } catch (err) {
        if (seq !== loadSeq) return
        console.error('Error fetching commissions report:', err)
        loadError.value = err.response?.data?.message || 'Please check your connection and try again.'
    } finally {
        if (seq === loadSeq) loading.value = false
    }
}

async function loadBranches() {
    try {
        const { data } = await BranchesAPI.list({ include_inactive: 1 })
        branches.value = data.data || []
    } catch (err) {
        console.error('Error loading branches:', err)
    }
}

function onReportExported({ format: fmt, count }) {
    const label = fmt === 'xlsx' ? 'Excel' : fmt.toUpperCase()
    showToast('success', 'Report downloaded', `${label} commissions report ready (${count} ${count === 1 ? 'provider' : 'providers'}).`)
}

function closeDropdown(event) {
    const menu = event?.currentTarget?.closest('.dropdown-menu')
    const toggle = menu?.previousElementSibling
    if (toggle) window.bootstrap?.Dropdown?.getInstance(toggle)?.hide()
    menu?.classList.remove('show')
    toggle?.classList.remove('show')
}

function pickFilter(kind, val, event) {
    if (kind === 'jobTitle') jobTitleFilter.value = val
    else if (kind === 'branch') branchFilter.value = val
    closeDropdown(event)
    loadReport()
}

function clearFilters() {
    searchQuery.value = ''
    jobTitleFilter.value = ''
    branchFilter.value = ''
    loadReport()
}

function openBreakdown(r, tab = 'earnings') {
    drawer.value?.open({
        workerId: r.worker_encrypted_id || r.worker_id,
        userId: r.user_id || null,
        name: r.worker_name,
        phone: r.worker_phone || '',
        jobTitle: r.job_title || '',
        photoUrl: r.profile_photo_url || null,
        branchName: r.branch_name || '',
    }, {
        tab,
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
    })
}

function openCalendarWorker({ worker, dayKey }) {
    const dt = parseISO(String(dayKey))
    drawer.value?.open({
        workerId: worker.worker_encrypted_id || worker.worker_id,
        userId: worker.user_id || null,
        name: worker.worker_name,
        phone: worker.worker_phone || '',
        jobTitle: worker.job_title || '',
        photoUrl: worker.profile_photo_url || null,
        branchName: worker.branch_name || '',
    }, {
        tab: 'earnings',
        dateFrom: isValid(dt) ? dt : dateFrom.value,
        dateTo: isValid(dt) ? dt : dateTo.value,
    })
}

function menuSectionsFor(r) {
    return [
        {
            id: 'actions',
            items: [
                { key: 'profile', label: 'Commission profile', icon: 'ri:bar-chart-2-line' },
                { key: 'earnings', label: 'Earned breakdown', icon: 'ri:money-dollar-circle-line' },
                { key: 'rules', label: 'Services & rates', icon: 'ri:scissors-2-line' },
            ],
        },
    ]
}

function onRowAction(r, key) {
    if (key === 'profile') {
        router.push(`/staff/commissions/${r.worker_encrypted_id || r.worker_id}`)
        return
    }
    openBreakdown(r, key === 'rules' ? 'rules' : 'earnings')
}

let searchTimer = null
function onSearchInput() {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(loadReport, 350)
}

let dateTimer = null
watch([dateFrom, dateTo], () => {
    clearTimeout(dateTimer)
    loading.value = true
    loadError.value = ''
    dateTimer = setTimeout(loadReport, 60)
})

onMounted(() => {
    loadBranches()
    loadReport()
})
</script>
