<template>
    <div class="card flat-card mb-0">
        <!-- STRUCTURAL SKELETON ON FIRST LOAD (SINGLE UNIFIED CARD) -->
        <template v-if="loading && !overview">
            <div class="staff-dash-section d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                    <div class="d-flex align-items-center gap-2 mb-2">
                        <SkeletonLoader width="110px" height="22px" custom-radius="999px" />
                        <SkeletonLoader width="96px" height="22px" custom-radius="999px" />
                    </div>
                    <SkeletonLoader width="210px" height="18px" custom-radius="6px" class="mb-2" />
                    <SkeletonLoader width="250px" height="12px" custom-radius="4px" />
                </div>
                <div class="d-flex align-items-center gap-2">
                    <SkeletonLoader width="144px" height="32px" custom-radius="999px" />
                    <SkeletonLoader width="108px" height="32px" custom-radius="6px" />
                </div>
            </div>

            <div class="staff-dash-section">
                <div class="row g-2 mb-3">
                    <div v-for="n in 4" :key="`att-sk-${n}`" class="col-sm-6 col-xl-3">
                        <div class="attention-tile" style="cursor: default;">
                            <SkeletonLoader width="34px" height="34px" custom-radius="9px" class="flex-shrink-0" />
                            <div class="flex-grow-1 min-w-0">
                                <SkeletonLoader width="86px" height="11px" custom-radius="4px" class="mb-2" />
                                <SkeletonLoader width="110px" height="14px" custom-radius="4px" class="mb-2" />
                                <SkeletonLoader width="132px" height="11px" custom-radius="4px" />
                            </div>
                        </div>
                    </div>
                </div>

                <div class="staff-speedometer-strip">
                    <div v-for="n in 5" :key="`spd-sk-${n}`" class="staff-speedo-cell" style="cursor: default;">
                        <SkeletonLoader width="82px" height="11px" custom-radius="4px" class="mb-2" />
                        <SkeletonLoader width="98px" height="18px" custom-radius="5px" class="mb-2" />
                        <SkeletonLoader width="114px" height="11px" custom-radius="4px" />
                    </div>
                </div>
            </div>

            <div class="staff-dash-section">
                <div class="row g-3">
                    <div class="col-xl-7">
                        <div class="staff-dash-chart-box">
                            <SkeletonLoader width="165px" height="15px" custom-radius="5px" class="mb-2" />
                            <SkeletonLoader width="220px" height="11px" custom-radius="4px" class="mb-3" />
                            <SkeletonLoader width="100%" height="230px" custom-radius="8px" />
                        </div>
                    </div>
                    <div class="col-xl-5">
                        <div class="staff-dash-chart-box">
                            <SkeletonLoader width="150px" height="15px" custom-radius="5px" class="mb-2" />
                            <SkeletonLoader width="190px" height="11px" custom-radius="4px" class="mb-3" />
                            <SkeletonLoader v-for="i in 4" :key="`mx-sk-${i}`" width="100%" height="36px" custom-radius="6px" class="mb-2" />
                        </div>
                    </div>
                </div>
            </div>
        </template>

        <!-- ERROR STATE -->
        <div v-else-if="loadError && !overview" class="card-body p-4 text-center">
            <Icon icon="ri:error-warning-line" class="fs-2 text-warning mb-2" />
            <h6 class="fw-semibold text-dark mb-1">Could not load dashboard metrics</h6>
            <p class="text-muted font-size-13 mb-3">{{ loadError }}</p>
            <button type="button" class="btn btn-sm btn-primary" @click="fetchOverview">
                <Icon icon="ri:refresh-line" class="me-1" /> Try again
            </button>
        </div>

        <!-- LIVE CAR DASHBOARD (ONE UNIFIED FLAT CARD) -->
        <template v-else-if="overview">
            <!-- 1. HERO: DUTY STATUS + PERSONA + WINDOW SWITCHER + QUICK CONTROLS -->
            <div class="staff-dash-section">
                <div class="d-flex flex-wrap align-items-start justify-content-between gap-3">
                    <div>
                        <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
                            <span class="badge rounded-pill font-size-12 px-3 py-1 d-inline-flex align-items-center gap-2" :class="dutyBadgeClass">
                                <span class="rounded-circle d-inline-block" :class="dutyDotClass" style="width: 8px; height: 8px;"></span>
                                {{ overview.subject?.duty?.label || 'Active' }}
                            </span>

                            <span class="badge rounded-pill bg-light border text-dark font-size-12 px-3 py-1">
                                {{ personaLabel }}
                            </span>

                            <span v-if="refreshing" class="text-muted font-size-13 d-inline-flex align-items-center gap-1">
                                <span class="spinner-border spinner-border-sm" style="width: 14px; height: 14px;"></span>
                                Updating…
                            </span>
                        </div>

                        <h4 class="font-size-18 fw-bold text-black mb-1">
                            {{ overview.subject?.name }}
                            <span v-if="isSelf" class="text-muted fw-normal font-size-14">(you)</span>
                        </h4>
                        <p class="text-muted font-size-14 mb-0">
                            {{ overview.subject?.job_title || overview.subject?.role_label || 'Team member' }}
                            <template v-if="overview.subject?.branch?.name"> · {{ overview.subject.branch.name }}</template>
                            <template v-if="overview.subject?.phone"> · {{ overview.subject.phone }}</template>
                            <template v-if="overview.subject?.duty?.last_activity_at">
                                · Last active {{ smartDate(overview.subject.duty.last_activity_at) }}
                            </template>
                        </p>
                    </div>

                    <div class="d-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar">
                        <!-- Standard PaySol Facebook-style Date Range Picker -->
                        <DateRangePicker v-model:dateFrom="dateFrom" v-model:dateTo="dateTo" />

                        <!-- Optional branch filter when tenant has 2+ branches -->
                        <select
                            v-if="branches.length > 1"
                            v-model="selectedBranchId"
                            class="form-select w-auto"
                            aria-label="Filter dashboard by branch"
                            @change="fetchOverview"
                        >
                            <option value="">All branches</option>
                            <option v-for="b in branches" :key="b.id" :value="String(b.id)">{{ b.name }}</option>
                        </select>

                        <!-- Account controls (staff profile) -->
                        <template v-if="mode === 'staff' && canManage">
                            <button type="button" class="btn btn-white border" @click="emit('action', 'pin')">
                                <Icon icon="ri:lock-password-line" class="me-1" />
                                {{ overview.subject?.can_use_pin ? 'Change PIN' : 'Set PIN' }}
                            </button>
                            <button
                                v-if="overview.subject?.membership_status !== 'suspended'"
                                type="button"
                                class="btn btn-soft-danger border border-danger-subtle"
                                @click="emit('action', 'suspend')"
                            >
                                Suspend
                            </button>
                            <button
                                v-else
                                type="button"
                                class="btn btn-outline-success"
                                @click="emit('action', 'reactivate')"
                            >
                                Reactivate
                            </button>
                        </template>

                        <!-- Worker shortcut to grant POS login or view linked staff account -->
                        <template v-else-if="mode === 'worker' && canManage">
                            <router-link
                                v-if="overview.subject?.membership_encrypted_id || overview.subject?.membership_id"
                                :to="`/staff/${overview.subject.membership_encrypted_id || overview.subject.membership_id}`"
                                class="btn btn-white border"
                            >
                                <Icon icon="ri:user-settings-line" class="me-1" /> POS account
                            </router-link>
                            <router-link
                                v-else
                                :to="{ path: '/staff/add', query: { name: overview.subject?.name, phone: overview.subject?.phone, job_title: overview.subject?.job_title } }"
                                class="btn btn-primary"
                            >
                                <Icon icon="ri:user-add-line" class="me-1" /> Grant POS login
                            </router-link>
                        </template>
                    </div>
                </div>
            </div>

            <!-- 2. NEEDS A LOOK (4 DASHBOARD WARNING LIGHTS) + 5-METRIC SPEEDOMETER -->
            <div class="staff-dash-section">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                    <span class="text-uppercase font-size-12 fw-semibold text-muted" style="letter-spacing: 0.04em;">
                        Needs a look · Click any card to inspect
                    </span>
                    <span class="text-muted font-size-13">
                        {{ overview.window?.from }} – {{ overview.window?.to }}
                    </span>
                </div>

                <div class="row g-3 mb-3">
                    <div v-for="card in overview.attention || []" :key="card.key" class="col-sm-6 col-xl-3">
                        <button
                            type="button"
                            class="attention-tile"
                            @click="goToSection(card.section)"
                        >
                            <span class="attention-tile-icon" :class="severityIconClass(card.severity)">
                                <Icon :icon="attentionIcon(card)" class="fs-4" />
                            </span>
                            <div class="flex-grow-1 min-w-0">
                                <div class="d-flex align-items-center justify-content-between gap-1">
                                    <span class="text-muted font-size-13 text-truncate">{{ card.title }}</span>
                                    <Icon icon="ri:arrow-right-s-line" class="text-muted fs-5 flex-shrink-0" />
                                </div>
                                <div class="fw-bold font-size-15 mt-1 text-truncate" :class="severityValueClass(card.severity)">
                                    {{ card.value }}
                                </div>
                                <div class="text-muted font-size-12 mt-1">
                                    {{ card.detail }}
                                </div>
                            </div>
                        </button>
                    </div>
                </div>

                <div class="staff-speedometer-strip">
                    <button
                        v-for="m in overview.speedometer || []"
                        :key="m.key"
                        type="button"
                        class="staff-speedo-cell"
                        @click="goToSection(m.section)"
                    >
                        <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <div class="d-flex align-items-center gap-2 min-w-0">
                                <span class="staff-speedo-icon">
                                    <Icon :icon="speedometerIcon(m.key)" class="fs-6" />
                                </span>
                                <span class="text-muted font-size-13 text-truncate">{{ m.label }}</span>
                            </div>
                            <span
                                v-if="m.delta_pct !== null && m.delta_pct !== undefined"
                                class="badge rounded-pill font-size-12 px-2 flex-shrink-0"
                                :class="deltaBadgeClass(m)"
                            >
                                {{ formatDelta(m.delta_pct) }}
                            </span>
                        </div>
                        <div class="staff-speedo-value" :class="toneValueClass(m.tone)">
                            {{ m.formatted_value }}
                        </div>
                        <div class="text-muted font-size-12 mt-1 text-truncate">
                            {{ m.sub }}
                        </div>
                    </button>
                </div>
            </div>

            <!-- 3. DAILY PACE TREND + PAYMENT CHANNELS / TOP SERVICES MIX -->
            <div class="staff-dash-section">
                <div class="row g-3">
                    <div class="col-xl-7">
                        <div class="staff-dash-chart-box">
                            <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-2">
                                <div>
                                    <h5 class="font-size-16 fw-semibold text-black mb-1">{{ trendHeading }}</h5>
                                    <p class="text-muted font-size-13 mb-0">
                                        {{ overview.window?.from }} – {{ overview.window?.to }} vs prior {{ windowDays }} days (dashed)
                                    </p>
                                </div>

                                <!-- Hybrid toggle between POS sales and commission earned -->
                                <div v-if="overview.persona === 'hybrid'" class="btn-group" role="group" aria-label="Trend metric">
                                    <button
                                        type="button"
                                        class="btn btn-sm font-size-13"
                                        :class="trendMetric === 'sales' ? 'btn-primary' : 'btn-white border'"
                                        @click="trendMetric = 'sales'"
                                    >
                                        POS sales
                                    </button>
                                    <button
                                        type="button"
                                        class="btn btn-sm font-size-13"
                                        :class="trendMetric === 'commission' ? 'btn-primary' : 'btn-white border'"
                                        @click="trendMetric = 'commission'"
                                    >
                                        Commission
                                    </button>
                                </div>
                            </div>

                            <div class="d-flex flex-wrap gap-3 font-size-13 text-muted mb-3">
                                <span>
                                    Window total:
                                    <strong class="text-dark">{{ formatKES(trendSummary.total, { decimals: 0 }) }}</strong>
                                </span>
                                <span>
                                    Avg / day:
                                    <strong class="text-dark">{{ formatKES(trendSummary.avg, { decimals: 0 }) }}</strong>
                                </span>
                                <span v-if="trendSummary.peakLabel && trendSummary.peakVal > 0">
                                    Peak:
                                    <strong class="text-dark">{{ formatKES(trendSummary.peakVal, { decimals: 0 }) }}</strong>
                                    ({{ trendSummary.peakLabel }})
                                </span>
                            </div>

                            <div class="flex-grow-1">
                                <TrendCompareChart
                                    v-if="trendPoints.length"
                                    :points="trendPoints"
                                    :name="`Selected ${windowDays}d`"
                                    :previous-name="`Prior ${windowDays}d`"
                                    :compare="true"
                                    :color="trendMetric === 'commission' ? '#10b981' : '#1976f3'"
                                    :height="260"
                                    :format="formatTrendTooltip"
                                    :axis-format="formatTrendAxis"
                                />
                                <div v-else class="text-center text-muted py-5 font-size-14">
                                    No daily activity recorded inside this window yet.
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-xl-5">
                        <div class="staff-dash-chart-box">
                            <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
                                <div>
                                    <h5 class="font-size-16 fw-semibold text-black mb-1">{{ mixHeading }}</h5>
                                    <p class="text-muted font-size-13 mb-0">{{ mixSubheading }}</p>
                                </div>

                                <div v-if="overview.persona === 'hybrid'" class="btn-group" role="group" aria-label="Mix view">
                                    <button
                                        type="button"
                                        class="btn btn-sm font-size-13"
                                        :class="mixTab === 'services' ? 'btn-primary' : 'btn-white border'"
                                        @click="mixTab = 'services'"
                                    >
                                        Top services
                                    </button>
                                    <button
                                        type="button"
                                        class="btn btn-sm font-size-13"
                                        :class="mixTab === 'channels' ? 'btn-primary' : 'btn-white border'"
                                        @click="mixTab = 'channels'"
                                    >
                                        Payment mix
                                    </button>
                                </div>
                            </div>

                            <!-- Commission / Hybrid Top 5 Services Progress Bars -->
                            <template v-if="showServicesMix">
                                <div v-if="topServiceItems.length" class="d-flex flex-column gap-3">
                                    <div v-for="srv in topServiceItems" :key="srv.id">
                                        <div class="d-flex align-items-center justify-content-between gap-2 font-size-14 mb-1">
                                            <span class="fw-medium text-dark d-flex align-items-center gap-2 min-w-0">
                                                <img
                                                    v-if="srv.imageUrl"
                                                    :src="srv.imageUrl"
                                                    :alt="srv.label"
                                                    class="rounded object-fit-cover flex-shrink-0"
                                                    style="width: 30px; height: 30px; border: 1px solid #e6e9ef;"
                                                />
                                                <span v-else class="staff-speedo-icon" style="width: 30px; height: 30px;">
                                                    <Icon :icon="srv.isOthers ? 'ri:stack-line' : 'ri:scissors-2-line'" class="fs-6" />
                                                </span>
                                                <span class="text-truncate">{{ srv.label }}</span>
                                                <span class="text-muted font-size-13 fw-normal flex-shrink-0">({{ srv.jobsCount }})</span>
                                            </span>
                                            <span class="fw-semibold text-dark font-size-13 flex-shrink-0">
                                                {{ formatKES(srv.value, { decimals: 0 }) }}
                                                <span class="text-muted fw-normal">· {{ srv.sharePct }}%</span>
                                            </span>
                                        </div>
                                        <div class="cadence-bar-track" role="progressbar" :aria-valuenow="srv.sharePct" aria-valuemin="0" aria-valuemax="100">
                                            <div
                                                class="cadence-bar-fill"
                                                :style="{
                                                    width: `${srv.value > 0 ? Math.max(4, srv.sharePct) : 0}%`,
                                                    backgroundColor: srv.isOthers ? '#94a3b8' : '#1976f3',
                                                }"
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                                <div v-else class="text-center text-muted py-5 font-size-14">
                                    No completed service commissions in the selected date range.
                                </div>

                                <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center font-size-13">
                                    <span class="text-muted">{{ overview.subject?.assigned_services_count || 0 }} assigned services</span>
                                    <button type="button" class="btn btn-link p-0 font-size-13 text-decoration-none fw-medium" @click="goToSection('commissions')">
                                        Manage rates <Icon icon="ri:arrow-right-line" />
                                    </button>
                                </div>
                            </template>

                            <!-- Login / Hybrid Payment Channels Mix -->
                            <template v-else>
                                <div v-if="(overview.mix?.payment_channels || []).length" class="d-flex flex-column gap-3">
                                    <div v-for="ch in overview.mix.payment_channels" :key="ch.method">
                                        <div class="d-flex align-items-center justify-content-between font-size-14 mb-1">
                                            <span class="fw-medium text-dark d-flex align-items-center gap-2">
                                                <Icon :icon="channelIcon(ch.method)" class="text-primary fs-5" />
                                                {{ ch.label }}
                                                <span class="text-muted font-size-13 fw-normal">({{ ch.count }})</span>
                                            </span>
                                            <span class="fw-semibold text-dark font-size-13">
                                                {{ formatKES(ch.amount_kes, { decimals: 0 }) }}
                                                <span class="text-muted fw-normal">· {{ ch.share_pct }}%</span>
                                            </span>
                                        </div>
                                        <div class="cadence-bar-track">
                                            <div
                                                class="cadence-bar-fill"
                                                :style="{ width: `${Math.max(4, ch.share_pct)}%`, backgroundColor: channelColor(ch.method) }"
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                                <div v-else class="text-center text-muted py-5 font-size-14">
                                    No payments collected in the selected date range.
                                </div>

                                <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center font-size-13">
                                    <span class="text-muted">Recorded checkout tenders</span>
                                    <button type="button" class="btn btn-link p-0 font-size-13 text-decoration-none fw-medium" @click="goToSection('sales')">
                                        Inspect receipts <Icon icon="ri:arrow-right-line" />
                                    </button>
                                </div>
                            </template>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 4. CADENCE: TIME-OF-DAY BLOCKS + WEEKDAY WORK DISTRIBUTION -->
            <div class="staff-dash-section">
                <div class="row g-3">
                    <div class="col-xl-6">
                        <div class="staff-dash-chart-box">
                            <div class="d-flex align-items-center justify-content-between mb-3">
                                <div>
                                    <h5 class="font-size-16 fw-semibold text-black mb-1">When they are busiest</h5>
                                    <p class="text-muted font-size-13 mb-0">Activity by Nairobi time of day</p>
                                </div>
                                <Icon icon="ri:time-line" class="fs-4 text-muted" />
                            </div>

                            <div class="d-flex flex-column gap-3">
                                <div v-for="tb in overview.cadence?.time_blocks || []" :key="tb.key">
                                    <div class="d-flex align-items-center justify-content-between font-size-13 mb-1">
                                        <span class="fw-medium text-dark">{{ tb.label }}</span>
                                        <span class="text-muted">
                                            <strong class="text-dark">{{ tb.count }}</strong>
                                            · {{ formatKES(tb.amount_kes, { decimals: 0 }) }}
                                            ({{ tb.share_pct }}%)
                                        </span>
                                    </div>
                                    <div class="cadence-bar-track">
                                        <div
                                            class="cadence-bar-fill bg-primary"
                                            :style="{ width: `${tb.count > 0 ? Math.max(4, tb.share_pct) : 0}%` }"
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-xl-6">
                        <div class="staff-dash-chart-box">
                            <div class="d-flex align-items-center justify-content-between mb-3">
                                <div>
                                    <h5 class="font-size-16 fw-semibold text-black mb-1">Day-of-week rhythm</h5>
                                    <p class="text-muted font-size-13 mb-0">Where volume peaks across the week</p>
                                </div>
                                <Icon icon="ri:calendar-check-line" class="fs-4 text-muted" />
                            </div>

                            <div class="weekday-bars flex-grow-1 pt-2">
                                <div
                                    v-for="wd in overview.cadence?.weekdays || []"
                                    :key="wd.key"
                                    class="weekday-col"
                                    :title="`${wd.label}: ${wd.count} · ${formatKES(wd.amount_kes, { decimals: 0 })}`"
                                >
                                    <span class="font-size-13 fw-bold text-dark">{{ wd.count }}</span>
                                    <div class="weekday-rail">
                                        <div
                                            class="weekday-fill"
                                            :class="wd.key === busiestWeekdayKey && wd.count > 0 ? 'bg-primary' : 'bg-info bg-opacity-50'"
                                            :style="{ height: `${weekdayHeightPct(wd.count)}%` }"
                                        ></div>
                                    </div>
                                    <span class="font-size-13 text-muted fw-medium">{{ wd.label }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 5. NOTABLE EVENTS & EXCEPTIONS -->
            <div class="staff-dash-section">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                    <div>
                        <h5 class="font-size-16 fw-semibold text-black mb-1">Notable events &amp; exceptions</h5>
                        <p class="text-muted font-size-13 mb-0">Drawer differences, unverified digital receipts, voids, rate changes, and recent logs.</p>
                    </div>
                    <button type="button" class="btn btn-outline-soft-secondary d-inline-flex align-items-center gap-1" @click="goToSection('activity')">
                        <Icon icon="ri:history-line" />
                        <span>View full logs</span>
                        <Icon icon="ri:arrow-right-line" />
                    </button>
                </div>

                <div v-if="!(overview.events || []).length" class="border rounded-3 p-4 text-center bg-light bg-opacity-50">
                    <Icon icon="ri:checkbox-circle-line" class="fs-2 text-success mb-2" />
                    <div class="fw-semibold text-dark font-size-14 mb-1">Clean slate for {{ overview.window?.from }} – {{ overview.window?.to }}</div>
                    <p class="text-muted font-size-13 mb-0">No cash variances, flagged payments, voids, or recent exceptions found.</p>
                </div>

                <template v-else>
                    <!-- Table Search & Filters Bar (outside overflow-hidden so dropdowns never clip) -->
                    <div class="mb-2 d-flex flex-wrap align-items-stretch gap-2 staff-dash-toolbar">
                        <div class="search-box mb-0 me-0 flex-grow-1" style="min-width: 210px;">
                            <div class="position-relative">
                                <input
                                    v-model="eventQuery"
                                    type="text"
                                    class="form-control bg-light rounded"
                                    style="padding-right: 34px;"
                                    placeholder="Search events or details..."
                                    spellcheck="false"
                                    aria-label="Search notable events"
                                />
                                <i class="bx bx-search-alt search-icon fs-4"></i>
                                <i
                                    v-if="eventQuery"
                                    title="Clear search"
                                    style="right: 12px; left: unset;"
                                    class="mdi mdi-close search-icon cursor-pointer fs-4"
                                    @click="eventQuery = ''"
                                ></i>
                            </div>
                        </div>

                        <div v-if="eventTypeOptions.length" class="position-relative d-flex flex-shrink-0">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:price-tag-3-line" class="fs-5" :class="{ 'text-primary': !!eventTypeFilter }" />
                                <span :class="{ 'text-primary': !!eventTypeFilter }">{{ eventTypeFilter || 'Type' }}</span>
                                <i class="mdi mdi-chevron-down fs-5"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 190px; max-height: 260px; overflow-y: auto;">
                                <h6 class="dropdown-header">Event Type</h6>
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: !eventTypeFilter }"
                                    @click="eventTypeFilter = ''"
                                >
                                    All types
                                </a>
                                <a
                                    v-for="tp in eventTypeOptions"
                                    :key="`evtp-${tp}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: eventTypeFilter === tp }"
                                    @click="eventTypeFilter = tp"
                                >
                                    {{ tp }}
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
                                <Icon icon="ri:alert-line" class="fs-5" :class="{ 'text-primary': !!eventSeverityFilter }" />
                                <span :class="{ 'text-primary': !!eventSeverityFilter }">{{ eventSeverityLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-5"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 175px;">
                                <h6 class="dropdown-header">Severity</h6>
                                <a
                                    v-for="opt in EVENT_SEVERITY_OPTIONS"
                                    :key="`evs-${opt.value || 'all'}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: eventSeverityFilter === opt.value }"
                                    @click="eventSeverityFilter = opt.value"
                                >
                                    {{ opt.label }}
                                </a>
                            </div>
                        </div>

                        <button
                            v-if="hasActiveEventFilters"
                            type="button"
                            class="btn btn-white border text-muted"
                            @click="clearEventFilters"
                        >
                            Clear
                        </button>
                    </div>

                    <div class="border rounded-3 overflow-hidden">
                        <div v-if="!filteredEvents.length" class="p-4 text-center bg-light bg-opacity-50">
                            <Icon icon="ri:search-line" class="fs-2 text-muted opacity-50 mb-2" />
                            <div class="fw-semibold text-dark font-size-14 mb-1">No matching events</div>
                            <p class="text-muted font-size-13 mb-3">Adjust your search or filters to inspect other events.</p>
                            <button type="button" class="btn btn-sm btn-white border" @click="clearEventFilters">Clear filters</button>
                        </div>

                        <div v-else class="table-responsive">
                        <table class="table table-hover verticle-middle mb-0 simple-log-table">
                            <thead class="table-light text-nowrap">
                                <tr>
                                    <th>When</th>
                                    <th>Type</th>
                                    <th>Event &amp; details</th>
                                    <th class="text-end">Amount</th>
                                    <th class="text-end">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr
                                    v-for="ev in filteredEvents"
                                    :key="ev.id"
                                    class="cursor-pointer"
                                    @click="goToSection(ev.section)"
                                >
                                    <td class="text-nowrap">
                                        <span class="d-block fw-semibold text-dark font-size-13">
                                            {{ ev.at ? formatDateTime(ev.at) : '—' }}
                                        </span>
                                        <small v-if="ev.at" class="text-muted">{{ smartDate(ev.at) }}</small>
                                    </td>
                                    <td class="text-nowrap">
                                        <span
                                            class="badge rounded-1 font-size-12 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1"
                                            :class="severityBadgeClass(ev.severity)"
                                        >
                                            <Icon :icon="eventIcon(ev)" class="font-size-13" />
                                            <span>{{ ev.badge }}</span>
                                        </span>
                                    </td>
                                    <td>
                                        <div class="fw-semibold text-dark font-size-14">{{ ev.title }}</div>
                                        <div class="text-muted font-size-13">{{ ev.detail }}</div>
                                    </td>
                                    <td
                                        class="text-end fw-semibold font-size-14 text-nowrap"
                                        :class="Number(ev.amount_kes) < 0 ? 'text-danger' : 'text-dark'"
                                    >
                                        <template v-if="ev.amount_kes !== null && ev.amount_kes !== undefined">
                                            {{ formatKES(ev.amount_kes, { decimals: 0 }) }}
                                        </template>
                                        <span v-else class="text-muted fw-normal">—</span>
                                    </td>
                                    <td class="text-end text-nowrap">
                                        <span class="text-primary fw-medium font-size-13 d-inline-flex align-items-center gap-1">
                                            View <Icon icon="ri:arrow-right-s-line" />
                                        </span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                </template>
            </div>
        </template>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffHomeDashboard — Adaptive "Car Dashboard" snapshot inside one
// unified flat-card, shared across Staff.Details (/staff/:id) and
// Staff.CommissionProfile (/staff/commissions/:workerId). Adapts
// cleanly across:
//   - login_only      (cashiers/waiters/managers without commissions)
//   - commission_only (login-less service workers)
//   - hybrid          (staff with both POS login & service commissions)
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { ref, computed, watch, onMounted } from 'vue'
import { format, subDays } from 'date-fns'
import StaffAPI from '@/api/staff'
import ServiceWorkersAPI from '@/api/serviceWorkers'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import TrendCompareChart from '@/components/Charts/Trend.Compare.chart.vue'
import { formatKES } from '@/utils/currency'
import { smartDate, formatDateTime } from '@/utils/dates'

const props = defineProps({
    mode: { type: String, required: true, validator: (v) => ['staff', 'worker'].includes(v) },
    targetId: { type: [String, Number], required: true },
    branches: { type: Array, default: () => [] },
    canManage: { type: Boolean, default: false },
    isSelf: { type: Boolean, default: false },
})

const emit = defineEmits(['navigate', 'action'])

const dateFrom = ref(subDays(new Date(), 29))
const dateTo = ref(new Date())
const selectedBranchId = ref('')
const loading = ref(true)
const refreshing = ref(false)
const loadError = ref('')
const overview = ref(null)

// Hybrid interactive toggles
const trendMetric = ref('sales')
const mixTab = ref('services')
const eventQuery = ref('')
const eventTypeFilter = ref('')
const eventSeverityFilter = ref('')

const EVENT_SEVERITY_OPTIONS = [
    { value: '', label: 'All severities' },
    { value: 'danger', label: 'High' },
    { value: 'warning', label: 'Attention' },
    { value: 'info', label: 'Info' },
]

const eventTypeOptions = computed(() =>
    [...new Set((overview.value?.events || []).map((ev) => ev.badge).filter(Boolean))].sort(),
)

const hasActiveEventFilters = computed(() =>
    !!(eventQuery.value.trim() || eventTypeFilter.value || eventSeverityFilter.value),
)

const eventSeverityLabel = computed(() =>
    eventSeverityFilter.value
        ? (EVENT_SEVERITY_OPTIONS.find((o) => o.value === eventSeverityFilter.value)?.label || 'Severity')
        : 'Severity',
)

function clearEventFilters() {
    eventQuery.value = ''
    eventTypeFilter.value = ''
    eventSeverityFilter.value = ''
}

const filteredEvents = computed(() => {
    const list = overview.value?.events || []
    const q = eventQuery.value.trim().toLowerCase()
    return list.filter((ev) => {
        if (eventTypeFilter.value && ev.badge !== eventTypeFilter.value) return false
        if (eventSeverityFilter.value && ev.severity !== eventSeverityFilter.value) return false
        if (!q) return true
        return [ev.badge, ev.title, ev.detail, ev.section]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q))
    })
})

