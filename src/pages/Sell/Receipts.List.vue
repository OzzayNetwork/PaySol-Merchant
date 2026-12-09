<template>
    <div class="container-fluid px-3 px-md-4 py-3">
        <!-- Page Title & Breadcrumb -->
        <div class="row">
            <div class="col-12">
                <div class="page-title-box d-flex align-items-center justify-content-between gap-2 flex-wrap pb-3">
                    <div class="min-w-0">
                        <h4 class="mb-0 font-size-18 fw-bold text-dark text-truncate">Receipts</h4>
                        <ol class="breadcrumb m-0 mt-1 font-size-12 flex-nowrap">
                            <li class="breadcrumb-item d-none d-sm-block">
                                <router-link to="/">Home</router-link>
                            </li>
                            <li class="breadcrumb-item">
                                <router-link to="/sell">Selling</router-link>
                            </li>
                            <li class="breadcrumb-item active text-truncate">Receipts</li>
                        </ol>
                    </div>
                    <div class="d-flex align-items-center flex-wrap gap-2 flex-shrink-0">
                        <DateRangePicker v-model:dateFrom="dateFrom" v-model:dateTo="dateTo" variant="header" />
                        <button
                            type="button"
                            class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap"
                            title="Export Report"
                            aria-label="Export Report"
                            @click="showExportModal = true"
                        >
                            <Icon icon="ri:file-download-line" class="fs-5 text-primary d-flex" />
                            <span class="d-none d-md-inline">Export Report</span>
                            <span class="d-none d-sm-inline d-md-none">Export</span>
                        </button>
                        <router-link
                            to="/sell/tabs"
                            class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap"
                            title="Open Tabs"
                            aria-label="Open Tabs"
                        >
                            <Icon icon="ri:file-list-3-line" class="fs-5 d-flex" />
                            <span class="d-none d-md-inline">Open Tabs</span>
                            <span class="d-none d-sm-inline d-md-none">Tabs</span>
                        </router-link>
                        <router-link
                            to="/sell"
                            class="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap fw-semibold"
                            title="New Sale"
                            aria-label="New Sale"
                        >
                            <Icon icon="ri:shopping-cart-2-line" class="fs-5 d-flex" />
                            <span class="d-none d-sm-inline">New Sale</span>
                        </router-link>
                    </div>
                </div>
            </div>
        </div>

        <!-- KPI Stat Cards (5-up on xl: Total Receipts, Items Sold, Cash, M-PESA, Awaiting Confirmation) -->
        <div class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-5 g-3 mb-3">
            <div v-for="k in kpiCards" :key="k.key" class="col">
                <div
                    class="card mini-stats-wid flat-card mb-0 h-100"
                    :class="{ 'rcp-kpi-clickable': k.clickable }"
                    @click="k.onClick ? k.onClick() : null"
                >
                    <div class="card-body">
                        <div class="d-flex align-items-start">
                            <div class="flex-grow-1 min-w-0">
                                <p class="text-muted fw-medium mb-1 text-truncate font-size-13">{{ k.label }}</p>
                                <template v-if="isLoading && !receipts.length">
                                    <SkeletonLoader type="text" width="65%" height="22px" class="my-1" />
                                    <SkeletonLoader type="text" width="55%" height="14px" class="my-1" />
                                    <SkeletonLoader type="text" width="45%" height="11px" />
                                </template>
                                <template v-else>
                                    <h4 class="mb-0 text-truncate font-size-18 fw-bold rcp-num">{{ k.value }}</h4>
                                    <div v-if="k.delta" class="d-flex align-items-center flex-wrap gap-1 mt-1" :title="k.delta.title">
                                        <span
                                            class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1.5 py-0.5 rounded-1 rcp-num"
                                            :class="k.delta.badgeClass"
                                        >
                                            <Icon :icon="k.delta.icon" class="font-size-11" />
                                            <span>{{ k.delta.pctLabel }}</span>
                                        </span>
                                        <span class="font-size-11 text-muted text-truncate rcp-num">
                                            {{ k.delta.diffLabel }}
                                        </span>
                                    </div>
                                    <p class="font-size-11 mb-0 mt-1 text-muted text-truncate">{{ k.note }}</p>
                                </template>
                            </div>
                            <span class="avatar-sm flex-shrink-0 ms-2">
                                <span class="avatar-title rounded-circle tone-chip font-size-20" :style="{ '--tone': k.color }">
                                    <Icon :icon="k.icon" />
                                </span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Main Receipts Card -->
        <div class="card flat-card mb-0">
            <!-- Toolbar: Refresh + Search (.search-box) + Responsive Filter Menu (matches Tabs.List.vue) -->
            <div class="card-body border-bottom">
                <div class="d-flex gap-2 gap-md-3 align-items-center">
                    <!-- Refresh -->
                    <button
                        type="button"
                        class="btn btn-light waves-effect p-0 avatar-sm rounded-circle flex-shrink-0"
                        title="Refresh receipts"
                        :disabled="isLoading"
                        @click="fetchReceipts(page)"
                    >
                        <span class="avatar-title bg-transparent text-reset">
                            <i class="mdi mdi-refresh fs-4" :class="{ 'mdi-spin': isLoading }"></i>
                        </span>
                    </button>

                    <!-- Skote Search Box with left search icon & right clear icon -->
                    <div class="flex-grow-1" style="min-width: 0;">
                        <div class="search-box mb-0 me-0">
                            <div class="position-relative">
                                <form @submit.prevent="applyFilters(1)" class="input-group bg-light rounded pb-0 flex-nowrap">
                                    <div class="flex-grow-1">
                                        <input
                                            v-model="searchQuery"
                                            style="border-radius: 0px; padding-right: 35px;"
                                            type="text"
                                            class="form-control bg-light rounded flex-grow-1"
                                            placeholder="Search receipt #, order #, customer, phone or ref..."
                                            spellcheck="false"
                                            aria-label="Search receipts"
                                            @input="onSearchInput"
                                        />
                                        <i class="bx bx-search-alt search-icon fs-4"></i>
                                        <i
                                            v-if="searchQuery !== ''"
                                            title="Clear search"
                                            style="right: 15px; left: unset;"
                                            class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                            @click="clearSearch"
                                        ></i>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>

                    <!-- Phones & Tablets (< xl): all filters folded into one circular filter button with active dot -->
                    <div class="position-relative d-flex d-xl-none flex-shrink-0">
                        <button
                            type="button"
                            title="More filters"
                            aria-label="More filters"
                            class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                            data-bs-toggle="dropdown"
                            data-bs-auto-close="outside"
                            aria-expanded="false"
                        >
                            <span class="avatar-title bg-transparent text-reset">
                                <i class="mdi mdi-filter-variant fs-4"></i>
                            </span>
                            <span v-if="activeFilterCount > 0" class="filter-dot"></span>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-3 shadow-sm" style="min-width: 280px; max-height: 75vh; overflow-y: auto;">
                            <div class="mb-2">
                                <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Payment Method</label>
                                <select v-model="paymentMethodFilter" class="form-select form-select-sm font-size-12" @change="applyFilters(1)">
                                    <option v-for="opt in paymentMethodOptions" :key="`m-pm-${opt.value}`" :value="opt.value">{{ opt.label }}</option>
                                </select>
                            </div>
                            <div class="mb-2">
                                <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Order Type</label>
                                <select v-model="orderTypeFilter" class="form-select form-select-sm font-size-12" @change="applyFilters(1)">
                                    <option v-for="opt in orderTypeOptions" :key="`m-ot-${opt.value}`" :value="opt.value">{{ opt.label }}</option>
                                </select>
                            </div>
                            <div class="mb-2">
                                <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Customer</label>
                                <select v-model="customerFilter" class="form-select form-select-sm font-size-12" @change="applyFilters(1)">
                                    <option value="all">All Customers</option>
                                    <option value="walk_in">Walk-in Customers</option>
                                    <option v-for="c in customerOptions" :key="`m-cust-${c.id}`" :value="String(c.id)">
                                        {{ c.name }}{{ c.phone ? ` (${c.phone})` : '' }}
                                    </option>
                                </select>
                            </div>
                            <div class="mb-2">
                                <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Cashier</label>
                                <select v-model="cashierFilter" class="form-select form-select-sm font-size-12" @change="applyFilters(1)">
                                    <option value="all">All Cashiers</option>
                                    <option value="mine">Mine (You)</option>
                                    <option v-for="u in cashierOptions" :key="`m-c-${u.id}`" :value="String(u.id)">{{ u.name }}</option>
                                </select>
                            </div>
                            <div class="mb-2">
                                <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Payment Status</label>
                                <select v-model="paymentStatusFilter" class="form-select form-select-sm font-size-12" @change="applyFilters(1)">
                                    <option v-for="opt in paymentStatusOptions" :key="`m-ps-${opt.value}`" :value="opt.value">{{ opt.label }}</option>
                                </select>
                            </div>
                            <div class="mb-2">
                                <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Discount</label>
                                <select v-model="discountFilter" class="form-select form-select-sm font-size-12" @change="applyFilters(1)">
                                    <option v-for="opt in discountOptions" :key="`m-dsc-${opt.value}`" :value="opt.value">{{ opt.label }}</option>
                                </select>
                            </div>
                            <div class="mb-2 pt-2 border-top">
                                <div class="d-flex align-items-center justify-content-between mb-1">
                                    <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-0">Visible Columns</label>
                                    <button type="button" class="btn btn-link btn-sm p-0 font-size-11 text-decoration-none" @click="resetColumns">
                                        Reset
                                    </button>
                                </div>
                                <div class="d-flex flex-column gap-1">
                                    <label
                                        v-for="c in toggleableColumns"
                                        :key="`m-col-${c.key}`"
                                        class="d-flex align-items-center gap-2 font-size-12 mb-0 cursor-pointer"
                                    >
                                        <input v-model="visibleColumns[c.key]" type="checkbox" class="form-check-input mt-0" />
                                        <span>{{ c.label }}</span>
                                    </label>
                                </div>
                            </div>
                            <button
                                v-if="hasActiveFilters"
                                type="button"
                                class="btn btn-sm btn-light border w-100 mt-1"
                                @click="clearAllFilters"
                            >
                                Clear All Filters
                            </button>
                        </div>
                    </div>

                    <!-- Desktop Filters (>= xl): PaySol dropdown buttons -->
                    <div class="position-relative d-none d-xl-flex flex-shrink-0">
                        <button
                            type="button"
                            class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                        >
                            <Icon icon="ri:wallet-3-line" class="fs-5" />
                            <span>{{ paymentMethodLabel }}</span>
                            <i class="mdi mdi-chevron-down fs-5"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 190px;">
                            <h6 class="dropdown-header">Payment Method</h6>
                            <a
                                v-for="opt in paymentMethodOptions"
                                :key="opt.value"
                                href="javascript:void(0);"
                                class="dropdown-item"
                                :class="{ active: paymentMethodFilter === opt.value }"
                                @click="paymentMethodFilter = opt.value; applyFilters(1)"
                            >
                                {{ opt.label }}
                            </a>
                        </div>
                    </div>

                    <div class="position-relative d-none d-xl-flex flex-shrink-0">
                        <button
                            type="button"
                            class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                        >
                            <Icon icon="ri:restaurant-2-line" class="fs-5" />
                            <span>{{ orderTypeLabel }}</span>
                            <i class="mdi mdi-chevron-down fs-5"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 180px;">
                            <h6 class="dropdown-header">Order Type</h6>
                            <a
                                v-for="opt in orderTypeOptions"
                                :key="opt.value"
                                href="javascript:void(0);"
                                class="dropdown-item"
                                :class="{ active: orderTypeFilter === opt.value }"
                                @click="orderTypeFilter = opt.value; applyFilters(1)"
                            >
                                {{ opt.label }}
                            </a>
                        </div>
                    </div>

                    <div class="position-relative d-none d-xl-flex flex-shrink-0">
                        <button
                            type="button"
                            class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                        >
                            <Icon icon="ri:user-star-line" class="fs-5" />
                            <span class="text-truncate" style="max-width: 110px;">{{ customerLabel }}</span>
                            <i class="mdi mdi-chevron-down fs-5"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 230px; max-height: 280px; overflow-y: auto;">
                            <h6 class="dropdown-header">Customer</h6>
                            <a
                                href="javascript:void(0);"
                                class="dropdown-item"
                                :class="{ active: customerFilter === 'all' }"
                                @click="customerFilter = 'all'; applyFilters(1)"
                            >
                                All Customers
                            </a>
                            <a
                                href="javascript:void(0);"
                                class="dropdown-item"
                                :class="{ active: customerFilter === 'walk_in' }"
                                @click="customerFilter = 'walk_in'; applyFilters(1)"
                            >
                                Walk-in Customers
                            </a>
                            <div v-if="customerOptions.length" class="dropdown-divider"></div>
                            <a
                                v-for="c in customerOptions"
                                :key="c.id"
                                href="javascript:void(0);"
                                class="dropdown-item d-flex flex-column"
                                :class="{ active: String(customerFilter) === String(c.id) }"
                                @click="customerFilter = String(c.id); applyFilters(1)"
                            >
                                <span class="text-truncate">{{ c.name }}</span>
                                <small v-if="c.phone" class="opacity-75 font-size-11">{{ c.phone }}</small>
                            </a>
                        </div>
                    </div>

                    <div class="position-relative d-none d-xl-flex flex-shrink-0">
                        <button
                            type="button"
                            class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                        >
                            <Icon icon="ri:user-line" class="fs-5" />
                            <span class="text-truncate" style="max-width: 100px;">{{ cashierLabel }}</span>
                            <i class="mdi mdi-chevron-down fs-5"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 210px; max-height: 260px; overflow-y: auto;">
                            <h6 class="dropdown-header">Cashier</h6>
                            <a
                                href="javascript:void(0);"
                                class="dropdown-item"
                                :class="{ active: cashierFilter === 'all' }"
                                @click="cashierFilter = 'all'; applyFilters(1)"
                            >
                                All Cashiers
                            </a>
                            <a
                                href="javascript:void(0);"
                                class="dropdown-item"
                                :class="{ active: cashierFilter === 'mine' }"
                                @click="cashierFilter = 'mine'; applyFilters(1)"
                            >
                                Mine (You)
                            </a>
                            <div v-if="cashierOptions.length" class="dropdown-divider"></div>
                            <a
                                v-for="u in cashierOptions"
                                :key="u.id"
                                href="javascript:void(0);"
                                class="dropdown-item"
                                :class="{ active: String(cashierFilter) === String(u.id) }"
                                @click="cashierFilter = String(u.id); applyFilters(1)"
                            >
                                {{ u.name }}
                            </a>
                        </div>
                    </div>

                    <div class="position-relative d-none d-xl-flex flex-shrink-0">
                        <button
                            type="button"
                            class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                        >
                            <Icon icon="ri:shield-check-line" class="fs-5" />
                            <span>{{ paymentStatusLabel }}</span>
                            <i class="mdi mdi-chevron-down fs-5"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 200px;">
                            <h6 class="dropdown-header">Status</h6>
                            <a
                                v-for="opt in paymentStatusOptions"
                                :key="opt.value"
                                href="javascript:void(0);"
                                class="dropdown-item"
                                :class="{ active: paymentStatusFilter === opt.value }"
                                @click="paymentStatusFilter = opt.value; applyFilters(1)"
                            >
                                {{ opt.label }}
                            </a>
                        </div>
                    </div>

                    <div class="position-relative d-none d-xl-flex flex-shrink-0">
                        <button
                            type="button"
                            class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                        >
                            <Icon icon="ri:price-tag-3-line" class="fs-5" :class="{ 'text-primary': discountFilter !== 'all' }" />
                            <span :class="{ 'text-primary': discountFilter !== 'all' }">{{ discountLabel }}</span>
                            <i class="mdi mdi-chevron-down fs-5"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 195px;">
                            <h6 class="dropdown-header">Discount</h6>
                            <a
                                v-for="opt in discountOptions"
                                :key="opt.value"
                                href="javascript:void(0);"
                                class="dropdown-item"
                                :class="{ active: discountFilter === opt.value }"
                                @click="discountFilter = opt.value; applyFilters(1)"
                            >
                                {{ opt.label }}
                            </a>
                        </div>
                    </div>

                    <!-- Desktop Column Visibility Control (matches Staff.List.vue) -->
                    <div class="position-relative d-none d-xl-flex flex-shrink-0">
                        <button
                            type="button"
                            class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
                            data-bs-toggle="dropdown"
                            data-bs-auto-close="outside"
                            aria-expanded="false"
                            title="Choose visible columns"
                        >
                            <i class="mdi mdi-format-columns fs-5"></i>
                            <span>Columns</span>
                            <i class="mdi mdi-chevron-down fs-5"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-3 shadow-sm" style="min-width: 215px;">
                            <div class="d-flex align-items-center justify-content-between mb-2">
                                <span class="font-size-11 fw-bold text-uppercase text-muted">Visible Columns</span>
                                <button
                                    type="button"
                                    class="btn btn-link btn-sm p-0 font-size-11 text-decoration-none"
                                    @click="resetColumns"
                                >
                                    Reset
                                </button>
                            </div>
                            <div class="d-flex flex-column gap-2">
                                <label
                                    v-for="c in toggleableColumns"
                                    :key="c.key"
                                    class="d-flex align-items-center gap-2 font-size-13 text-dark mb-0 cursor-pointer"
                                >
                                    <input
                                        v-model="visibleColumns[c.key]"
                                        type="checkbox"
                                        class="form-check-input mt-0"
                                    />
                                    <span>{{ c.label }}</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Clear filters link when any filter is active -->
                <div v-if="hasActiveFilters" class="d-flex align-items-center justify-content-end mt-2 pt-2 border-top">
                    <button
                        type="button"
                        class="btn btn-sm btn-link text-danger text-decoration-none p-0 d-inline-flex align-items-center gap-1 font-size-12"
                        @click="clearAllFilters"
                    >
                        <Icon icon="ri:filter-off-line" class="font-size-14" />
                        <span>Clear filters</span>
                    </button>
                </div>
            </div>

            <!-- Sub-Header Count -->
            <div class="px-3 px-md-4 py-2 bg-light border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2 font-size-12 text-muted">
                <span>
                    Showing <strong class="text-dark">{{ showingFrom }}–{{ showingTo }}</strong> of
                    <strong class="text-dark">{{ total }}</strong> receipt{{ total === 1 ? '' : 's' }}
                </span>
                <div class="d-flex align-items-center gap-2">
                    <span>Per page:</span>
                    <select
                        v-model.number="perPage"
                        class="form-select form-select-sm font-size-12"
                        style="width: auto;"
                        @change="applyFilters(1)"
                    >
                        <option :value="20">20</option>
                        <option :value="50">50</option>
                        <option :value="100">100</option>
                    </select>
                </div>
            </div>

            <!-- Loading State: Real Table Skeleton (desktop) + Card Skeletons (mobile) -->
            <template v-if="isLoading">
                <div class="table-responsive d-none d-md-block">
                    <table class="table verticle-middle mb-0 doc-table">
                        <thead class="table-light text-nowrap">
                            <tr>
                                <th>Receipt #</th>
                                <th v-if="col('date')">Date &amp; Time</th>
                                <th v-if="col('customer')">Customer</th>
                                <th v-if="col('order_type')">Order Type</th>
                                <th v-if="col('items')">Items</th>
                                <th v-if="col('payment_method')">Payment</th>
                                <th v-if="col('paid_amount')" class="text-end">Amount Paid</th>
                                <th v-if="col('cashier')">Cashier</th>
                                <th class="text-end">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="n in 6" :key="`sk-rcp-${n}`">
                                <td>
                                    <SkeletonLoader type="text" width="125px" height="14px" class="mb-1" />
                                    <SkeletonLoader type="rectangle" width="76px" height="18px" custom-radius="4px" />
                                </td>
                                <td v-if="col('date')"><SkeletonLoader type="text" width="105px" height="13px" /></td>
                                <td v-if="col('customer')">
                                    <SkeletonLoader type="text" width="115px" height="14px" class="mb-1" />
                                    <SkeletonLoader type="text" width="85px" height="11px" />
                                </td>
                                <td v-if="col('order_type')"><SkeletonLoader type="rectangle" width="86px" height="22px" custom-radius="6px" /></td>
                                <td v-if="col('items')"><SkeletonLoader type="text" width="110px" height="13px" /></td>
                                <td v-if="col('payment_method')"><SkeletonLoader type="rectangle" width="68px" height="20px" custom-radius="4px" /></td>
                                <td v-if="col('paid_amount')" class="text-end"><SkeletonLoader type="text" width="82px" height="15px" class="ms-auto" /></td>
                                <td v-if="col('cashier')"><SkeletonLoader type="text" width="90px" height="13px" /></td>
                                <td class="text-end">
                                    <div class="d-inline-flex gap-2">
                                        <SkeletonLoader type="rectangle" width="62px" height="28px" custom-radius="4px" />
                                        <SkeletonLoader type="rectangle" width="32px" height="28px" custom-radius="4px" />
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <td :colspan="receiptFooterLabelColspan" class="fw-bold text-dark">
                                    <span>Totals ({{ receipts.length }} {{ receipts.length === 1 ? 'receipt' : 'receipts' }})</span>
                                    <small v-if="lastPage > 1" class="text-muted fw-normal d-block">
                                        This page · All filtered: {{ total }} receipts
                                    </small>
                                </td>
                                <td v-if="col('items')" class="rcp-num">
                                    <div class="fw-bold text-dark font-size-12">{{ formatQty(receiptsTableTotals.itemsQty) }} qty</div>
                                    <div v-if="receiptsTableTotals.discountAmount > 0" class="font-size-12 text-warning fw-semibold">
                                        Disc -{{ formatKES(receiptsTableTotals.discountAmount) }}
                                    </div>
                                </td>
                                <td v-if="col('payment_method')" class="font-size-12 text-muted">
                                    <span v-if="receiptsTableTotals.discountedCount > 0">
                                        {{ receiptsTableTotals.discountedCount }} discounted
                                    </span>
                                </td>
                                <td v-if="col('paid_amount')" class="text-end text-nowrap rcp-num">
                                    <div class="fw-bold text-dark font-size-13">{{ formatKES(receiptsTableTotals.paidAmount) }}</div>
                                    <div v-if="receiptsTableTotals.outstandingAmount > 0" class="font-size-12 text-danger">
                                        Bal: {{ formatKES(receiptsTableTotals.outstandingAmount) }}
                                    </div>
                                    <div v-else-if="lastPage > 1 && summary.total_paid_amount > 0" class="font-size-12 text-muted fw-normal">
                                        Period: {{ formatKES(summary.total_paid_amount) }}
                                    </div>
                                </td>
                                <td v-if="col('cashier')"></td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <div class="d-md-none p-3 d-flex flex-column gap-2">
                    <div v-for="n in 4" :key="`sk-rcp-m-${n}`" class="p-3 rounded-2 bg-white rcp-mobile-card">
                        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                            <div class="flex-grow-1">
                                <SkeletonLoader type="text" width="130px" height="14px" class="mb-1" />
                                <SkeletonLoader type="text" width="170px" height="11px" />
                            </div>
                            <SkeletonLoader type="text" width="78px" height="16px" />
                        </div>
                        <div class="d-flex gap-2 pt-2 border-top">
                            <SkeletonLoader type="rectangle" width="82px" height="20px" custom-radius="4px" />
                            <SkeletonLoader type="rectangle" width="64px" height="20px" custom-radius="4px" />
                        </div>
                    </div>
                </div>
            </template>

            <!-- Error State -->
            <div v-else-if="loadError" class="p-5 text-center">
                <Icon icon="ri:error-warning-line" class="text-danger mb-2" style="font-size: 44px;" />
                <h6 class="fw-bold text-dark">Could not load receipts</h6>
                <p class="text-muted font-size-13 mb-3">{{ loadError }}</p>
                <button type="button" class="btn btn-primary btn-sm" @click="fetchReceipts(page)">
                    Try Again
                </button>
            </div>

            <!-- Empty State -->
            <div v-else-if="receipts.length === 0" class="p-5 text-center">
                <Icon icon="ri:bill-line" class="text-muted opacity-25 mb-2" style="font-size: 56px;" />
                <h6 class="fw-bold text-dark mb-1">No receipts found</h6>
                <p class="text-muted font-size-13 mb-3">
                    {{ hasActiveFilters ? 'Try adjusting or clearing your filters.' : 'Completed POS checkouts will appear here automatically.' }}
                </p>
                <button v-if="hasActiveFilters" type="button" class="btn btn-white btn-sm" @click="clearAllFilters">
                    Clear all filters
                </button>
                <router-link v-else to="/sell" class="btn btn-primary btn-sm">
                    Go to Counter
                </router-link>
            </div>

            <!-- Desktop Table View -->
            <template v-else>
                <div class="table-responsive d-none d-md-block">
                    <table class="table verticle-middle table-hover mb-0 doc-table">
                        <thead class="table-light text-nowrap">
                            <tr>
                                <th class="sortable" @click="toggleSort('order_number')">
                                    Receipt #
                                    <i v-if="sortBy === 'order_number'" :class="sortIcon" class="ms-1"></i>
                                    <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                                </th>
                                <th v-if="col('date')" class="sortable" @click="toggleSort('created_at')">
                                    Date &amp; Time
                                    <i v-if="sortBy === 'created_at'" :class="sortIcon" class="ms-1"></i>
                                    <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                                </th>
                                <th v-if="col('customer')">Customer</th>
                                <th v-if="col('order_type')" class="sortable" @click="toggleSort('fulfilment_method')">
                                    Order Type
                                    <i v-if="sortBy === 'fulfilment_method'" :class="sortIcon" class="ms-1"></i>
                                    <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                                </th>
                                <th v-if="col('items')">Items</th>
                                <th v-if="col('payment_method')">Payment</th>
                                <th v-if="col('paid_amount')" class="text-end sortable" @click="toggleSort('paid_amount')">
                                    Amount Paid
                                    <i v-if="sortBy === 'paid_amount'" :class="sortIcon" class="ms-1"></i>
                                    <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                                </th>
                                <th v-if="col('cashier')">Cashier</th>
                                <th class="text-end">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="rcp in receipts"
                                :key="rcp.id"
                                class="rcp-row"
                                @click="openReceipt(rcp, null)"
                            >
                                <td>
                                    <div class="font-monospace fw-bold text-dark font-size-13">
                                        {{ rcp.receipt_number || rcp.order_number }}
                                    </div>
                                    <!-- The money and its confirmation, side by side (27 Nov 2026) -->
                                    <PaymentStatusBadges :order="rcp" class="mt-1" />

                                </td>
                                <td v-if="col('date')" class="text-nowrap font-size-12 text-muted">
                                    {{ formatDateTime(rcp.created_at) }}
                                </td>
                                <td v-if="col('customer')">
                                    <div class="fw-semibold text-dark font-size-13 text-truncate" style="max-width: 170px;">
                                        {{ rcp.customer?.name || 'Walk-in' }}
                                    </div>
                                    <div v-if="rcp.customer?.phone" class="font-size-11 text-muted">
                                        {{ rcp.customer.phone }}
                                    </div>
                                </td>
                                <td v-if="col('order_type')" class="text-nowrap">
                                    <span
                                        class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                        :style="{
                                            backgroundColor: getOrderTypeBadge(rcp).bg,
                                            color: getOrderTypeBadge(rcp).color,
                                            border: '1px solid ' + getOrderTypeBadge(rcp).border,
                                        }"
                                    >
                                        <Icon :icon="getOrderTypeBadge(rcp).icon" class="font-size-13" />
                                        <span>{{ getOrderTypeBadge(rcp).label }}</span>
                                    </span>
                                </td>
                                <td v-if="col('items')" style="max-width: 220px;">
                                    <div
                                        v-if="getItemsPreview(rcp).length"
                                        class="min-w-0"
                                        :title="formatItemsTooltip(rcp)"
                                    >
                                        <div class="d-flex align-items-center gap-1 min-w-0">
                                            <span class="font-size-12 text-dark fw-medium text-truncate">
                                                {{ formatItemsInline(rcp) }}
                                            </span>
                                            <span
                                                v-if="getExtraItemsCount(rcp) > 0"
                                                class="badge bg-light text-muted border font-size-10 fw-semibold flex-shrink-0"
                                            >
                                                +{{ getExtraItemsCount(rcp) }}
                                            </span>
                                        </div>
                                        <div class="font-size-11 text-muted rcp-num mt-1">
                                            {{ rcp.items_count || 0 }} item{{ (rcp.items_count || 0) === 1 ? '' : 's' }} · {{ formatQty(rcp.items_quantity_sum) }} qty
                                        </div>
                                    </div>
                                    <span v-else class="font-size-12 text-muted rcp-num">
                                        {{ rcp.items_count || 0 }} ({{ formatQty(rcp.items_quantity_sum) }} qty)
                                    </span>
                                </td>
                                <td v-if="col('payment_method')">
                                    <div class="d-flex align-items-center flex-wrap gap-1">
                                        <span
                                            v-if="rcp.is_split_payment"
                                            class="badge bg-primary-subtle text-primary border border-primary-subtle font-size-10 fw-semibold"
                                        >
                                            Split ({{ (rcp.payments || []).length }})
                                        </span>
                                        <span
                                            v-for="m in (rcp.payment_methods || [])"
                                            :key="m"
                                            class="badge font-size-10 fw-semibold text-uppercase"
                                            :class="methodBadgeClass(m)"
                                        >
                                            {{ formatMethod(m) }}
                                        </span>
                                    </div>
                                </td>
                                <td v-if="col('paid_amount')" class="text-end text-nowrap rcp-num">
                                    <div class="fw-bold text-dark font-size-13">{{ formatKES(rcp.paid_amount) }}</div>
                                    <div v-if="Number(rcp.outstanding_balance) > 0" class="font-size-11 text-danger">
                                        Bal: {{ formatKES(rcp.outstanding_balance) }}
                                    </div>
                                </td>
                                <td v-if="col('cashier')" class="font-size-12 text-dark text-nowrap">
                                    {{ rcp.cashier?.name || 'Staff' }}
                                </td>
                                <td class="text-end text-nowrap" @click.stop>
                                    <div class="d-inline-flex align-items-center gap-2">
                                        <button
                                            type="button"
                                            class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                                            title="View Receipt"
                                            @click="openReceipt(rcp, null)"
                                        >
                                            <Icon icon="ri:eye-line" class="font-size-14 text-primary" />
                                            <span>View</span>
                                        </button>
                                        <button
                                            type="button"
                                            class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                                            title="Reprint Receipt"
                                            @click="openReceipt(rcp, 'print')"
                                        >
                                            <Icon icon="ri:printer-line" class="font-size-14" />
                                            <span class="d-none d-xl-inline">Reprint</span>
                                        </button>
                                        <button
                                            v-if="canManageReturns && canOrderBeReturned(rcp)"
                                            type="button"
                                            class="btn btn-sm btn-white d-inline-flex align-items-center gap-1 text-danger"
                                            title="Issue Credit / Return Note"
                                            @click="openReturnModal(rcp)"
                                        >
                                            <Icon icon="ri:refund-2-line" class="font-size-14" />
                                            <span class="d-none d-xxl-inline">Return</span>
                                        </button>
                                        <button
                                            type="button"
                                            class="btn btn-sm btn-white d-inline-flex align-items-center"
                                            title="Download PDF"
                                            aria-label="Download PDF"
                                            @click="openReceipt(rcp, 'pdf')"
                                        >
                                            <Icon icon="ri:file-pdf-2-line" class="font-size-14 text-danger" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <td :colspan="receiptFooterLabelColspan" class="fw-bold text-dark">
                                    <span>Totals ({{ receipts.length }} {{ receipts.length === 1 ? 'receipt' : 'receipts' }})</span>
                                    <small v-if="lastPage > 1" class="text-muted fw-normal d-block">
                                        This page · All filtered: {{ total }} receipts
                                    </small>
                                </td>
                                <td v-if="col('items')" class="rcp-num">
                                    <div class="fw-bold text-dark font-size-12">{{ formatQty(receiptsTableTotals.itemsQty) }} qty</div>
                                    <div v-if="receiptsTableTotals.discountAmount > 0" class="font-size-12 text-warning fw-semibold">
                                        Disc -{{ formatKES(receiptsTableTotals.discountAmount) }}
                                    </div>
                                </td>
                                <td v-if="col('payment_method')" class="font-size-12 text-muted">
                                    <span v-if="receiptsTableTotals.discountedCount > 0">
                                        {{ receiptsTableTotals.discountedCount }} discounted
                                    </span>
                                </td>
                                <td v-if="col('paid_amount')" class="text-end text-nowrap rcp-num">
                                    <div class="fw-bold text-dark font-size-13">{{ formatKES(receiptsTableTotals.paidAmount) }}</div>
                                    <div v-if="receiptsTableTotals.outstandingAmount > 0" class="font-size-12 text-danger">
                                        Bal: {{ formatKES(receiptsTableTotals.outstandingAmount) }}
                                    </div>
                                    <div v-else-if="lastPage > 1 && summary.total_paid_amount > 0" class="font-size-12 text-muted fw-normal">
                                        Period: {{ formatKES(summary.total_paid_amount) }}
                                    </div>
                                </td>
                                <td v-if="col('cashier')"></td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <!-- Mobile Cards View (< 768px) -->
                <div class="d-md-none p-3 d-flex flex-column gap-2">
                    <div
                        v-for="rcp in receipts"
                        :key="rcp.id"
                        class="p-3 rounded-2 bg-white rcp-mobile-card"
                        @click="openReceipt(rcp, null)"
                    >
                        <div class="d-flex justify-content-between align-items-start gap-2">
                            <div class="min-w-0">
                                <div class="font-monospace fw-bold text-dark font-size-13">
                                    {{ rcp.receipt_number || rcp.order_number }}
                                </div>
                                <div class="font-size-12 text-muted mt-1">
                                    {{ rcp.customer?.name || 'Walk-in' }} · {{ formatDateTime(rcp.created_at) }}
                                </div>
                            </div>
                            <div class="text-end flex-shrink-0 rcp-num">
                                <div class="fw-bold text-dark font-size-14">{{ formatKES(rcp.paid_amount) }}</div>
                                <PaymentStatusBadges :order="rcp" compact class="mt-1 justify-content-end" />
                            </div>
                        </div>

                        <div class="d-flex align-items-center justify-content-between gap-2 mt-2 pt-2 border-top font-size-11 text-muted">
                            <div class="d-flex align-items-center flex-wrap gap-1">
                                <span
                                    class="badge d-inline-flex align-items-center gap-1 fw-semibold"
                                    :style="{
                                        backgroundColor: getOrderTypeBadge(rcp).bg,
                                        color: getOrderTypeBadge(rcp).color,
                                        border: '1px solid ' + getOrderTypeBadge(rcp).border,
                                    }"
                                >
                                    <Icon :icon="getOrderTypeBadge(rcp).icon" class="font-size-12" />
                                    <span>{{ getOrderTypeBadge(rcp).label }}</span>
                                </span>
                                <span
                                    v-for="m in (rcp.payment_methods || [])"
                                    :key="m"
                                    class="badge text-uppercase"
                                    :class="methodBadgeClass(m)"
                                >
                                    {{ formatMethod(m) }}
                                </span>
                            </div>
                            <span>{{ rcp.cashier?.name || 'Staff' }}</span>
                        </div>

                        <div class="d-flex align-items-center gap-2 mt-2 pt-2 border-top" @click.stop>
                            <button
                                type="button"
                                class="btn btn-sm btn-white flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                                @click="openReceipt(rcp, null)"
                            >
                                <Icon icon="ri:eye-line" class="font-size-14 text-primary" />
                                <span>View</span>
                            </button>
                            <button
                                type="button"
                                class="btn btn-sm btn-white flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                                @click="openReceipt(rcp, 'print')"
                            >
                                <Icon icon="ri:printer-line" class="font-size-14" />
                                <span>Reprint</span>
                            </button>
                            <button
                                v-if="canManageReturns && canOrderBeReturned(rcp)"
                                type="button"
                                class="btn btn-sm btn-white d-inline-flex align-items-center justify-content-center text-danger"
                                title="Issue Credit / Return Note"
                                @click="openReturnModal(rcp)"
                            >
                                <Icon icon="ri:refund-2-line" class="font-size-14" />
                            </button>
                            <button
                                type="button"
                                class="btn btn-sm btn-white d-inline-flex align-items-center justify-content-center"
                                title="Download PDF"
                                @click="openReceipt(rcp, 'pdf')"
                            >
                                <Icon icon="ri:file-pdf-2-line" class="font-size-14 text-danger" />
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Pagination Footer -->
                <div
                    v-if="lastPage > 1"
                    class="px-3 px-md-4 py-3 border-top bg-white d-flex align-items-center justify-content-between flex-wrap gap-2"
                >
                    <span class="font-size-12 text-muted">
                        Page <strong class="text-dark">{{ page }}</strong> of <strong class="text-dark">{{ lastPage }}</strong>
                    </span>
                    <div class="d-flex align-items-center gap-1">
                        <button
                            type="button"
                            class="btn btn-sm btn-white"
                            :disabled="page <= 1 || isLoading"
                            @click="fetchReceipts(page - 1)"
                        >
                            Previous
                        </button>
                        <button
                            v-for="pNum in visiblePages"
                            :key="pNum"
                            type="button"
                            class="btn btn-sm"
                            :class="pNum === page ? 'btn-primary' : 'btn-white'"
                            :disabled="isLoading"
                            @click="fetchReceipts(pNum)"
                        >
                            {{ pNum }}
                        </button>
                        <button
                            type="button"
                            class="btn btn-sm btn-white"
                            :disabled="page >= lastPage || isLoading"
                            @click="fetchReceipts(page + 1)"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </template>
        </div>

        <!-- Receipt Details / Print / Reprint / PDF Modal -->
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
            @returned="onCreditNoteIssued"
        />

        <!-- Return / Credit Note Modal -->
        <CreateReturnNoteModal
            :open="showReturnModal"
            :order="returnTargetOrder"
            @close="showReturnModal = false"
            @created="onCreditNoteIssued"
            @open-receipt="onOpenReceiptFromReturn"
        />

        <!-- Corporate Export & Email Report Modal -->
        <ReceiptsExportModal
            :open="showExportModal"
            :initial-date-from="dateFrom"
            :initial-date-to="dateTo"
            :initial-columns="visibleExportColumnKeys"
            :filters="activeExportFilters"
            :cashier-options="cashierOptions"
            :customer-options="customerOptions"
            :payment-method-options="paymentMethodOptions"
            :branding="reportBranding"
            @close="showExportModal = false"
            @exported="onReportExported"
            @emailed="onReportEmailed"
        />

        <!-- Toast -->
        <ImageToast
            :status="toastStatus"
            :title="toastTitle"
            :message="toastMessage"
            :image="toastImage"
            :image-height="64"
            @hide="toastStatus = null"
        />
    </div>
