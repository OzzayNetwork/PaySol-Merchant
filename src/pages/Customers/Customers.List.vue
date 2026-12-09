<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                    <h4 class="mb-sm-0 font-size-18 pb-1">Customers</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item text-muted">People</li>
                            <li class="breadcrumb-item active">Customers</li>
                        </ol>
                    </div>
                </div>

                <div class="d-flex flex-wrap align-items-center gap-2 staff-dash-toolbar">
                    <!-- Choose which stat cards show, and whether the chart row shows -->
                    <div class="dropdown">
                        <button
                            type="button"
                            class="btn btn-white d-inline-flex align-items-center gap-2"
                            data-bs-toggle="dropdown"
                            data-bs-auto-close="outside"
                            aria-expanded="false"
                            title="Choose what shows at the top"
                        >
                            <Icon icon="ri:equalizer-line" class="fs-5" />
                            <span class="d-none d-sm-inline">Customise</span>
                        </button>
                <div class="dropdown-menu dropdown-menu-end p-3" style="min-width: 260px;">
                    <div class="d-flex align-items-center justify-content-between mb-2">
                        <h6 class="mb-0 font-size-13 fw-bold text-dark">Stats to show</h6>
                        <a href="javascript:void(0);" class="font-size-12" @click="resetCards">Reset</a>
                    </div>
                    <div v-for="def in CARD_DEFS" :key="def.key" class="form-check mb-2">
                        <input
                            :id="`cust-card-${def.key}`"
                            class="form-check-input cursor-pointer"
                            type="checkbox"
                            :checked="visibleCards.includes(def.key)"
                            @change="toggleCard(def.key)"
                        />
                        <label class="form-check-label font-size-13 cursor-pointer d-flex align-items-center gap-2" :for="`cust-card-${def.key}`">
                            <Icon :icon="def.icon" :style="{ color: def.tone }" />{{ def.label }}
                        </label>
                    </div>
                </div>
                    </div>

                    <button
                        type="button"
                        class="btn btn-primary d-inline-flex align-items-center gap-1 fw-semibold"
                        @click="openAddModal"
                    >
                        <Icon icon="ri:user-add-line" class="fs-5" />
                        <span>Add Customer</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <div class="d-flex flex-column gap-3">
    <!-- Top KPI strip (same cards as Floor & Tables): whole-book figures; pick under "Customise" -->
    <div v-if="statCards.length" class="row g-3">
        <div v-for="card in statCards" :key="card.key" :class="cardColClass">
            <div
                class="card mini-stats-wid flat-card mb-0 h-100"
                :class="{ 'stat-clickable': !!card.action, 'stat-active': card.active }"
                :role="card.action ? 'button' : undefined"
                :title="card.action ? card.actionHint : undefined"
                @click="card.action?.()"
            >
                <div class="card-body">
                    <div class="d-flex align-items-center">
                        <div class="flex-grow-1 min-w-0">
                            <p class="text-muted fw-medium mb-1 text-truncate font-size-13">{{ card.label }}</p>
                            <template v-if="summaryLoading && !summary">
                                <SkeletonLoader type="text" width="55%" height="22px" class="my-1" />
                                <SkeletonLoader type="text" width="70%" height="11px" />
                            </template>
                            <template v-else>
                                <h4 class="mb-0 text-truncate font-size-20 fw-bold ledger-day-num" :class="card.valueClass || 'text-dark'">
                                    {{ card.value }}
                                </h4>
                                <p class="font-size-12 mb-0 mt-1 text-muted text-truncate">{{ card.note }}</p>
                            </template>
                        </div>
                        <span class="avatar-sm flex-shrink-0 ms-2">
                            <span class="avatar-title rounded-circle tone-chip font-size-22" :style="{ '--tone': card.tone }">
                                <Icon :icon="card.icon" />
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>


    <!-- Sliding section tabs with counts (like Floor & Tables' sections) -->
    <nav v-tab-ink class="page-tabs" role="tablist" aria-label="Customer groups">
        <button
            v-for="seg in segments"
            :key="seg.key"
            type="button"
            class="page-tab"
            :class="{ active: activeSegment === seg.key }"
            role="tab"
            :aria-selected="activeSegment === seg.key"
            @click="pickSegment(seg.key)"
        >
            <Icon :icon="activeSegment === seg.key ? seg.iconActive : seg.icon" class="fs-5" :style="seg.tone ? { color: seg.tone } : null" />
            <span>{{ seg.label }}</span>
            <span class="count" :class="{ 'is-zero': !seg.count }">{{ seg.count === null ? '…' : Number(seg.count).toLocaleString('en-KE') }}</span>
        </button>
    </nav>

    <!-- Main card: toolbar with List | Insights, then the table or the charts -->
    <div class="row">
        <div class="col-12">
            <div class="card flat-card mb-0">
                <div class="card-body border-bottom">
                    <div class="d-flex gap-2 gap-md-3 align-items-center staff-dash-toolbar">
                        <!-- View switcher (same control as Floor plan | Cards | Table) -->
                        <div class="ps-segmented flex-shrink-0" role="group" aria-label="Customers view">
                            <button
                                type="button"
                                class="ps-segmented-btn"
                                :class="{ 'is-active': view === 'list' }"
                                title="Customer list"
                                @click="setView('list')"
                            >
                                <Icon icon="ri:list-check-2" class="fs-5" />
                                <span class="d-none d-sm-inline">List</span>
                            </button>
                            <button
                                type="button"
                                class="ps-segmented-btn"
                                :class="{ 'is-active': view === 'insights' }"
                                title="Charts about your customers"
                                @click="setView('insights')"
                            >
                                <Icon icon="ri:bar-chart-box-line" class="fs-5" />
                                <span class="d-none d-sm-inline">Insights</span>
                            </button>
                        </div>

                        <button
                            type="button"
                            title="Refresh customers"
                            class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0"
                            @click="loadCustomers()"
                        >
                            <span class="avatar-title bg-transparent text-reset">
                                <Icon icon="boxicons:refresh-ccw" class="fs-4" />
                            </span>
                        </button>

                        <div v-if="view === 'insights'" class="flex-grow-1 d-flex align-items-center gap-3 flex-wrap" style="min-width: 0;">
                            <span class="text-muted font-size-12 d-none d-lg-inline text-truncate">
                                <Icon icon="ri:cursor-line" class="me-1" />Point at any chart to read it in words; click to list those customers.
                            </span>
                            <!-- Period for the charts: the shared date picker, at the far right. Up to 31 days the
                                 charts go by day; a Days | Weekdays switch then adds them up Mon–Sun. -->
                            <div class="ms-auto d-flex align-items-center gap-2 flex-shrink-0">
                                <div v-if="insights?.granularity === 'day'" class="ps-segmented" role="tablist" aria-label="Group the days">
                                    <button type="button" class="ps-segmented-btn" :class="{ 'is-active': !insightsByWeekday }" @click="insightsByWeekday = false">Days</button>
                                    <button type="button" class="ps-segmented-btn" :class="{ 'is-active': insightsByWeekday }" @click="insightsByWeekday = true">Weekdays</button>
                                </div>
                                <DateRangePicker v-model:dateFrom="insightsFrom" v-model:dateTo="insightsTo" month-presets />
                            </div>
                        </div>
                        <div v-else class="flex-grow-1" style="min-width: 0;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form class="input-group bg-light rounded pb-0 flex-nowrap" @submit.prevent="loadCustomers()">
                                        <div class="flex-grow-1">
                                            <input
                                                v-model="searchQuery"
                                                style="border-radius: 0px; padding-right: 35px;"
                                                type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search by name, phone, email or customer number..."
                                                spellcheck="false"
                                                aria-label="Search customers"
                                                @input="onSearchInput"
                                            >
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i
                                                v-if="searchQuery !== ''"
                                                title="Clear search"
                                                style="right: 15px; left: unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="searchQuery = ''; loadCustomers()"
                                            ></i>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <!-- Desktop filters (xl+), beside the search like Receipts -->
                        <div v-if="view === 'list'" class="d-none d-xl-flex align-items-center gap-2 flex-shrink-0">
                        <!-- Birthdays by month -->
                        <div class="dropdown">
                            <button
                                type="button"
                                class="btn fw-bold d-inline-flex align-items-center gap-2 filter-btn text-nowrap"
                                :class="birthMonth ? 'btn-soft-primary is-on' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:cake-2-line" class="fs-6" />
                                <span>{{ birthMonth ? `Birthdays · ${MONTHS[birthMonth - 1]}` : 'Birthdays' }}</span>
                                <i class="mdi mdi-chevron-down"></i>
                            </button>
                            <div class="dropdown-menu p-2" style="min-width: 220px; max-height: 60vh; overflow-y: auto;">
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2 fw-semibold" :class="{ active: birthMonth === currentMonth }" @click="setBirthMonth(currentMonth, $event)">
                                    🎂 This month ({{ MONTHS[currentMonth - 1] }})
                                </a>
                                <div class="dropdown-divider"></div>
                                <a
                                    v-for="(m, i) in MONTHS"
                                    :key="`bm-${m}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-1"
                                    :class="{ active: birthMonth === i + 1 }"
                                    @click="setBirthMonth(i + 1, $event)"
                                >{{ m }}</a>
                                <template v-if="birthMonth">
                                    <div class="dropdown-divider"></div>
                                    <a href="javascript:void(0);" class="dropdown-item rounded py-2 text-muted" @click="setBirthMonth(0, $event)">Any birthday</a>
                                </template>
                            </div>
                        </div>

                        <!-- Gender -->
                        <div class="dropdown">
                            <button
                                type="button"
                                class="btn fw-bold d-inline-flex align-items-center gap-2 filter-btn text-nowrap"
                                :class="genderFilter ? 'btn-soft-primary is-on' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:user-heart-line" class="fs-6" />
                                <span>{{ genderFilter ? (genderFilter === 'unspecified' ? 'Gender not given' : genderLabel(genderFilter)) : 'Gender' }}</span>
                                <i class="mdi mdi-chevron-down"></i>
                            </button>
                            <div class="dropdown-menu p-2" style="min-width: 210px;">
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: !genderFilter }" @click="pickFilter('gender', '', $event)">Any gender</a>
                                <a
                                    v-for="g in genderOptions"
                                    :key="`g-${g.value}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2 d-flex align-items-center justify-content-between gap-2"
                                    :class="{ active: genderFilter === g.value }"
                                    @click="pickFilter('gender', g.value, $event)"
                                >
                                    <span>{{ g.label }}</span>
                                    <small v-if="g.count !== null" class="text-muted">{{ g.count }}</small>
                                </a>
                            </div>
                        </div>

                        <!-- Type -->
                        <div class="dropdown">
                            <button
                                type="button"
                                class="btn fw-bold d-inline-flex align-items-center gap-2 filter-btn text-nowrap"
                                :class="typeFilter ? 'btn-soft-primary is-on' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:group-line" class="fs-6" />
                                <span>{{ typeFilter === 'business' ? 'Organisations' : (typeFilter === 'individual' ? 'People' : 'Type') }}</span>
                                <i class="mdi mdi-chevron-down"></i>
                            </button>
                            <div class="dropdown-menu p-2" style="min-width: 190px;">
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: !typeFilter }" @click="pickFilter('type', '', $event)">All types</a>
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2 d-flex justify-content-between" :class="{ active: typeFilter === 'individual' }" @click="pickFilter('type', 'individual', $event)">
                                    <span>People</span><small class="text-muted">{{ summary?.by_type?.individual ?? '' }}</small>
                                </a>
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2 d-flex justify-content-between" :class="{ active: typeFilter === 'business' }" @click="pickFilter('type', 'business', $event)">
                                    <span>Organisations</span><small class="text-muted">{{ summary?.by_type?.business ?? '' }}</small>
                                </a>
                            </div>
                        </div>

                        <!-- Standing (risk) -->
                        <div class="dropdown">
                            <button
                                type="button"
                                class="btn fw-bold d-inline-flex align-items-center gap-2 filter-btn text-nowrap"
                                :class="riskFilter ? 'btn-soft-primary is-on' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:shield-user-line" class="fs-6" />
                                <span>{{ activeRiskLabel }}</span>
                                <i class="mdi mdi-chevron-down"></i>
                            </button>
                            <div class="dropdown-menu p-2" style="min-width: 200px;">
                                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: !riskFilter }" @click="pickFilter('risk', '', $event)">All customers</a>
                                <a
                                    v-for="t in riskOptions"
                                    :key="`d-rk-${t.value}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item rounded py-2"
                                    :class="{ active: riskFilter === t.value }"
                                    @click="pickFilter('risk', t.value, $event)"
                                >{{ t.label }}</a>
                            </div>
                        </div>
                        </div>

                        <!-- Phones & tablets (< xl): every filter folded into one round button, like Receipts -->
                        <div v-if="view === 'list'" class="position-relative d-flex d-xl-none flex-shrink-0">
                            <button
                                type="button"
                                title="Filters"
                                aria-label="Filters"
                                class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                                data-bs-toggle="dropdown"
                                data-bs-auto-close="outside"
                                aria-expanded="false"
                            >
                                <span class="avatar-title bg-transparent text-reset"><i class="mdi mdi-filter-variant fs-4"></i></span>
                                <span v-if="activeFilterCount" class="filter-dot"></span>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-3 shadow-sm" style="min-width: 280px; max-height: 75vh; overflow-y: auto;">
                                <div class="mb-2">
                                    <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Birthdays</label>
                                    <select :value="birthMonth" class="form-select form-select-sm font-size-12" @change="setBirthMonth(Number($event.target.value))">
                                        <option :value="0">Any birthday</option>
                                        <option v-for="(m, i) in MONTHS" :key="`m-bm-${m}`" :value="i + 1">{{ m }}{{ i + 1 === currentMonth ? ' (this month)' : '' }}</option>
                                    </select>
                                </div>
                                <div class="mb-2">
                                    <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Gender</label>
                                    <select v-model="genderFilter" class="form-select form-select-sm font-size-12" @change="loadCustomers()">
                                        <option value="">Any gender</option>
                                        <option v-for="g in genderOptions" :key="`m-g-${g.value}`" :value="g.value">{{ g.label }}{{ g.count !== null ? ` (${g.count})` : '' }}</option>
                                    </select>
                                </div>
                                <div class="mb-2">
                                    <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Type</label>
                                    <select v-model="typeFilter" class="form-select form-select-sm font-size-12" @change="loadCustomers()">
                                        <option value="">All types</option>
                                        <option value="individual">People</option>
                                        <option value="business">Organisations</option>
                                    </select>
                                </div>
                                <div class="mb-2">
                                    <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Standing</label>
                                    <select v-model="riskFilter" class="form-select form-select-sm font-size-12" @change="loadCustomers()">
                                        <option value="">All customers</option>
                                        <option v-for="t in riskOptions" :key="`m-rk-${t.value}`" :value="t.value">{{ t.label }}</option>
                                    </select>
                                </div>
                                <button v-if="activeFilterCount" type="button" class="btn btn-sm btn-light border w-100 mt-2" @click="clearFilters">Clear all filters</button>
                            </div>
                        </div>

                        <!-- Columns control (desktop) -->
                        <div v-if="view === 'list'" class="dropdown position-relative d-none d-lg-flex flex-shrink-0">
                            <button
                                type="button"
                                title="Choose which columns to show"
                                class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2"
                                data-bs-toggle="dropdown"
                                data-bs-auto-close="outside"
                                aria-expanded="false"
                            >
                                <i class="mdi mdi-format-columns fs-5"></i>
                                <span class="d-none d-xxl-inline">Columns</span>
                                <i class="mdi mdi-chevron-down fs-5"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-3" style="min-width: 210px;">
                                <h6 class="dropdown-header px-0 pt-0">Columns to show</h6>
                                <div v-for="column in allColumns" :key="column.key" class="form-check mb-2">
                                    <input
                                        :id="`cust-col-${column.key}`"
                                        v-model="column.visible"
                                        class="form-check-input cursor-pointer"
                                        type="checkbox"
                                    />
                                    <label class="form-check-label font-size-13 cursor-pointer" :for="`cust-col-${column.key}`">
                                        {{ column.label }}
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- Insights view: walk-ins, birthdays, coming back, cohorts, staff, money owed, mix -->
                <div v-if="view === 'insights'" class="card-body insights-body">
                    <CustomersInsights
                        section="more"
                        :data="insights"
                        :loading="insightsLoading"
                        :by-weekday="insightsByWeekday"
                        :error="insightsError"
                        @retry="loadInsights"
                        @open-customer="(c) => openDrawer(c, 'overview')"
                        @filter="applyInsightFilter"
                    />
                </div>

                <template v-else>
                <!-- Birthday month bar: ‹ month › while the birthday filter is on -->
                <div v-if="birthMonth" class="card-body py-2 border-bottom bday-bar d-flex align-items-center justify-content-between gap-2 flex-wrap">
                    <div class="d-flex align-items-center gap-2">
                        <span class="fs-5">🎂</span>
                        <span class="fw-semibold text-dark">Birthdays in {{ MONTHS[birthMonth - 1] }}</span>
                        <span class="text-muted font-size-12">· {{ Number(meta.total || 0).toLocaleString('en-KE') }} {{ meta.total === 1 ? 'customer' : 'customers' }}, in date order</span>
                    </div>
                    <div class="d-flex align-items-center gap-1">
                        <button type="button" class="btn btn-sm btn-white px-2" title="Previous month" @click="shiftBirthMonth(-1)"><i class="mdi mdi-chevron-left"></i></button>
                        <button v-if="birthMonth !== currentMonth" type="button" class="btn btn-sm btn-white" @click="setBirthMonth(currentMonth)">This month</button>
                        <button type="button" class="btn btn-sm btn-white px-2" title="Next month" @click="shiftBirthMonth(1)"><i class="mdi mdi-chevron-right"></i></button>
                    </div>
                </div>

                <!-- Sub-header count + per page (same as Receipts) -->
                <div class="px-3 px-md-4 py-2 bg-light border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-12 text-muted">
                    <div class="d-flex flex-wrap align-items-center gap-2">
                        <div v-if="loading && !customers.length">
                            <SkeletonLoader type="text" :lines="1" height="10px" width="160px" />
                        </div>
                        <span v-else>
                            Showing <strong class="text-dark">{{ showingFrom }}–{{ showingTo }}</strong> of
                            <strong class="text-dark">{{ Number(meta.total || 0).toLocaleString('en-KE') }}</strong>
                            {{ meta.total === 1 ? 'customer' : 'customers' }}
                        </span>

                        <template v-if="chips.length">
                            <span class="text-muted">· Filters:</span>
                            <span
                                v-for="c in chips"
                                :key="c.key"
                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                                :style="chipStyle"
                            >
                                <span>{{ c.label }}</span>
                                <a href="javascript:void(0);" class="d-inline-flex align-items-center" style="color: #2164f3;" @click="c.clear()"><i class="mdi mdi-close"></i></a>
                            </span>
                            <a v-if="chips.length > 1" href="javascript:void(0);" class="font-size-12" @click="clearFilters">Clear all</a>
                        </template>
                    </div>

                    <div class="d-flex align-items-center gap-2">
                        <span>Per page:</span>
                        <select v-model.number="perPage" class="form-select form-select-sm font-size-12" style="width: auto;" @change="loadCustomers(1)">
                            <option :value="20">20</option>
                            <option :value="50">50</option>
                            <option :value="100">100</option>
                        </select>
                    </div>
                </div>

                <div class="card-body p-0" style="min-height: 45vh;">
                    <div v-if="loadError" class="text-center p-5">
                        <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
                        <h5 class="fw-bold text-dark">Could not load customers</h5>
                        <p class="text-muted mb-3">{{ loadError }}</p>
                        <button type="button" class="btn btn-white" @click="loadCustomers()">Try again</button>
                    </div>

                    <div v-else-if="!loading && !sortedCustomers.length" class="text-center p-5">
                        <Icon icon="ri:group-line" class="text-black opacity-25" style="font-size: 92px;" />
                        <h4 class="fw-bold text-dark mb-2">{{ chips.length ? 'No customers match those filters' : 'No customers yet' }}</h4>
                        <p class="text-muted mb-3">
                            {{ chips.length
                                ? 'Try a different search or clear the filters.'
                                : 'Save your regulars once — their loyalty points, tabs and delivery address are then a tap away at the counter.' }}
                        </p>
                        <button v-if="chips.length" type="button" class="btn btn-white me-2" @click="clearFilters">Clear filters</button>
                        <button type="button" class="btn btn-primary" @click="openAddModal">
                            <Icon icon="ri:user-add-line" class="me-1" />
                            <span>Add first customer</span>
                        </button>
                    </div>

                    <template v-else>
                        <!-- Desktop table -->
                        <div class="table-responsive d-none d-md-block">
                            <table class="table verticle-middle table-hover mb-0 simple-log-table">
                                <thead class="text-nowrap">
                                    <tr>
                                        <th class="sortable" @click="toggleSort('name')">
                                            Customer <i v-if="sortBy === 'name'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th v-if="col('contact')">Contact</th>
                                        <th v-if="col('attention')">Needs attention</th>
                                        <th v-if="col('gender')">Gender</th>
                                        <th v-if="col('loyalty')" class="sortable" @click="toggleSort('loyalty')">
                                            Loyalty <i v-if="sortBy === 'loyalty'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th v-if="col('owed')" class="sortable text-end" @click="toggleSort('owed')">
                                            Owed <i v-if="sortBy === 'owed'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th v-if="col('standing')">Standing</th>
                                        <th v-if="col('lastVisit')" class="sortable" @click="toggleSort('recent')">
                                            Last visit <i v-if="sortBy === 'recent'" class="mdi ms-1" :class="sortIcon"></i>
                                        </th>
                                        <th class="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody v-if="loading && !customers.length">
                                    <tr v-for="n in 6" :key="`csk-${n}`">
                                        <td v-for="s in colSpan" :key="s"><SkeletonLoader type="text" :lines="1" height="12px" width="84px" /></td>
                                    </tr>
                                </tbody>
                                <tbody v-else>
                                    <tr
                                        v-for="c in sortedCustomers"
                                        :key="c.id"
                                        class="staff-row"
                                        :class="{ 'row-overdue': isOverdue(c) }"
                                        @click="openDrawer(c, 'overview')"
                                    >
                                        <td>
                                            <div class="d-flex align-items-center gap-2">
                                                <div class="avatar-xs flex-shrink-0">
                                                    <span class="avatar-title rounded-circle bg-soft-primary text-primary fw-semibold font-size-11">
                                                        <Icon v-if="c.customer_type === 'business'" icon="ri:building-2-line" class="font-size-14" />
                                                        <template v-else>{{ initialsOf(c.name) }}</template>
                                                    </span>
                                                </div>
                                                <div class="min-w-0">
                                                    <div class="fw-semibold text-dark text-truncate d-flex align-items-center gap-1">
                                                        {{ c.name }}
                                                        <span
                                                            v-if="birthdayTag(c)"
                                                            class="badge font-size-10 fw-semibold px-2 py-1 rounded-pill bday-tag"
                                                            :class="{ 'is-today': birthdayTag(c).today }"
                                                            :title="`Birthday: ${birthdayLabel(c.birth_month, c.birth_day)}`"
                                                        >🎂 {{ birthdayTag(c).text }}</span>
                                                    </div>
                                                    <small class="text-muted">
                                                        <template v-if="c.customer_type === 'business'">Organisation{{ c.industry ? ` · ${c.industry}` : '' }}{{ c.payment_terms_days ? ` · pays within ${c.payment_terms_days} days` : '' }}</template>
                                                        <template v-else><span class="font-monospace">{{ c.customer_number || '—' }}</span> · Person</template>
                                                    </small>
                                                </div>
                                            </div>
                                        </td>
                                        <td v-if="col('contact')">
                                            <div class="font-size-13 text-dark">{{ c.phone || '—' }}</div>
                                            <small v-if="c.customer_type === 'business' && c.contact_person_name" class="text-muted text-truncate d-block" style="max-width: 190px;">
                                                {{ c.contact_person_name }}{{ c.contact_person_role ? ` · ${c.contact_person_role}` : '' }}
                                            </small>
                                            <small v-else-if="c.email" class="text-muted text-truncate d-block" style="max-width: 190px;">{{ c.email }}</small>
                                        </td>
                                        <td v-if="col('attention')" @click.stop>
                                            <div v-if="attentionPills(c).length" class="d-flex flex-wrap gap-1" style="max-width: 280px;">
                                                <button
                                                    v-for="p in attentionPills(c)"
                                                    :key="p.key"
                                                    type="button"
                                                    class="att-pill"
                                                    :style="{ '--tone': p.tone }"
                                                    :title="p.hint"
                                                    @click="onPill(c, p)"
                                                >
                                                    <Icon :icon="p.icon" />{{ p.label }}
                                                </button>
                                            </div>
                                            <span v-else class="text-muted font-size-12">—</span>
                                        </td>
                                        <td v-if="col('gender')" class="font-size-13 text-nowrap" :class="c.gender ? 'text-dark' : 'text-muted'">
                                            {{ c.customer_type === 'business' ? '—' : (c.gender ? genderLabel(c.gender) : '—') }}
                                        </td>
                                        <td v-if="col('loyalty')" style="min-width: 150px;">
                                            <div class="d-flex align-items-center gap-1 flex-wrap">
                                                <span class="fw-semibold text-dark ledger-day-num">{{ Number(c.loyalty_points ?? 0).toLocaleString('en-KE') }}</span>
                                                <small class="text-muted">pts</small>
                                                <span
                                                    v-if="(c.loyalty_points ?? 0) > 0"
                                                    class="badge font-size-10 fw-semibold px-2 py-1 rounded-1 ms-1 d-inline-flex align-items-center gap-1"
                                                    :style="{ backgroundColor: `color-mix(in srgb, ${loyaltyOf(c).tier.tone} 16%, #fff)`, color: loyaltyOf(c).tier.tone }"
                                                >
                                                    <Icon :icon="loyaltyOf(c).tier.icon" />{{ loyaltyOf(c).tier.label }}
                                                </span>
                                            </div>
                                            <div
                                                v-if="(c.loyalty_points ?? 0) > 0 && !loyaltyOf(c).isMax"
                                                class="ps-loyalty-mini mt-1"
                                                :title="`${loyaltyOf(c).toNext.toLocaleString('en-KE')} pts to ${loyaltyOf(c).next.label}`"
                                            >
                                                <div class="ps-loyalty-mini-fill" :style="{ width: loyaltyOf(c).pct + '%', backgroundColor: loyaltyOf(c).tier.tone }"></div>
                                            </div>
                                        </td>
                                        <td v-if="col('owed')" class="text-end ledger-day-num">
                                            <span class="fw-semibold" :class="owedOf(c) > 0 ? 'text-danger' : 'text-muted'">
                                                {{ owedOf(c) > 0 ? formatKES(owedOf(c), { showDecimals: false }) : '—' }}
                                            </span>
                                            <small v-if="c.open_tabs_count" class="d-block font-size-11" :class="c.overdue_tabs_count ? 'text-warning' : 'text-muted'">
                                                {{ c.open_tabs_count }} open{{ c.overdue_tabs_count ? ` · ${c.overdue_tabs_count} overdue` : '' }}
                                            </small>
                                        </td>
                                        <td v-if="col('standing')">
                                            <span
                                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                                                :style="{ backgroundColor: `color-mix(in srgb, ${riskOf(c).tone} 14%, #fff)`, color: riskOf(c).tone }"
                                            >
                                                <Icon :icon="riskOf(c).icon" />{{ riskOf(c).label }}
                                            </span>
                                        </td>
                                        <td v-if="col('lastVisit')" class="text-muted font-size-12 text-nowrap">
                                            {{ c.last_visit_at ? formatDate(c.last_visit_at) : '—' }}
                                        </td>
                                        <td class="text-end" @click.stop>
                                            <RowActionsMenu :sections="menuSectionsFor(c)" @select="onRowAction(c, $event)" />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Mobile cards (< md) -->
                        <div class="d-md-none p-3 d-flex flex-column gap-2">
                            <div v-if="loading && !customers.length" class="py-3">
                                <SkeletonLoader type="text" :lines="4" height="14px" />
                            </div>
                            <div
                                v-for="c in sortedCustomers"
                                :key="`cm-${c.id}`"
                                class="border rounded-2 p-3 bg-white"
                                @click="openDrawer(c, 'overview')"
                            >
                                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                                    <div class="min-w-0">
                                        <div class="fw-bold text-dark text-truncate">{{ c.name }}</div>
                                        <small class="text-muted">
                                            {{ c.phone || c.customer_number || 'No phone' }}
                                        </small>
                                    </div>
                                    <div @click.stop>
                                        <RowActionsMenu :sections="menuSectionsFor(c)" @select="onRowAction(c, $event)" />
                                    </div>
                                </div>
                                <div v-if="attentionPills(c).length || birthdayTag(c)" class="d-flex flex-wrap gap-1 mb-2" @click.stop>
                                    <span v-if="birthdayTag(c)" class="badge font-size-10 fw-semibold px-2 py-1 rounded-pill bday-tag" :class="{ 'is-today': birthdayTag(c).today }">🎂 {{ birthdayTag(c).text }}</span>
                                    <button
                                        v-for="p in attentionPills(c)"
                                        :key="`m-${p.key}`"
                                        type="button"
                                        class="att-pill"
                                        :style="{ '--tone': p.tone }"
                                        @click="onPill(c, p)"
                                    ><Icon :icon="p.icon" />{{ p.label }}</button>
                                </div>
                                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top font-size-12">
                                    <span
                                        class="badge rounded-1 d-inline-flex align-items-center gap-1"
                                        :style="{ backgroundColor: `color-mix(in srgb, ${riskOf(c).tone} 14%, #fff)`, color: riskOf(c).tone }"
                                    >
                                        <Icon :icon="riskOf(c).icon" />{{ riskOf(c).label }}
                                    </span>
                                    <span class="fw-semibold ledger-day-num" :class="owedOf(c) > 0 ? 'text-danger' : 'text-muted'">
                                        {{ owedOf(c) > 0 ? `Owes ${formatKES(owedOf(c), { showDecimals: false })}` : `${Number(c.loyalty_points ?? 0).toLocaleString('en-KE')} pts` }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>

                <!-- Pagination footer (same as Receipts) -->
                <div
                    v-if="lastPage > 1"
                    class="px-3 px-md-4 py-3 border-top bg-white d-flex align-items-center justify-content-between flex-wrap gap-2"
                >
                    <span class="font-size-12 text-muted">
                        Page <strong class="text-dark">{{ page }}</strong> of <strong class="text-dark">{{ lastPage }}</strong>
                    </span>
                    <div class="d-flex align-items-center gap-1 flex-wrap">
                        <button type="button" class="btn btn-sm btn-white" :disabled="page <= 1 || loading" @click="loadCustomers(page - 1)">Previous</button>
                        <button
                            v-for="pNum in visiblePages"
                            :key="`pg-${pNum}`"
                            type="button"
                            class="btn btn-sm"
                            :class="pNum === page ? 'btn-primary' : 'btn-white'"
                            :disabled="loading"
                            @click="loadCustomers(pNum)"
                        >{{ pNum }}</button>
                        <button type="button" class="btn btn-sm btn-white" :disabled="page >= lastPage || loading" @click="loadCustomers(page + 1)">Next</button>
                    </div>
                </div>
                </template>
            </div>
        </div>
    </div>
    </div>

    <Teleport to="body">
        <CustomerDetailsDrawer ref="drawer" @edit="openEditModal" />
    </Teleport>

    <CustomerQuickModal
        v-if="addModalMounted"
        ref="customerModalRef"
        @customer-created="onCustomerCreated"
        @customer-updated="onCustomerUpdated"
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
// People › Customers — the POS customer book: loyalty, debt and open
// tabs at a glance, with search, standing/type filters and a details
// drawer. Mirrors the Riders & Suppliers manage-page pattern.
// ---------------------------------------------------------------
import { ref, reactive, computed, onMounted, watch, defineAsyncComponent, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'

import CustomersAPI from '@/api/customers'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import RowActionsMenu from '@/components/Data-tools/RowActionsMenu.vue'
import ImageToast from '@/components/ImageToast.vue'
import CustomerDetailsDrawer from './components/CustomerDetailsDrawer.vue'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import { format, startOfMonth, subMonths } from 'date-fns'
// Insights tab (charts) loads its own data, only when the tab is opened
const CustomersInsights = defineAsyncComponent(() => import('./components/Customers.Insights.vue'))
// Reuse the Counter's rich add-customer modal (Google Maps, GPS, phone-dedup).
// Loaded on demand so Google Maps + the modal chunk stay off the initial page load.
const CustomerQuickModal = defineAsyncComponent(() => import('@/pages/Sell/components/CustomerQuickModal.vue'))

import { formatKES } from '@/utils/currency'
import { formatDate } from '@/utils/dates'
import { initialsOf, riskTierMeta, loyaltyStanding, GENDERS, genderLabel, MONTHS, birthdayLabel } from './helpers/customerMeta'
import { useAuthStore } from '@/stores/auth'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const route = useRoute()
const router = useRouter()

const customers = ref([])
const meta = ref({ total: 0 })
const loading = ref(false)
const loadError = ref('')

const searchQuery = ref('')
const riskFilter = ref('')
const typeFilter = ref('')
// Filters added 8 Dec 2026 (server-side)
const genderFilter = ref('')     // male | female | prefer_not_to_say | unspecified
const loyaltyFilter = ref('')    // none | bronze | silver | gold | platinum (set from the Loyalty tiers card)
const LOYALTY_LABELS = { none: 'No points yet', bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum' }
const birthMonth = ref(0)        // 1-12; 0 = any
const attentionOnly = ref(false) // open tab, unpaid credit sale, money owed or a quote waiting
const currentMonth = new Date().getMonth() + 1

// Whole-book figures for the stat cards (the list itself is paginated)
const summary = ref(null)
const summaryLoading = ref(false)

// ---- Main card view: List | Insights (like Floor plan | Cards | Table); kept in the URL (?view=insights) ----
const view = ref(route.query.view === 'insights' ? 'insights' : 'list')
function setView(v) {
    view.value = v
    router.replace({ query: { ...route.query, view: v === 'insights' ? 'insights' : undefined } })
}
// A click on a chart (a donut slice, a birthday month) opens the list with that filter
function applyInsightFilter(f) {
    if (f.type) typeFilter.value = f.type
    if (f.gender) genderFilter.value = f.gender
    if (f.loyalty) loyaltyFilter.value = f.loyalty
    setView('list')
    if (f.birthMonth) setBirthMonth(f.birthMonth)
    else loadCustomers(1)
}

// ---- Charts data (GET /customers/insights), fetched once for the chart row and the Insights view ----
const insights = ref(null)
const insightsLoading = ref(false)
const insightsError = ref('')
// Period from the shared date picker (with Last 3 / 6 / 12 months on top). Default: the last 12
// months, this one included, which the picker labels "Last 12 months".
const insightsFrom = ref(startOfMonth(subMonths(new Date(), 11)))
const insightsTo = ref(new Date())
const insightsByWeekday = ref(false) // up to 31 days: add the days up Mon–Sun
async function loadInsights() {
    insightsLoading.value = true
    insightsError.value = ''
    try {
        const { data } = await CustomersAPI.insights({ from: format(insightsFrom.value, 'yyyy-MM-dd'), to: format(insightsTo.value, 'yyyy-MM-dd') })
        insights.value = data?.data || null
    } catch (err) {
        insightsError.value = err.response?.data?.message || 'Could not load customer charts.'
    } finally {
        insightsLoading.value = false
    }
}
// Reload when the picker changes (it sets both dates; one reload per change)
watch([insightsFrom, insightsTo], () => loadInsights())

// ---- Section tabs with counts (like Floor & Tables' sections) ----
// Each one is a preset over the filters, so the filter buttons and chips stay truthful.
const segments = computed(() => {
    const s = summary.value
    return [
        { key: 'all', label: 'All customers', icon: 'ri:group-line', iconActive: 'ri:group-fill', count: s ? s.total : null },
        { key: 'attention', label: 'Needs attention', icon: 'ri:alarm-warning-line', iconActive: 'ri:alarm-warning-fill', tone: '#ef4444', count: s ? s.attention_customers ?? 0 : null },
        { key: 'birthdays', label: `Birthdays in ${MONTHS[currentMonth - 1]}`, icon: 'ri:cake-2-line', iconActive: 'ri:cake-2-fill', tone: '#ec4899', count: s ? s.birthdays?.this_month ?? 0 : null },
        { key: 'organisations', label: 'Organisations', icon: 'ri:building-2-line', iconActive: 'ri:building-2-fill', count: s ? s.by_type?.business ?? 0 : null },
    ]
})
const activeSegment = computed(() => {
    if (attentionOnly.value) return 'attention'
    if (birthMonth.value === currentMonth) return 'birthdays'
    if (typeFilter.value === 'business') return 'organisations'
    return 'all'
})
function pickSegment(key) {
    // Clear the other presets, then apply this one
    attentionOnly.value = key === 'attention'
    if (typeFilter.value === 'business' && key !== 'organisations') typeFilter.value = ''
    if (key === 'organisations') typeFilter.value = 'business'
    setView('list')
    if (key === 'birthdays') { setBirthMonth(currentMonth); return }
    if (birthMonth.value) { setBirthMonth(0); return }
    loadCustomers(1)
}

// ---- Paging (server-side, like Receipts) ----
const page = ref(1)
const perPage = ref(20)
const lastPage = computed(() => Number(meta.value.last_page || 1))
const showingFrom = computed(() => (meta.value.total ? (page.value - 1) * perPage.value + 1 : 0))
const showingTo = computed(() => Math.min(Number(meta.value.total || 0), page.value * perPage.value))
// Up to 5 page buttons around the current page
const visiblePages = computed(() => {
    const last = lastPage.value
    let from = Math.max(1, page.value - 2)
    const to = Math.min(last, from + 4)
    from = Math.max(1, to - 4)
    const out = []
    for (let p = from; p <= to; p++) out.push(p)
    return out
})

// Click-to-sort (on the table headers)
const sortBy = ref('recent')
const sortOrder = ref('desc')
const sortIcon = computed(() => (sortOrder.value === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down'))
function toggleSort(colKey) {
    if (sortBy.value === colKey) sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    else {
        sortBy.value = colKey
        sortOrder.value = colKey === 'name' ? 'asc' : 'desc'
    }
}

// Column visibility (the "Columns" control, like other manage pages)
const allColumns = reactive([
    { key: 'contact', label: 'Contact', visible: true },
    { key: 'attention', label: 'Needs attention', visible: true },
    { key: 'gender', label: 'Gender', visible: false },
    { key: 'loyalty', label: 'Loyalty', visible: true },
    { key: 'owed', label: 'Owed', visible: true },
    { key: 'standing', label: 'Standing', visible: true },
    { key: 'lastVisit', label: 'Last visit', visible: true },
])
function col(key) {
    return allColumns.find((c) => c.key === key)?.visible ?? true
}
// Name + visible toggleable columns + Actions
const colSpan = computed(() => 2 + allColumns.filter((c) => c.visible).length)

const drawer = ref(null)
const addModalMounted = ref(false)
const customerModalRef = ref(null)

const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
const chipStyle = { backgroundColor: 'color-mix(in srgb, #2164f3 12%, #fff)', color: '#2164f3' }

function showToast(status, title, message) {
    toastStatus.value = status
    toastTitle.value = title
    toastMessage.value = message
}

function riskOf(c) {
    return riskTierMeta(c.effective_risk_tier || c.risk_tier)
}
function loyaltyOf(c) {
    return loyaltyStanding(c.loyalty_points)
}
function owedOf(c) {
    return Number(c.outstanding_balance || 0) + Number(c.active_tab_balance || 0)
}

// Risk tiers that actually appear in the loaded set — safe server-side filter values.
const riskOptions = computed(() => {
    const seen = new Map()
    customers.value.forEach((c) => {
        const t = String(c.effective_risk_tier || c.risk_tier || '').toLowerCase()
        if (t && !seen.has(t)) seen.set(t, riskTierMeta(t).label)
    })
    // Ensure the active filter stays listed even if no current row matches.
    if (riskFilter.value && !seen.has(riskFilter.value)) seen.set(riskFilter.value, riskTierMeta(riskFilter.value).label)
    return [...seen.entries()].map(([value, label]) => ({ value, label }))
})

const activeRiskLabel = computed(() => (riskFilter.value ? riskTierMeta(riskFilter.value).label : 'Standing'))

// ---- Stat cards (8 Dec 2026): whole-book figures from /customers/summary, pick which show ----
const CARD_DEFS = [
    { key: 'total', label: 'Total customers', icon: 'ri:group-line', tone: '#2164f3' },
    { key: 'owed', label: 'Owed to you', icon: 'ri:wallet-3-line', tone: '#ef4444' },
    { key: 'tabs', label: 'Open tabs', icon: 'ri:bill-line', tone: '#f59e0b' },
    { key: 'unpaid', label: 'Unpaid credit sales', icon: 'ri:receipt-line', tone: '#dc2626' },
    { key: 'quotes', label: 'Quotes awaiting reply', icon: 'ri:file-list-3-line', tone: '#0ea5e9' },
    { key: 'birthdays', label: 'Birthdays this month', icon: 'ri:cake-2-line', tone: '#ec4899' },
    { key: 'active', label: 'Active in last 30 days', icon: 'ri:pulse-line', tone: '#10b981' },
    { key: 'loyalty', label: 'Loyalty points', icon: 'ri:gift-line', tone: '#8b5cf6' },
    { key: 'avgspend', label: 'Average spend', icon: 'ri:money-dollar-circle-line', tone: '#14b8a6' },
]
const DEFAULT_CARDS = ['total', 'owed', 'tabs', 'unpaid', 'quotes']

// Remembered per business + person on this device
const auth = useAuthStore()
const cardPrefsKey = () => `paysol:customer-cards:${auth.tenant?.id || 't'}:${auth.user?.id || 'u'}`
const visibleCards = ref([...DEFAULT_CARDS])
function loadCardPrefs() {
    try {
        const p = JSON.parse(localStorage.getItem(cardPrefsKey()) || 'null')
        if (Array.isArray(p?.cards)) visibleCards.value = p.cards.filter((k) => CARD_DEFS.some((d) => d.key === k))
    } catch { /* first visit / private mode: defaults */ }
}
function saveCardPrefs() {
    try { localStorage.setItem(cardPrefsKey(), JSON.stringify({ cards: visibleCards.value })) } catch { /* ignore */ }
}
function toggleCard(key) {
    visibleCards.value = visibleCards.value.includes(key)
        ? visibleCards.value.filter((k) => k !== key)
        : CARD_DEFS.map((d) => d.key).filter((k) => k === key || visibleCards.value.includes(k)) // keep the menu's order
    saveCardPrefs()
}
function resetCards() {
    visibleCards.value = [...DEFAULT_CARDS]
    saveCardPrefs()
}

const kes = (v) => formatKES(Number(v || 0), { showDecimals: false })
const num = (v) => Number(v || 0).toLocaleString('en-KE')

function cardFor(key) {
    const s = summary.value || {}
    const def = CARD_DEFS.find((d) => d.key === key)
    // Cards that filter jump to the Customers tab with the filter on
    const showAttention = () => pickSegment('attention')
    switch (key) {
        case 'total':
            return { ...def, value: num(s.total), note: s.new_this_month ? `+${num(s.new_this_month)} new this month` : 'In your customer book' }
        case 'owed':
            return {
                ...def, value: kes(s.owed?.total), valueClass: s.owed?.total > 0 ? 'text-danger' : 'text-dark',
                note: s.owed?.total > 0 ? `Tabs ${kes(s.owed?.tabs)} · on account ${kes(s.owed?.ledger)}` : 'Nothing outstanding',
                action: s.owed?.total > 0 ? showAttention : null, actionHint: 'List customers who owe',
            }
        case 'tabs':
            return {
                ...def, value: num(s.open_tabs?.customers), valueClass: s.open_tabs?.overdue > 0 ? 'text-warning' : 'text-dark',
                note: s.open_tabs?.overdue > 0 ? `${num(s.open_tabs.overdue)} overdue` : (s.open_tabs?.customers ? `${num(s.open_tabs.tabs)} tabs running` : 'No open tabs'),
                action: s.open_tabs?.customers ? showAttention : null, actionHint: 'List customers with open tabs',
            }
        case 'unpaid':
            return {
                ...def, value: kes(s.unpaid_sales?.balance), valueClass: s.unpaid_sales?.balance > 0 ? 'text-danger' : 'text-dark',
                note: s.unpaid_sales?.count ? `${num(s.unpaid_sales.count)} ${s.unpaid_sales.count === 1 ? 'sale' : 'sales'} · ${num(s.unpaid_sales.customers)} ${s.unpaid_sales.customers === 1 ? 'customer' : 'customers'}` : 'All credit sales paid',
                action: s.unpaid_sales?.count ? showAttention : null, actionHint: 'List customers with unpaid sales',
            }
        case 'quotes':
            return {
                ...def, value: num(s.pending_quotes?.count),
                valueClass: s.pending_quotes?.expiring_7d > 0 ? 'text-warning' : 'text-dark',
                note: s.pending_quotes?.count
                    ? `${kes(s.pending_quotes.value)}${s.pending_quotes.expiring_7d ? ` · ${num(s.pending_quotes.expiring_7d)} expire this week` : ''}`
                    : 'No quotes waiting',
                action: s.pending_quotes?.count ? () => router.push({ path: '/sell/quotations', query: { status: 'sent' } }) : null,
                actionHint: 'Open sent quotations',
            }
        case 'birthdays':
            return {
                ...def, value: num(s.birthdays?.this_month),
                note: s.birthdays?.today ? `${num(s.birthdays.today)} today 🎉` : `In ${MONTHS[currentMonth - 1]}`,
                action: () => pickSegment('birthdays'), actionHint: 'List this month’s birthdays',
            }
        case 'active':
            return { ...def, value: num(s.active_30d?.count), note: `${s.active_30d?.pct ?? 0}% of your book` }
        case 'loyalty':
            return { ...def, value: num(s.loyalty?.points), note: `${num(s.loyalty?.members)} members earning` }
        case 'avgspend':
            return { ...def, value: kes(s.avg_spend_90d?.value), note: s.avg_spend_90d?.buyers ? `Per buying customer, last 90 days` : 'No sales to customers yet' }
        default:
            return null
    }
}
const statCards = computed(() => visibleCards.value.map(cardFor).filter(Boolean))
// Up to 5 cards share one row on wide screens; more wrap four to a row
const cardColClass = computed(() => {
    const n = statCards.value.length
    if (n <= 4) return 'col-6 col-xl-3'
    if (n === 5) return 'col-6 col-md-4 col-xl'
    return 'col-6 col-md-4 col-xl-3'
})

async function loadSummary() {
    summaryLoading.value = true
    try {
        const { data } = await CustomersAPI.summary()
        summary.value = data?.data || null
    } catch (err) {
        console.error('Error loading customer summary:', err)
    } finally {
        summaryLoading.value = false
    }
}

// ---- Gender filter options with counts ----
const genderOptions = computed(() => {
    const by = summary.value?.by_gender || {}
    return [
        ...GENDERS.map((g) => ({ value: g.value, label: g.label, count: by[g.value] ?? null })),
        { value: 'unspecified', label: 'Not given', count: by.unspecified ?? null },
    ]
})

// ---- Birthdays ----
function setBirthMonth(m, event) {
    birthMonth.value = m
    if (event) closeDropdown(event)
    // Birthday list reads in date order; going back to all customers restores most recent first
    if (m) { sortBy.value = 'birthday'; sortOrder.value = 'asc' } else if (sortBy.value === 'birthday') { sortBy.value = 'recent'; sortOrder.value = 'desc' }
    loadCustomers()
}
function shiftBirthMonth(step) {
    setBirthMonth(((birthMonth.value - 1 + step + 12) % 12) + 1)
}
// Small 🎂 tag on a row: "Today" / "in 3 days" / "14 Dec" (this month only)
function birthdayTag(c) {
    if (!c.birth_month || !c.birth_day || Number(c.birth_month) !== currentMonth) return null
    const today = new Date().getDate()
    const d = Number(c.birth_day)
    if (d === today) return { text: 'Today', today: true }
    if (d > today && d - today <= 7) return { text: `in ${d - today} ${d - today === 1 ? 'day' : 'days'}`, today: false }
    return birthMonth.value ? { text: `${d} ${MONTHS[currentMonth - 1].slice(0, 3)}`, today: false } : null
}

// ---- Needs attention pills (open tabs, unpaid credit sales, money on account, quotes waiting) ----
function daysUntil(dateStr) {
    if (!dateStr) return null
    const [y, m, d] = String(dateStr).slice(0, 10).split('-').map(Number)
    const target = new Date(y, m - 1, d)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    return Math.round((target - today) / 86400000)
}
function attentionPills(c) {
    const out = []
    if (c.open_tabs_count) {
        const n = c.open_tabs_count
        out.push({
            key: 'tabs', kind: 'tabs', icon: 'ri:bill-line',
            tone: c.overdue_tabs_count ? '#ef4444' : '#f59e0b',
            label: `${n} ${n === 1 ? 'tab' : 'tabs'}${c.overdue_tabs_count ? ` · ${c.overdue_tabs_count} overdue` : ''}`,
            hint: `Open tab balance ${kes(c.active_tab_balance)}`,
        })
    }
    if (c.unpaid_sales_count) {
        out.push({
            key: 'unpaid', kind: 'unpaid', icon: 'ri:receipt-line', tone: '#dc2626',
            label: `Unpaid ${kes(c.unpaid_sales_balance)}`,
            hint: `${c.unpaid_sales_count} credit ${c.unpaid_sales_count === 1 ? 'sale' : 'sales'} not fully paid`,
        })
    } else if (Number(c.outstanding_balance) > 0) {
        out.push({ key: 'ledger', kind: 'unpaid', icon: 'ri:wallet-3-line', tone: '#dc2626', label: `Owes ${kes(c.outstanding_balance)}`, hint: 'Balance on their account' })
    }
    if (c.pending_quotes_count) {
        const left = daysUntil(c.pending_quote_soonest_expiry)
        const soon = left !== null && left <= 3
        out.push({
            key: 'quotes', kind: 'quotes', icon: 'ri:file-list-3-line', tone: soon ? '#d97706' : '#2164f3',
            label: `${c.pending_quotes_count > 1 ? `${c.pending_quotes_count} quotes` : 'Quote'} ${kes(c.pending_quotes_value)}`,
            hint: left === null ? 'Sent, waiting for a reply' : (left <= 0 ? 'Waiting for a reply · expires today' : `Waiting for a reply · expires in ${left} ${left === 1 ? 'day' : 'days'}`),
        })
    }
    return out
}
// Something overdue: an overdue tab, or more owed than their credit limit allows
function isOverdue(c) {
    return (c.overdue_tabs_count ?? 0) > 0 || (Number(c.credit_limit) > 0 && owedOf(c) > Number(c.credit_limit))
}
function onPill(c, p) {
    if (p.kind === 'quotes') {
        router.push({ path: '/sell/quotations', query: { customer: c.id, customer_name: c.name, status: 'sent' } })
        return
    }
    openDrawer(c, 'overview')
}

const chips = computed(() => {
    const out = []
    if (riskFilter.value) out.push({ key: 'risk', label: riskTierMeta(riskFilter.value).label, clear: () => { riskFilter.value = ''; loadCustomers() } })
    if (typeFilter.value) out.push({ key: 'type', label: typeFilter.value === 'business' ? 'Organisations' : 'People', clear: () => { typeFilter.value = ''; loadCustomers() } })
    if (attentionOnly.value) out.push({ key: 'att', label: 'Needs attention', clear: () => { attentionOnly.value = false; loadCustomers() } })
    if (birthMonth.value) out.push({ key: 'bday', label: `Birthdays: ${MONTHS[birthMonth.value - 1]}`, clear: () => setBirthMonth(0) })
    if (genderFilter.value) out.push({ key: 'gender', label: genderFilter.value === 'unspecified' ? 'Gender not given' : genderLabel(genderFilter.value), clear: () => { genderFilter.value = ''; loadCustomers() } })
    if (loyaltyFilter.value) out.push({ key: 'loyalty', label: `Loyalty: ${LOYALTY_LABELS[loyaltyFilter.value] || loyaltyFilter.value}`, clear: () => { loyaltyFilter.value = ''; loadCustomers() } })
    if (searchQuery.value.trim()) out.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = ''; loadCustomers() } })
    return out
})

const sortedCustomers = computed(() => {
    // Type is filtered on the server now (8 Dec 2026), so it covers more than this page
    const rows = customers.value.slice()
    const dir = sortOrder.value === 'asc' ? 1 : -1
    rows.sort((a, b) => {
        if (sortBy.value === 'name') return String(a.name || '').localeCompare(String(b.name || '')) * dir
        if (sortBy.value === 'owed') return (owedOf(a) - owedOf(b)) * dir || String(a.name || '').localeCompare(String(b.name || ''))
        if (sortBy.value === 'loyalty') return ((a.loyalty_points ?? 0) - (b.loyalty_points ?? 0)) * dir || String(a.name || '').localeCompare(String(b.name || ''))
        if (sortBy.value === 'birthday') return ((a.birth_day ?? 99) - (b.birth_day ?? 99)) * dir || String(a.name || '').localeCompare(String(b.name || ''))
        // recent: last_visit_at
        return (new Date(a.last_visit_at || 0) - new Date(b.last_visit_at || 0)) * dir
    })
    return rows
})

// Filters in play (drives the dot on the phone filter button)
const activeFilterCount = computed(() =>
    [riskFilter.value, typeFilter.value, genderFilter.value, loyaltyFilter.value, birthMonth.value, attentionOnly.value].filter(Boolean).length
)

async function loadCustomers(toPage = 1) {
    // Called from @click handlers too, where the first argument is the event
    page.value = typeof toPage === 'number' ? toPage : 1
    loading.value = true
    loadError.value = ''
    try {
        const params = { limit: perPage.value, page: page.value }
        if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
        if (riskFilter.value) params.risk_tier = riskFilter.value
        if (typeFilter.value) params.customer_type = typeFilter.value
        if (genderFilter.value) params.gender = genderFilter.value
        if (loyaltyFilter.value) params.loyalty_tier = loyaltyFilter.value
        if (birthMonth.value) params.birth_month = birthMonth.value
        if (attentionOnly.value) params.attention = 1
        const { data } = await CustomersAPI.list(params)
        customers.value = data?.data || []
        if (data?.meta) meta.value = data.meta
    } catch (err) {
        console.error('Error loading customers:', err)
        loadError.value = err.response?.data?.message || 'Could not load customers.'
    } finally {
        loading.value = false
    }
}

function closeDropdown(event) {
    const menu = event?.currentTarget?.closest('.dropdown-menu')
    const toggle = menu?.previousElementSibling
    if (toggle) window.bootstrap?.Dropdown?.getInstance(toggle)?.hide()
    menu?.classList.remove('show')
    toggle?.classList.remove('show')
}

function pickFilter(kind, val, event) {
    if (kind === 'risk') riskFilter.value = val
    else if (kind === 'type') typeFilter.value = val
    else if (kind === 'gender') genderFilter.value = val
    closeDropdown(event)
    loadCustomers()
}

function clearFilters() {
    searchQuery.value = ''
    riskFilter.value = ''
    typeFilter.value = ''
    genderFilter.value = ''
    loyaltyFilter.value = ''
    attentionOnly.value = false
    if (birthMonth.value) setBirthMonth(0)
    else loadCustomers()
}

async function openAddModal() {
    // Mount the modal on first use (defers Google Maps + the modal chunk)
    addModalMounted.value = true
    await nextTick()
    let tries = 0
    const tryShow = () => {
        const el = document.getElementById('addCustomerModal')
        if (el && window.bootstrap) {
            window.bootstrap.Modal.getOrCreateInstance(el).show()
            return true
        }
        return false
    }
    if (tryShow()) return
    // Async component still resolving — retry briefly until its element exists
    const timer = setInterval(() => {
        if (tryShow() || ++tries > 40) clearInterval(timer)
    }, 50)
}

function openDrawer(c, tab = 'overview') {
    drawer.value?.open(c, { tab })
}

function menuSectionsFor(c) {
    const items = [
        { key: 'overview', label: 'View profile', icon: 'ri:profile-line' },
        { key: 'edit', label: 'Edit details', icon: 'ri:edit-line' },
        { key: 'orders', label: 'Recent orders', icon: 'ri:receipt-line' },
    ]
    if (c.pending_quotes_count) items.push({ key: 'quotes', label: 'Quotes waiting', icon: 'ri:file-list-3-line' })
    if (c.phone) items.push({ key: 'call', label: 'Call customer', icon: 'ri:phone-line' })
    return [{ id: 'actions', items }]
}

function onRowAction(c, key) {
    if (key === 'overview' || key === 'orders') { openDrawer(c, key); return }
    if (key === 'edit') { openEditModal(c); return }
    if (key === 'quotes') { onPill(c, { kind: 'quotes' }); return }
    if (key === 'call' && c.phone) { window.location.href = `tel:${c.phone}` }
}

// Edit details: the same form as Add, prefilled (8 Dec 2026)
async function openEditModal(c) {
    if (!c?.id) return
    addModalMounted.value = true
    await nextTick()
    let tries = 0
    const tryOpen = () => {
        if (customerModalRef.value?.openEdit) { customerModalRef.value.openEdit(c); return true }
        return false
    }
    if (tryOpen()) return
    // Async component still resolving
    const timer = setInterval(() => { if (tryOpen() || ++tries > 40) clearInterval(timer) }, 50)
}

function onCustomerUpdated(customer) {
    loadCustomers(page.value)
    loadSummary()
    loadInsights()
    showToast('success', 'Saved', `${customer?.name || 'Customer'}'s details are updated.`)
    drawer.value?.reload?.()
}

function onCustomerCreated(customer) {
    loadSummary()
    loadInsights()
    loadCustomers()
    showToast('success', 'Customer added', `${customer?.name || 'Customer'} is now in your customer book.`)
    if (customer?.id) setTimeout(() => openDrawer(customer, 'overview'), 150)
}

let searchTimer = null
function onSearchInput() {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(loadCustomers, 350)
}

function applyRouteQueries() {
    if (route.query.add === '1') {
        openAddModal()
        router.replace({ path: '/customers', query: {} })
        return
    }
    if (route.query.open) {
        const target = customers.value.find((c) => String(c.id) === String(route.query.open))
        if (target) openDrawer(target, 'overview')
        else openDrawer({ id: String(route.query.open), name: 'Customer profile' }, 'overview')
    }
}

// Compared as a string so a tab switch (?view=) doesn't re-run it
watch(() => `${route.query.open || ''}|${route.query.add || ''}`, applyRouteQueries)

onMounted(async () => {
    loadCardPrefs()
    loadSummary()
    loadInsights()
    // ?birthdays=1 (e.g. from a dashboard link) opens this month's birthdays
    if (route.query.birthdays) { birthMonth.value = currentMonth; sortBy.value = 'birthday'; sortOrder.value = 'asc' }
    await loadCustomers()
    applyRouteQueries()
})
</script>


<style scoped>
/* Insights view inside the main card: a soft backdrop so the chart cards read as cards */
.insights-body {
    background: #f8f9fb;
}

/* ---- Stat cards that act as filters ---- */
.stat-clickable {
    cursor: pointer;
    transition: border-color 0.15s ease;
}
.stat-clickable:hover {
    border-color: color-mix(in srgb, #2164f3 40%, #fff) !important;
}
.stat-active {
    border-color: #2164f3 !important;
    box-shadow: inset 0 0 0 1px #2164f3;
}

/* ---- Filter row buttons ---- */
.filter-btn {
    border: 1px solid transparent;
    border-radius: 6px;
    padding: 5px 10px;
}
.filter-btn.is-on {
    border-color: currentColor;
}

/* ---- Needs-attention pills (tone set per pill via --tone) ---- */
.att-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid color-mix(in srgb, var(--tone) 35%, #fff);
    background: color-mix(in srgb, var(--tone) 9%, #fff);
    color: var(--tone);
    border-radius: 999px;
    padding: 2px 9px;
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.5;
    white-space: nowrap;
    cursor: pointer;
}
.att-pill:hover {
    background: color-mix(in srgb, var(--tone) 16%, #fff);
}

/* Something overdue: thin red edge on the row */
.row-overdue > td:first-child {
    box-shadow: inset 3px 0 0 #ef4444;
}

/* ---- Birthdays ---- */
.bday-tag {
    background: color-mix(in srgb, #ec4899 12%, #fff);
    color: #be185d;
}
.bday-tag.is-today {
    background: #ec4899;
    color: #fff;
}
.bday-bar {
    background: color-mix(in srgb, #ec4899 5%, #fff);
}

.sortable {
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
}
.sortable:hover {
    color: #2164f3;
}
.ps-loyalty-mini {
    height: 5px;
    width: 100%;
    max-width: 130px;
    border-radius: 999px;
    background-color: #eef2f7;
    overflow: hidden;
}
.ps-loyalty-mini-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.6s cubic-bezier(0.23, 1, 0.32, 1);
    min-width: 4px;
}
</style>