const windowDays = computed(() => Math.max(1, Number(overview.value?.window?.days || 30)))

const SECTION_MAP = {
    jobs: 'commission-ledger',
    commission_history: 'commission-history',
    logs: 'activity',
    security: 'access',
}

function goToSection(rawSection) {
    const key = SECTION_MAP[rawSection] || rawSection || 'overview'
    emit('navigate', key)
}

async function fetchOverview() {
    if (!props.targetId) return
    const firstLoad = !overview.value
    if (firstLoad) loading.value = true
    else refreshing.value = true
    loadError.value = ''

    try {
        const params = {}
        if (dateFrom.value) params.from = format(dateFrom.value, 'yyyy-MM-dd')
        if (dateTo.value) params.to = format(dateTo.value, 'yyyy-MM-dd')
        if (selectedBranchId.value) params.branch_id = Number(selectedBranchId.value)

        const res = props.mode === 'worker'
            ? await ServiceWorkersAPI.overview(props.targetId, params)
            : await StaffAPI.overview(props.targetId, params)

        overview.value = res.data?.data || null

        if (overview.value?.persona === 'commission_only') {
            trendMetric.value = 'commission'
            mixTab.value = 'services'
        } else if (overview.value?.persona === 'login_only') {
            trendMetric.value = 'sales'
            mixTab.value = 'channels'
        } else if (overview.value?.persona === 'hybrid') {
            trendMetric.value = props.mode === 'worker' ? 'commission' : 'sales'
            mixTab.value = props.mode === 'worker' ? 'services' : 'channels'
        }
    } catch (err) {
        console.error('Error loading staff overview:', err)
        if (err.response?.status === 403) {
            loadError.value = 'Only the business owner or managers can inspect this performance overview.'
        } else {
            loadError.value = err.response?.data?.message || 'Unable to load snapshot right now.'
        }
    } finally {
        loading.value = false
        refreshing.value = false
    }
}