</template>

<script setup>
/**
 * Receipts.List.vue — POS Receipt Management (/sell/receipts)
 *
 * Reads:
 *   GET  /api/v1/tenant/sales/orders          (paginated receipts + summary + cashiers)
 *   GET  /api/v1/tenant/sales/orders/{id}     (full receipt with items, payments, delivery)
 * Writes:
 *   POST /api/v1/tenant/sales/orders/{id}/reprint (audit-only reprint logging)
 *
 * Roles: owner, manager, cashier, waiter
 * Modelled on: Staff.List.vue, Stock.List.vue, Tabs.List.vue
 */
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { Icon } from "@iconify/vue";
import { format, subDays } from "date-fns";

// API
import salesApi from "@/api/sales";

// Components
import SkeletonLoader from "@/components/Loaders/SkeletonLoader.vue";
import ImageToast from "@/components/ImageToast.vue";
import DateRangePicker from "@/components/DatePickers/datePicker.facebookstyle.vue";
import ReceiptDetailsModal from "./components/ReceiptDetailsModal.vue";
import ReceiptsExportModal from "./components/ReceiptsExportModal.vue";
import CreateReturnNoteModal from "./components/CreateReturnNoteModal.vue";
import PaymentStatusBadges from "@/components/Payments/PaymentStatus.Badges.vue";
import { VERIFICATION_FILTERS } from "@/utils/paymentStatus";
import { useAuthStore } from "@/stores/auth";
import { canOrderBeReturned } from "./helpers/creditNoteMeta";

// Utils
import { formatKES } from "@/utils/currency";
import { getOrderTypeBadge } from "@/utils/orderTypes";
import { buildPeriodDelta, formatQtyCompact } from "@/utils/periodDelta";
import successImage from "@/assets/images/icons/check.png";
import errorImage from "@/assets/images/icons/error.png";

const route = useRoute();
const authStore = useAuthStore();
const canManageReturns = computed(() => {
    const r = String(authStore.role || authStore.membership?.role || "").toLowerCase();
    return r === "owner" || r === "manager";
});
const showReturnModal = ref(false);
const returnTargetOrder = ref(null);

function openReturnModal(rcp) {
    if (!rcp?.id || !canManageReturns.value) return;
    returnTargetOrder.value = rcp;
    showReturnModal.value = true;
}

function onCreditNoteIssued(cn) {
    showToast("success", "Credit Note Issued", `${cn?.credit_note_number || "Return"} recorded cleanly.`);
    if (showDetailsModal.value && selectedReceiptId.value) {
        fetchReceiptDetails(selectedReceiptId.value);
    }
    fetchReceipts(page.value);
}

async function onOpenReceiptFromReturn({ order, mode }) {
    showReturnModal.value = false;
    if (order?.id) {
        await openReceipt(order, mode || "preview");
    }
}