let dateTimer = null
watch([dateFrom, dateTo], () => {
    clearTimeout(dateTimer)
    dateTimer = setTimeout(fetchOverview, 50)
})

const personaLabel = computed(() => {
    switch (overview.value?.persona) {
        case 'hybrid': return 'POS login + Commissions'
        case 'commission_only': return 'Commission worker'
        default: return 'POS login'
    }
})

const dutyBadgeClass = computed(() => {
    const state = overview.value?.subject?.duty?.state
    if (state === 'on_shift') return 'bg-success-subtle text-success'
    if (state === 'active_jobs') return 'bg-primary-subtle text-primary'
    if (state === 'suspended') return 'bg-danger-subtle text-danger'
    if (state === 'invited') return 'bg-warning-subtle text-warning'
    return 'bg-light border text-muted'
})

const dutyDotClass = computed(() => {
    const state = overview.value?.subject?.duty?.state
    if (state === 'on_shift') return 'bg-success'
    if (state === 'active_jobs') return 'bg-primary'
    if (state === 'suspended') return 'bg-danger'
    if (state === 'invited') return 'bg-warning'
    return 'bg-secondary'
})

const trendHeading = computed(() => {
    if (overview.value?.persona === 'commission_only' || trendMetric.value === 'commission') {
        return 'Daily commission pace'
    }
    return 'Daily POS sales pace'
})