// Data & Pagination
const receipts = ref([]);
const isLoading = ref(false);
const loadError = ref("");
const page = ref(1);
const perPage = ref(20);
const lastPage = ref(1);
const total = ref(0);
const cashierOptions = ref([]);
const customerOptions = ref([]);
const tenantPaymentMethods = ref([]);
const reportBranding = ref(null);

const summary = ref({
    total_receipts: 0,
    total_sales_value: 0,
    total_paid_amount: 0,
    items_sold: 0,
    items_lines_count: 0,
    cash_amount: 0,
    cash_count: 0,
    mpesa_amount: 0,
    mpesa_count: 0,
    other_amount: 0,
    other_count: 0,
    split_count: 0,
    pending_verification_count: 0,
    flagged_count: 0,
    previous_period: null,
});

// KPI cards styled identically to Open Tabs & Bills (Tabs.List.vue)
const kpiCards = computed(() => {
    const prev = summary.value.previous_period;
    const avgItems = summary.value.total_receipts > 0
        ? (summary.value.items_sold / summary.value.total_receipts).toFixed(1)
        : "0";

    return [
        {
            key: "total",
            label: "Total Receipts",
            value: summary.value.total_receipts.toLocaleString(),
            delta: buildPeriodDelta(summary.value.total_receipts, prev?.total_receipts, prev, { type: "count" }),
            note: `${formatKES(summary.value.total_sales_value)} sales · ${summary.value.split_count} split`,
            icon: "ri:bill-line",
            color: "#3b82f6",
            clickable: false,
        },
        {
            key: "items",
            label: "Items Sold",
            value: formatQtyCompact(summary.value.items_sold),
            delta: buildPeriodDelta(summary.value.items_sold, prev?.items_sold, prev, { type: "count" }),
            note: `${avgItems} avg / receipt · ${summary.value.items_lines_count.toLocaleString()} line${summary.value.items_lines_count === 1 ? "" : "s"}`,
            icon: "ri:shopping-bag-3-line",
            color: "#8b5cf6",
            clickable: false,
        },
        {
            key: "cash",
            label: "Cash Transactions",
            value: formatKES(summary.value.cash_amount),
            delta: buildPeriodDelta(summary.value.cash_amount, prev?.cash_amount, prev, { type: "money" }),
            note: `${summary.value.cash_count} transaction${summary.value.cash_count === 1 ? "" : "s"}`,
            icon: "ri:money-dollar-circle-line",
            color: "#f59e0b",
            clickable: true,
            onClick: () => {
                paymentMethodFilter.value = paymentMethodFilter.value === "cash" ? "all" : "cash";
                applyFilters(1);
            },
        },
        {
            key: "mpesa",
            label: "M-PESA Transactions",
            value: formatKES(summary.value.mpesa_amount),
            delta: buildPeriodDelta(summary.value.mpesa_amount, prev?.mpesa_amount, prev, { type: "money" }),
            note: summary.value.other_amount > 0
                ? `${summary.value.mpesa_count} M-PESA · Other ${formatKES(summary.value.other_amount)}`
                : `${summary.value.mpesa_count} transaction${summary.value.mpesa_count === 1 ? "" : "s"}`,
            icon: "ri:smartphone-line",
            color: "#10b981",
            clickable: true,
            onClick: () => {
                paymentMethodFilter.value = paymentMethodFilter.value === "mpesa" ? "all" : "mpesa";
                applyFilters(1);
            },
        },
        {
            key: "pending",
            label: "Awaiting Confirmation",
            value: summary.value.pending_verification_count.toLocaleString(),
            delta: buildPeriodDelta(summary.value.pending_verification_count, prev?.pending_verification_count, prev, { type: "count", invertTone: true }),
            // Cash needs no confirmation (checked at shift close), so "nothing waiting" is the honest all-clear
            note: summary.value.flagged_count > 0
                ? `${summary.value.flagged_count} flagged · Click to review`
                : summary.value.pending_verification_count > 0
                    ? "M-PESA / bank not yet confirmed"
                    : "Nothing waiting to be confirmed",
            icon: summary.value.pending_verification_count > 0 ? "ri:error-warning-line" : "ri:verified-badge-fill",
            color: summary.value.pending_verification_count > 0 ? "#ef4444" : "#10b981",
            clickable: true,
            onClick: () => {
                paymentStatusFilter.value = paymentStatusFilter.value === "pending_verification" ? "all" : "pending_verification";
                applyFilters(1);
            },
        },
    ];
});

// Filters — shared DateRangePicker defaults to last 30 days
const searchQuery = ref("");
const dateFrom = ref(subDays(new Date(), 29));
const dateTo = ref(new Date());
const paymentMethodFilter = ref("all");
const orderTypeFilter = ref("all");
const customerFilter = ref("all");
const cashierFilter = ref("all");
const paymentStatusFilter = ref("all");
const discountFilter = ref("all");
let searchDebounce = null;

// Sorting (server-side)
const sortBy = ref("created_at");
const sortOrder = ref("desc");
const sortIcon = computed(() => (sortOrder.value === "asc" ? "mdi mdi-arrow-up text-primary" : "mdi mdi-arrow-down text-primary"));

function toggleSort(column) {
    if (sortBy.value === column) {
        sortOrder.value = sortOrder.value === "asc" ? "desc" : "asc";
    } else {
        sortBy.value = column;
        sortOrder.value = column === "order_number" || column === "fulfilment_method" ? "asc" : "desc";
    }
    applyFilters(1);
}

// Column Visibility (Receipt # and Actions are always shown)
const toggleableColumns = [
    { key: "date", label: "Date & Time" },
    { key: "customer", label: "Customer" },
    { key: "order_type", label: "Order Type" },
    { key: "items", label: "Items" },
    { key: "payment_method", label: "Payment Method" },
    { key: "paid_amount", label: "Amount Paid" },
    { key: "cashier", label: "Cashier" },
];