const trendPoints = computed(() => {
    const series = overview.value?.trend?.series || []
    if (!series.length) return []
    const isComm = overview.value?.persona === 'commission_only' || trendMetric.value === 'commission'
    return series.map((s) => ({
        label: s.label,
        value: isComm ? Number(s.commission_kes || 0) : Number(s.current_kes || 0),
        previous: isComm ? Number(s.prev_commission_kes || 0) : Number(s.prev_kes || 0),
    }))
})

const trendSummary = computed(() => {
    const t = overview.value?.trend
    if (!t) return { total: 0, avg: 0, peakVal: 0, peakLabel: '' }
    const isComm = overview.value?.persona === 'hybrid' && trendMetric.value === 'commission'
    const total = isComm ? Number(t.secondary_total_kes || 0) : Number(t.current_total_kes || 0)
    const avg = windowDays.value > 0 ? total / windowDays.value : 0

    let peakVal = Number(t.peak_day?.value_kes || 0)
    let peakLabel = t.peak_day?.label || ''
    if (isComm && (t.series || []).length) {
        let best = { val: 0, label: '' }
        for (const s of t.series) {
            const v = Number(s.commission_kes || 0)
            if (v > best.val) best = { val: v, label: s.label }
        }
        peakVal = best.val
        peakLabel = best.label
    }

    return { total, avg, peakVal, peakLabel }
})