const defaultVisibleColumns = () => ({
    date: true,
    customer: true,
    order_type: true,
    items: true,
    payment_method: true,
    paid_amount: true,
    cashier: true,
});

const visibleColumns = ref(defaultVisibleColumns());

function col(key) {
    return visibleColumns.value[key] !== false;
}

function resetColumns() {
    visibleColumns.value = defaultVisibleColumns();
}

// Export & Email Report Modal
const showExportModal = ref(false);

const visibleExportColumnKeys = computed(() => {
    const keys = ["receipt_number"];
    if (col("date")) keys.push("date");
    if (col("customer")) keys.push("customer");
    if (col("order_type")) keys.push("order_type");
    if (col("items")) keys.push("items");
    if (col("payment_method")) keys.push("payment_method");
    keys.push("status");
    if (col("paid_amount")) keys.push("paid_amount");
    if (col("cashier")) keys.push("cashier");
    return keys;
});

const activeExportFilters = computed(() => ({
    search: searchQuery.value.trim() || undefined,
    payment_method: paymentMethodFilter.value !== "all" ? paymentMethodFilter.value : undefined,
    order_type: orderTypeFilter.value !== "all" ? orderTypeFilter.value : undefined,
    customer_id: customerFilter.value !== "all" ? customerFilter.value : undefined,
    cashier_id: cashierFilter.value !== "all" ? cashierFilter.value : undefined,
    payment_status: paymentStatusFilter.value !== "all" && !VERIFICATION_FILTERS.includes(paymentStatusFilter.value) ? paymentStatusFilter.value : undefined,
    verification_status: VERIFICATION_FILTERS.includes(paymentStatusFilter.value) ? paymentStatusFilter.value : undefined,
    discounted: discountFilter.value !== "all" ? discountFilter.value : undefined,
    sort_by: sortBy.value,
    sort_order: sortOrder.value,
}));

function onReportExported({ format: fmt, count }) {
    showExportModal.value = false;
    showToast("success", "Report Ready", `Exported ${count} receipt${count === 1 ? "" : "s"} as ${String(fmt || "").toUpperCase()}.`);
}

function onReportEmailed({ recipientsCount, rowsCount }) {
    showExportModal.value = false;
    showToast(
        "success",
        "Report Sent",
        `Emailed receipts report (${rowsCount} row${rowsCount === 1 ? "" : "s"}) to ${recipientsCount} recipient${recipientsCount === 1 ? "" : "s"}.`
    );
}

// Details Modal
const showDetailsModal = ref(false);
const selectedReceipt = ref(null);
const selectedReceiptId = ref(null);
const isLoadingDetails = ref(false);
const detailsError = ref("");
const autoPrintMode = ref(null);

// Toast
const toastStatus = ref(null);
const toastTitle = ref("");
const toastMessage = ref("");
const toastImage = ref(null);

function showToast(status, title, message) {
    toastStatus.value = status;
    toastTitle.value = title;
    toastMessage.value = message;
    toastImage.value = status === "success" ? successImage : status === "error" ? errorImage : null;
}

const paymentMethodOptions = computed(() => {
    const opts = [{ value: "all", label: "All Methods" }];
    const configured = tenantPaymentMethods.value || [];

    if (configured.length > 0) {
        const hasCash = configured.some((pm) => String(pm.type || "").toLowerCase() === "cash");
        if (!hasCash) {
            opts.push({ value: "cash", label: "Cash" });
        }
        for (const pm of configured) {
            const sub = pm.identifier ? ` (${pm.identifier})` : "";
            opts.push({
                value: `pm:${pm.id}`,
                label: `${pm.name}${sub}`,
            });
        }
        opts.push({ value: "split", label: "Split Payment" });
        return opts;
    }

    // Fallback before first fetch completes
    return [
        { value: "all", label: "All Methods" },
        { value: "cash", label: "Cash" },
        { value: "mpesa", label: "M-PESA" },
        { value: "split", label: "Split Payment" },
    ];
});

const orderTypeOptions = [
    { value: "all", label: "All Types" },
    { value: "dine_in", label: "Dine-In" },
    { value: "counter", label: "Counter Sale" },
    { value: "takeaway", label: "Takeaway" },
    { value: "delivery", label: "Delivery" },
];

// Money first, then confirmation; confirmation values go to the API as
// verification_status (utils/paymentStatus.js), money values as payment_status
const paymentStatusOptions = [
    { value: "all", label: "All Statuses" },
    { value: "paid", label: "Paid" },
    { value: "partially_paid", label: "Partly paid" },
    { value: "unpaid", label: "Unpaid" },
    { value: "pending_verification", label: "Awaiting confirmation" },
    { value: "verified", label: "Confirmed" },
    { value: "flagged", label: "Flagged" },
];

const discountOptions = [
    { value: "all", label: "All Receipts" },
    { value: "1", label: "Discounted Receipts" },
    { value: "0", label: "Full Price (No Discount)" },
];

const paymentMethodLabel = computed(
    () => paymentMethodOptions.value.find((o) => o.value === paymentMethodFilter.value)?.label || "Payment"
);
const orderTypeLabel = computed(
    () => orderTypeOptions.find((o) => o.value === orderTypeFilter.value)?.label || "Order Type"
);
const paymentStatusLabel = computed(
    () => paymentStatusOptions.find((o) => o.value === paymentStatusFilter.value)?.label || "Status"
);
const discountLabel = computed(() => {
    if (discountFilter.value === "1") return "Discounted";
    if (discountFilter.value === "0") return "Full price";
    return "Discount";
});

const receiptFooterLabelColspan = computed(() => {
    let span = 1; // Receipt # is always visible
    if (col("date")) span += 1;
    if (col("customer")) span += 1;
    if (col("order_type")) span += 1;
    return span;
});

const receiptsTableTotals = computed(() => {
    let itemsQty = 0;
    let discountAmount = 0;
    let discountedCount = 0;
    let paidAmount = 0;
    let outstandingAmount = 0;
    for (const rcp of receipts.value) {
        itemsQty += Number(rcp.items_quantity_sum ?? rcp.items_sum_quantity ?? rcp.items_count ?? 0);
        const disc = Number(rcp.discount_amount || 0);
        discountAmount += disc;
        if (disc > 0 || Number(rcp.bill_discount_amount || 0) > 0) discountedCount += 1;
        paidAmount += Number(rcp.paid_amount || 0);
        outstandingAmount += Number(rcp.outstanding_balance || 0);
    }
    return { itemsQty, discountAmount, discountedCount, paidAmount, outstandingAmount };
});
const customerLabel = computed(() => {
    if (customerFilter.value === "all") return "Customer";
    if (customerFilter.value === "walk_in") return "Walk-in";
    return customerOptions.value.find((c) => String(c.id) === String(customerFilter.value))?.name || "Customer";
});
const cashierLabel = computed(() => {
    if (cashierFilter.value === "all") return "Cashier";
    if (cashierFilter.value === "mine") return "Mine";
    return cashierOptions.value.find((u) => String(u.id) === String(cashierFilter.value))?.name || "Cashier";
});

const activeFilterCount = computed(() => {
    let n = 0;
    if (paymentMethodFilter.value !== "all") n += 1;
    if (orderTypeFilter.value !== "all") n += 1;
    if (customerFilter.value !== "all") n += 1;
    if (cashierFilter.value !== "all") n += 1;
    if (paymentStatusFilter.value !== "all") n += 1;
    if (discountFilter.value !== "all") n += 1;
    return n;
});

const hasActiveFilters = computed(() =>
    Boolean(searchQuery.value.trim()) || activeFilterCount.value > 0
);

const showingFrom = computed(() => (total.value === 0 ? 0 : (page.value - 1) * perPage.value + 1));
const showingTo = computed(() => Math.min(total.value, page.value * perPage.value));

const visiblePages = computed(() => {
    const pages = [];
    const start = Math.max(1, page.value - 2);
    const end = Math.min(lastPage.value, start + 4);
    for (let p = start; p <= end; p += 1) pages.push(p);
    return pages;
});

function resolveDateRange() {
    const out = {};
    if (dateFrom.value) out.date_from = format(new Date(dateFrom.value), "yyyy-MM-dd");
    if (dateTo.value) out.date_to = format(new Date(dateTo.value), "yyyy-MM-dd");
    return out;
}

watch([dateFrom, dateTo], () => {
    applyFilters(1);
});

function onSearchInput() {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => applyFilters(1), 300);
}

function clearSearch() {
    searchQuery.value = "";
    applyFilters(1);
}

function clearAllFilters() {
    searchQuery.value = "";
    dateFrom.value = subDays(new Date(), 29);
    dateTo.value = new Date();
    paymentMethodFilter.value = "all";
    orderTypeFilter.value = "all";
    customerFilter.value = "all";
    cashierFilter.value = "all";
    paymentStatusFilter.value = "all";
    discountFilter.value = "all";
    applyFilters(1);
}

function applyFilters(targetPage = 1) {
    page.value = targetPage;
    fetchReceipts(targetPage);
}