const showServicesMix = computed(() => {
    if (overview.value?.persona === 'commission_only') return true
    if (overview.value?.persona === 'login_only') return false
    return mixTab.value === 'services'
})

const mixHeading = computed(() => (showServicesMix.value ? 'Top earning services' : 'Payment channels'))
const mixSubheading = computed(() => (
    showServicesMix.value
        ? 'Top 5 services by commission share (+ Others)'
        : 'Completed tenders collected across this window'
))

const topServiceItems = computed(() => (
    (overview.value?.mix?.top_services || []).map((r) => ({
        id: r.product_id || r.product_name,
        label: r.product_name,
        imageUrl: r.image_url || null,
        value: Number(r.commission_kes || 0),
        sharePct: Number(r.share_pct || 0),
        jobsCount: Number(r.jobs_count || 0),
        salesValue: Number(r.sales_value_kes || 0),
        servicesCount: Number(r.services_count || 0),
        isOthers: Boolean(r.is_others),
    }))
))

const maxWeekdayCount = computed(() => {
    const counts = (overview.value?.cadence?.weekdays || []).map((w) => Number(w.count || 0))
    return Math.max(1, ...counts)
})

const busiestWeekdayKey = computed(() => {
    let best = { key: '', count: 0 }
    for (const w of overview.value?.cadence?.weekdays || []) {
        if (Number(w.count || 0) > best.count) best = { key: w.key, count: Number(w.count || 0) }
    }
    return best.key
})