// ---- Fetch Receipts ----
async function fetchReceipts(targetPage = 1) {
    isLoading.value = true;
    loadError.value = "";
    try {
        const range = resolveDateRange();
        const params = {
            page: targetPage,
            per_page: perPage.value,
            sort_by: sortBy.value,
            sort_order: sortOrder.value,
            ...range,
        };
        if (searchQuery.value.trim()) params.search = searchQuery.value.trim();
        if (paymentMethodFilter.value !== "all") params.payment_method = paymentMethodFilter.value;
        if (orderTypeFilter.value !== "all") params.order_type = orderTypeFilter.value;
        if (customerFilter.value !== "all") params.customer_id = customerFilter.value;
        if (cashierFilter.value !== "all") params.cashier_id = cashierFilter.value;
        // Money values filter payment_status, confirmation values verification_status
        if (paymentStatusFilter.value !== "all") {
            params[VERIFICATION_FILTERS.includes(paymentStatusFilter.value) ? "verification_status" : "payment_status"] = paymentStatusFilter.value;
        }
        if (discountFilter.value !== "all") {
            params.discounted = discountFilter.value;
        }

        const res = await salesApi.list(params);
        receipts.value = Array.isArray(res.data?.data) ? res.data.data : [];

        const meta = res.data?.meta || {};
        page.value = meta.current_page || targetPage;
        lastPage.value = meta.last_page || 1;
        total.value = meta.total ?? receipts.value.length;

        if (meta.summary) {
            summary.value = {
                total_receipts: Number(meta.summary.total_receipts || 0),
                total_sales_value: Number(meta.summary.total_sales_value || 0),
                total_paid_amount: Number(meta.summary.total_paid_amount || 0),
                items_sold: Number(meta.summary.items_sold || 0),
                items_lines_count: Number(meta.summary.items_lines_count || 0),
                cash_amount: Number(meta.summary.cash_amount || 0),
                cash_count: Number(meta.summary.cash_count || 0),
                mpesa_amount: Number(meta.summary.mpesa_amount || 0),
                mpesa_count: Number(meta.summary.mpesa_count || 0),
                other_amount: Number(meta.summary.other_amount || 0),
                other_count: Number(meta.summary.other_count || 0),
                split_count: Number(meta.summary.split_count || 0),
                pending_verification_count: Number(meta.summary.pending_verification_count || 0),
                flagged_count: Number(meta.summary.flagged_count || 0),
                previous_period: meta.summary.previous_period || null,
            };
        }
        if (Array.isArray(meta.cashiers)) {
            cashierOptions.value = meta.cashiers;
        }
        if (Array.isArray(meta.customers)) {
            customerOptions.value = meta.customers;
        }
        if (Array.isArray(meta.payment_methods)) {
            tenantPaymentMethods.value = meta.payment_methods;
        }
        if (meta.branding && typeof meta.branding === "object") {
            reportBranding.value = meta.branding;
        }
    } catch (err) {
        console.error("Error fetching receipts:", err);
        loadError.value = err?.response?.data?.message || "Failed to load receipts. Please try again.";
    } finally {
        isLoading.value = false;
    }
}

// ---- Receipt Details & Reprint ----
async function openReceipt(rcp, printMode = null) {
    if (!rcp?.id) return;
    selectedReceiptId.value = rcp.id;
    selectedReceipt.value = rcp;
    autoPrintMode.value = printMode;
    detailsError.value = "";
    showDetailsModal.value = true;
    await fetchReceiptDetails(rcp.id);
}

async function fetchReceiptDetails(orderId) {
    isLoadingDetails.value = true;
    detailsError.value = "";
    try {
        const res = await salesApi.get(orderId);
        selectedReceipt.value = res.data?.order || res.data?.data || selectedReceipt.value;
    } catch (err) {
        console.error("Error fetching receipt details:", err);
        detailsError.value = err?.response?.data?.message || "Could not load full receipt details.";
    } finally {
        isLoadingDetails.value = false;
    }
}

function retrySelectedReceipt() {
    if (selectedReceiptId.value) fetchReceiptDetails(selectedReceiptId.value);
}

function closeDetailsModal() {
    showDetailsModal.value = false;
    autoPrintMode.value = null;
}

function onReceiptPrinted({ order, format }) {
    autoPrintMode.value = null;
    const label = format === "pdf" ? "PDF export" : format === "a4" ? "A4 print" : `${format.replace("thermal_", "")}mm thermal print`;
    showToast("success", "Receipt Ready", `${order.order_number} sent to ${label}.`);
}

function onOrderVerificationUpdated({ order, action }) {
    selectedReceipt.value = order;
    const idx = receipts.value.findIndex((r) => r.id === order.id);
    if (idx !== -1) {
        receipts.value[idx] = { ...receipts.value[idx], ...order };
    }
    showToast(
        action === "verify" ? "success" : "error",
        action === "verify" ? "Payment Verified" : "Payment Flagged",
        action === "verify"
            ? `Payment on ${order.order_number} marked as verified.`
            : `Payment on ${order.order_number} flagged for review.`
    );
    fetchReceipts(page.value);
}

// ---- Formatting Helpers ----
function formatDateTime(ts) {
    if (!ts) return "—";
    const d = new Date(ts);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
}

function formatQty(qty) {
    const n = Number(qty || 0);
    return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
}

function getItemsPreview(rcp) {
    if (Array.isArray(rcp?.items_preview) && rcp.items_preview.length) return rcp.items_preview;
    if (Array.isArray(rcp?.items) && rcp.items.length) {
        return rcp.items.map((i) => ({ name: i.product_name || i.name, quantity: i.quantity }));
    }
    return [];
}

function formatItemsInline(rcp) {
    const preview = getItemsPreview(rcp).slice(0, 2);
    return preview.map((i) => `${formatQty(i.quantity)}× ${i.name}`).join(", ");
}

function getExtraItemsCount(rcp) {
    const totalCount = Number(rcp?.items_count || getItemsPreview(rcp).length || 0);
    return Math.max(0, totalCount - 2);
}

function formatItemsTooltip(rcp) {
    const preview = getItemsPreview(rcp);
    const lines = preview.map((i) => `${formatQty(i.quantity)}× ${i.name}`);
    const extra = Math.max(0, Number(rcp?.items_count || 0) - preview.length);
    if (extra > 0) lines.push(`+${extra} more item${extra === 1 ? "" : "s"}`);
    return lines.join("\n");
}

function formatOrderType(rcp) {
    const fm = String(rcp.fulfilment_method || "").toLowerCase();
    const ch = String(rcp.channel || "").toLowerCase();
    if (fm === "dine_in") return "Dine-In";
    if (fm === "takeaway") return "Takeaway";
    if (fm === "delivery") return "Delivery";
    if (fm === "collection" || ch === "counter") return "Counter Sale";
    if (ch === "tab") return "Tab Settlement";
    return fm || ch || "POS";
}

function formatMethod(m) {
    const v = String(m || "").toLowerCase();
    if (v === "mpesa") return "M-PESA";
    if (v === "cash") return "Cash";
    if (v === "card") return "Card";
    if (v === "bank") return "Bank";
    if (v === "credit") return "Credit";
    return v.toUpperCase();
}

function methodBadgeClass(m) {
    const v = String(m || "").toLowerCase();
    if (v === "cash") return "bg-warning-subtle text-warning";
    if (v === "mpesa") return "bg-success-subtle text-success";
    if (v === "card" || v === "bank") return "bg-info-subtle text-info";
    return "bg-secondary-subtle text-secondary";
}

onMounted(async () => {
    if (route.query.search) {
        searchQuery.value = String(route.query.search);
    }
    await fetchReceipts(1);
    if (route.query.open) {
        const openId = String(route.query.open);
        openReceipt({ id: openId }, null);
    }
});
</script>

<style scoped>
.rcp-kpi-clickable {
    cursor: pointer;
    transition: border-color 0.15s ease, transform 0.12s ease;
}

.rcp-kpi-clickable:hover {
    border-color: rgba(59, 130, 246, 0.35);
}

.rcp-row {
    cursor: pointer;
}

.rcp-mobile-card {
    border: 1px solid #edf0f5;
    cursor: pointer;
}

.rcp-num {
    font-variant-numeric: tabular-nums;
}

th.sortable {
    cursor: pointer;
    user-select: none;
    transition: background-color 0.15s ease;
}

th.sortable:hover {
    background-color: rgba(59, 130, 246, 0.06);
}
</style>