function weekdayHeightPct(count) {
    if (!count) return 0
    return Math.max(10, Math.round((Number(count) / maxWeekdayCount.value) * 100))
}

function formatTrendTooltip(v) {
    return formatKES(v, { decimals: 0 })
}

function formatTrendAxis(v) {
    const n = Number(v || 0)
    if (n >= 1000) return `${Math.round(n / 1000)}k`
    return String(Math.round(n))
}

function severityIconClass(severity) {
    if (severity === 'danger') return 'bg-danger-subtle text-danger'
    if (severity === 'warn') return 'bg-warning-subtle text-warning'
    if (severity === 'info') return 'bg-primary-subtle text-primary'
    return 'bg-success-subtle text-success'
}

function severityValueClass(severity) {
    if (severity === 'danger') return 'text-danger'
    if (severity === 'warn') return 'text-warning'
    return 'text-dark'
}

function severityBadgeClass(severity) {
    if (severity === 'danger') return 'bg-danger-subtle text-danger'
    if (severity === 'warn') return 'bg-warning-subtle text-warning'
    if (severity === 'info') return 'bg-primary-subtle text-primary'
    return 'bg-light border text-muted'
}

function toneValueClass(tone) {
    if (tone === 'danger') return 'text-danger'
    if (tone === 'warn') return 'text-warning'
    if (tone === 'success') return 'text-success'
    return 'text-dark'
}

function deltaBadgeClass(m) {
    if (m.key === 'cash_variance_kes') {
        return Number(m.value) < -0.99 ? 'bg-danger-subtle text-danger' : 'bg-light text-muted'
    }
    if (m.delta_direction === 'up') return 'bg-success-subtle text-success'
    if (m.delta_direction === 'down') return 'bg-danger-subtle text-danger'
    return 'bg-light text-muted'
}

function formatDelta(pct) {
    if (pct === null || pct === undefined) return ''
    if (pct > 0) return `+${pct}%`
    return `${pct}%`
}

function attentionIcon(card) {
    if (card?.icon && String(card.icon).startsWith('ri:')) return card.icon
    switch (card?.key) {
        case 'shift_cash': return 'ri:safe-2-line'
        case 'unverified_payments': return 'ri:smartphone-line'
        case 'voids_discounts': return 'ri:price-tag-3-line'
        case 'security_docs': return 'ri:shield-check-line'
        case 'rate_changes': return 'ri:percent-line'
        case 'active_pace': return 'ri:fire-line'
        case 'assigned_services': return 'ri:scissors-2-line'
        case 'profile_docs': return 'ri:id-card-line'
        default: return 'ri:information-line'
    }
}

function speedometerIcon(key) {
    switch (key) {
        case 'pos_sales_kes': return 'ri:shopping-bag-3-line'
        case 'receipts_count': return 'ri:bill-line'
        case 'avg_ticket_kes': return 'ri:receipt-line'
        case 'shifts_worked': return 'ri:time-line'
        case 'cash_variance_kes': return 'ri:scales-3-line'
        case 'commission_kes': return 'ri:money-dollar-circle-line'
        case 'jobs_count': return 'ri:task-line'
        case 'service_sales_kes': return 'ri:hand-coin-line'
        case 'avg_commission_kes': return 'ri:line-chart-line'
        case 'active_days': return 'ri:calendar-check-line'
        default: return 'ri:pulse-line'
    }
}

function channelIcon(method) {
    switch (method) {
        case 'mpesa': return 'ri:smartphone-line'
        case 'cash': return 'ri:money-dollar-box-line'
        case 'bank': return 'ri:bank-line'
        case 'card': return 'ri:bank-card-line'
        case 'credit': return 'ri:book-open-line'
        default: return 'ri:wallet-3-line'
    }
}

function channelColor(method) {
    switch (method) {
        case 'mpesa': return '#10b981'
        case 'cash': return '#1976f3'
        case 'bank': return '#6366f1'
        case 'card': return '#f59e0b'
        default: return '#64748b'
    }
}

function eventIcon(ev) {
    switch (ev?.kind) {
        case 'shift_variance': return 'ri:safe-2-line'
        case 'payment_flagged':
        case 'payment_unverified': return 'ri:smartphone-line'
        case 'commission_change': return 'ri:percent-line'
        case 'order_voided':
        case 'order_refunded':
        case 'order_cancelled': return 'ri:bill-line'
        default: return 'ri:history-line'
    }
}

watch(() => [props.mode, props.targetId], () => {
    overview.value = null
    fetchOverview()
})

onMounted(fetchOverview)
</script>
