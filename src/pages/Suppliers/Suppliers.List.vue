<template>
  <div>
    <!-- Page Title & Breadcrumb -->
    <div class="row">
      <div class="col-12">
        <div class="page-title-box d-flex align-items-center justify-content-between gap-2 flex-wrap pb-3">
          <div class="min-w-0">
            <h4 class="mb-0 font-size-18 fw-bold text-dark text-truncate">Suppliers</h4>
            <ol class="breadcrumb m-0 mt-1 font-size-12 flex-nowrap">
              <li class="breadcrumb-item d-none d-sm-block"><router-link to="/">Home</router-link></li>
              <li class="breadcrumb-item">Products &amp; stock</li>
              <li class="breadcrumb-item active text-truncate">Suppliers</li>
            </ol>
          </div>
          <div class="d-flex align-items-center flex-wrap gap-2 flex-shrink-0">
            <router-link
              to="/suppliers/prices"
              class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap"
              title="View & compare supplier prices across products"
              aria-label="Supplier Prices"
            >
              <Icon icon="ri:exchange-funds-line" class="fs-5 text-primary d-flex" />
              <span class="d-none d-md-inline">Supplier Prices</span>
              <span class="d-none d-sm-inline d-md-none">Prices</span>
            </router-link>
            <button
              type="button"
              class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap"
              title="Download Suppliers Statement (PDF, Excel or CSV)"
              aria-label="Download Statement"
              @click="openStatementModal(null)"
            >
              <Icon icon="ri:file-download-line" class="fs-5 text-primary d-flex" />
              <span class="d-none d-md-inline">Download Statement</span>
              <span class="d-none d-sm-inline d-md-none">Statement</span>
            </button>
            <button
              type="button"
              class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap"
              title="Why keep suppliers on PaySol?"
              aria-label="PaySol Tip: Why keep suppliers on PaySol?"
              @click="openSupplierTip"
            >
              <Icon icon="ri:lightbulb-flash-line" class="fs-5 text-warning d-flex" />
              <span class="d-none d-sm-inline">PaySol Tip</span>
            </button>
            <button
              type="button"
              class="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap fw-semibold text-white"
              @click="openAddSupplier"
            >
              <Icon icon="ri:user-add-line" class="fs-5 d-flex" />
              <span class="d-none d-sm-inline">Add Supplier</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Top KPI Metric Cards (matching Receipts.List.vue) -->
    <div class="row g-3 mb-3">
      <div class="col-12 col-sm-6 col-xl-4">
        <div
          class="card mini-stats-wid flat-card mb-0 h-100 sup-kpi-clickable"
          :class="{ 'border-primary': statusFilter === 'all' }"
          @click="setStatusFilter('all')"
        >
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-grow-1 min-w-0">
                <p class="text-muted fw-medium mb-1 text-truncate">Total Registered</p>
                <template v-if="loading && !suppliers.length">
                  <SkeletonLoader type="text" width="55%" height="22px" class="my-1" />
                  <SkeletonLoader type="text" width="45%" height="11px" />
                </template>
                <template v-else>
                  <h4 class="mb-0 text-truncate font-size-20 fw-bold text-dark sup-num">{{ (summary.total_suppliers ?? suppliers.length).toLocaleString() }}</h4>
                  <p class="font-size-12 mb-0 mt-1 text-muted text-truncate">
                    {{ summary.inactive_suppliers ? `${summary.inactive_suppliers} inactive · Click to show all` : 'All vendors on file' }}
                  </p>
                </template>
              </div>
              <span class="avatar-sm flex-shrink-0 ms-2">
                <span class="avatar-title rounded-circle tone-chip font-size-22" style="--tone: #3b82f6;">
                  <Icon icon="ri:truck-line" />
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-4">
        <div
          class="card mini-stats-wid flat-card mb-0 h-100 sup-kpi-clickable"
          :class="{ 'border-success': statusFilter === 'active' }"
          @click="setStatusFilter(statusFilter === 'active' ? 'all' : 'active')"
        >
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-grow-1 min-w-0">
                <p class="text-muted fw-medium mb-1 text-truncate">Active Suppliers</p>
                <template v-if="loading && !suppliers.length">
                  <SkeletonLoader type="text" width="55%" height="22px" class="my-1" />
                  <SkeletonLoader type="text" width="45%" height="11px" />
                </template>
                <template v-else>
                  <h4 class="mb-0 text-truncate font-size-20 fw-bold text-success sup-num">{{ (summary.active_suppliers ?? activeCount).toLocaleString() }}</h4>
                  <p class="font-size-12 mb-0 mt-1 text-muted text-truncate">Available for stock intake</p>
                </template>
              </div>
              <span class="avatar-sm flex-shrink-0 ms-2">
                <span class="avatar-title rounded-circle tone-chip font-size-22" style="--tone: #10b981;">
                  <Icon icon="ri:checkbox-circle-line" />
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-xl-4">
        <div class="card mini-stats-wid flat-card mb-0 h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-grow-1 min-w-0">
                <p class="text-muted fw-medium mb-1 text-truncate">Deliveries Logged</p>
                <template v-if="loading && !suppliers.length">
                  <SkeletonLoader type="text" width="55%" height="22px" class="my-1" />
                  <SkeletonLoader type="text" width="45%" height="11px" />
                </template>
                <template v-else>
                  <h4 class="mb-0 text-truncate font-size-20 fw-bold text-dark sup-num">{{ (summary.total_deliveries ?? 0).toLocaleString() }}</h4>
                  <p class="font-size-12 mb-0 mt-1 text-muted text-truncate">Recorded stock receipts</p>
                </template>
              </div>
              <span class="avatar-sm flex-shrink-0 ms-2">
                <span class="avatar-title rounded-circle tone-chip font-size-22" style="--tone: #0ea5e9;">
                  <Icon icon="ri:inbox-archive-line" />
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Suppliers Card (replicated from Receipts.List.vue) -->
    <div class="card flat-card mb-0">
      <!-- Toolbar: Refresh + Search (.search-box) + Responsive Filter Menu + Columns -->
      <div class="card-body border-bottom">
        <div class="d-flex gap-2 gap-md-3 align-items-center">
          <!-- Refresh -->
          <button
            type="button"
            class="btn btn-light waves-effect p-0 avatar-sm rounded-circle flex-shrink-0"
            title="Refresh suppliers"
            :disabled="loading"
            @click="loadSuppliers(false)"
          >
            <span class="avatar-title bg-transparent text-reset">
              <i class="mdi mdi-refresh fs-4" :class="{ 'mdi-spin': loading }"></i>
            </span>
          </button>

          <!-- Skote Search Box with left search icon & right clear icon -->
          <div class="flex-grow-1" style="min-width: 0;">
            <div class="search-box mb-0 me-0">
              <div class="position-relative">
                <form @submit.prevent="loadSuppliers(true)" class="input-group bg-light rounded pb-0 flex-nowrap">
                  <div class="flex-grow-1">
                    <input
                      v-model="searchQuery"
                      style="border-radius: 0px; padding-right: 35px;"
                      type="text"
                      class="form-control bg-light rounded flex-grow-1"
                      placeholder="Search supplier name, contact person, phone, email, address or KRA PIN..."
                      spellcheck="false"
                      aria-label="Search suppliers"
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

          <!-- Phones & Tablets (< lg): filters & visible columns folded into one circular filter button -->
          <div class="position-relative d-flex d-lg-none flex-shrink-0">
            <button
              type="button"
              title="Filters & Columns"
              aria-label="Filters & Columns"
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
            <div class="dropdown-menu dropdown-menu-end p-3 shadow-sm" style="min-width: 260px; max-height: 75vh; overflow-y: auto;">
              <div class="mb-2">
                <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Status</label>
                <select v-model="statusFilter" class="form-select form-select-sm font-size-12" @change="loadSuppliers(true)">
                  <option value="active">Active only ({{ summary.active_suppliers ?? 0 }})</option>
                  <option value="all">All suppliers ({{ summary.total_suppliers ?? 0 }})</option>
                  <option value="inactive">Inactive ({{ summary.inactive_suppliers ?? 0 }})</option>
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
                v-if="hasFilters"
                type="button"
                class="btn btn-sm btn-light border w-100 mt-1"
                @click="clearAllFilters"
              >
                Clear All Filters
              </button>
            </div>
          </div>

          <!-- Desktop Status Filter (>= lg) -->
          <div class="position-relative d-none d-lg-flex flex-shrink-0">
            <button
              type="button"
              class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2 text-nowrap"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <Icon icon="ri:shield-check-line" class="fs-5" />
              <span>{{ statusLabel }}</span>
              <i class="mdi mdi-chevron-down fs-5"></i>
            </button>
            <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 195px;">
              <h6 class="dropdown-header">Supplier Status</h6>
              <a
                href="javascript:void(0);"
                class="dropdown-item d-flex align-items-center justify-content-between"
                :class="{ active: statusFilter === 'active' }"
                @click="setStatusFilter('active')"
              >
                <span>Active only</span>
                <span class="badge bg-light text-muted ms-2">{{ summary.active_suppliers ?? 0 }}</span>
              </a>
              <a
                href="javascript:void(0);"
                class="dropdown-item d-flex align-items-center justify-content-between"
                :class="{ active: statusFilter === 'all' }"
                @click="setStatusFilter('all')"
              >
                <span>All suppliers</span>
                <span class="badge bg-light text-muted ms-2">{{ summary.total_suppliers ?? 0 }}</span>
              </a>
              <a
                href="javascript:void(0);"
                class="dropdown-item d-flex align-items-center justify-content-between"
                :class="{ active: statusFilter === 'inactive' }"
                @click="setStatusFilter('inactive')"
              >
                <span>Inactive</span>
                <span class="badge bg-light text-muted ms-2">{{ summary.inactive_suppliers ?? 0 }}</span>
              </a>
            </div>
          </div>

          <!-- Desktop Column Visibility Control (>= lg, matches Receipts.List.vue) -->
          <div class="position-relative d-none d-lg-flex flex-shrink-0">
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
        <div v-if="hasFilters" class="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-2 pt-2 border-top">
          <div class="d-flex align-items-center flex-wrap gap-1">
            <span
              v-for="chip in activeChips"
              :key="chip.key"
              class="badge rounded-pill bg-primary bg-soft text-primary font-size-11 fw-medium px-2 py-1 d-inline-flex align-items-center gap-1"
            >
              {{ chip.label }}
              <a href="javascript:void(0);" class="text-primary" :title="`Remove ${chip.label}`" @click="chip.clear()">
                <Icon icon="ri:close-line" />
              </a>
            </span>
          </div>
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

      <!-- Sub-Header Count & Per-Page Selector (matches Receipts.List.vue) -->
      <div class="px-3 px-md-4 py-2 bg-light border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2 font-size-12 text-muted">
        <span>
          Showing <strong class="text-dark">{{ showingFrom }}–{{ showingTo }}</strong> of
          <strong class="text-dark">{{ total }}</strong> supplier{{ total === 1 ? '' : 's' }}
        </span>
        <div class="d-flex align-items-center gap-2">
          <span>Per page:</span>
          <select
            v-model.number="perPage"
            class="form-select form-select-sm font-size-12"
            style="width: auto;"
            @change="loadSuppliers(true)"
          >
            <option :value="20">20</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
          </select>
        </div>
      </div>

      <!-- Loading State: Real Table Skeleton (desktop) + Card Skeletons (mobile) -->
      <template v-if="loading">
        <div class="table-responsive d-none d-md-block">
          <table class="table verticle-middle mb-0 doc-table">
            <thead class="table-light text-nowrap">
              <tr>
                <th>Supplier / Company</th>
                <th v-if="col('contact')">Contact Person</th>
                <th v-if="col('address')">Location</th>
                <th v-if="col('terms')">Payment Terms</th>
                <th v-if="col('deliveries')" class="text-end">Deliveries</th>
                <th v-if="col('total_supplied')" class="text-end">Total Supplied</th>
                <th v-if="col('status')">Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="n in 6" :key="`sk-sup-${n}`">
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <SkeletonLoader width="32px" height="32px" rounded />
                    <div>
                      <SkeletonLoader type="text" width="130px" height="14px" class="mb-1" />
                      <SkeletonLoader type="text" width="85px" height="11px" />
                    </div>
                  </div>
                </td>
                <td v-if="col('contact')">
                  <SkeletonLoader type="text" width="110px" height="14px" class="mb-1" />
                  <SkeletonLoader type="text" width="90px" height="11px" />
                </td>
                <td v-if="col('address')"><SkeletonLoader type="text" width="120px" height="13px" /></td>
                <td v-if="col('terms')"><SkeletonLoader type="rectangle" width="76px" height="20px" custom-radius="4px" /></td>
                <td v-if="col('deliveries')" class="text-end"><SkeletonLoader type="text" width="38px" height="14px" class="ms-auto" /></td>
                <td v-if="col('total_supplied')" class="text-end"><SkeletonLoader type="text" width="82px" height="15px" class="ms-auto" /></td>
                <td v-if="col('status')"><SkeletonLoader type="rectangle" width="58px" height="20px" custom-radius="10px" /></td>
                <td class="text-end">
                  <div class="d-inline-flex gap-2">
                    <SkeletonLoader type="rectangle" width="60px" height="28px" custom-radius="4px" />
                    <SkeletonLoader type="rectangle" width="54px" height="28px" custom-radius="4px" />
                    <SkeletonLoader type="rectangle" width="32px" height="28px" custom-radius="4px" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="d-md-none p-3 d-flex flex-column gap-2">
          <div v-for="n in 4" :key="`sk-sup-m-${n}`" class="p-3 rounded-2 bg-white sup-mobile-card">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <div class="d-flex align-items-center gap-2 flex-grow-1">
                <SkeletonLoader width="32px" height="32px" rounded />
                <div>
                  <SkeletonLoader type="text" width="130px" height="14px" class="mb-1" />
                  <SkeletonLoader type="text" width="95px" height="11px" />
                </div>
              </div>
              <SkeletonLoader type="text" width="74px" height="16px" />
            </div>
            <div class="d-flex gap-2 pt-2 border-top">
              <SkeletonLoader type="rectangle" width="80px" height="20px" custom-radius="4px" />
              <SkeletonLoader type="rectangle" width="64px" height="20px" custom-radius="4px" />
            </div>
          </div>
        </div>
      </template>

      <!-- Error State -->
      <div v-else-if="loadError" class="p-5 text-center">
        <Icon icon="ri:error-warning-line" class="text-danger mb-2" style="font-size: 44px;" />
        <h6 class="fw-bold text-dark">Could not load suppliers</h6>
        <p class="text-muted font-size-13 mb-3">{{ loadError }}</p>
        <button type="button" class="btn btn-primary btn-sm" @click="loadSuppliers(false)">
          Try Again
        </button>
      </div>

      <!-- Empty State -->
      <div v-else-if="suppliers.length === 0" class="p-3 p-md-5">
        <!-- Filtered empty state -->
        <div v-if="hasFilters" class="text-center py-4">
          <Icon icon="ri:search-eye-line" class="text-muted opacity-25 mb-2" style="font-size: 56px;" />
          <h6 class="fw-bold text-dark mb-1">No suppliers found</h6>
          <p class="text-muted font-size-13 mb-3 mx-auto" style="max-width: 420px;">
            Try adjusting or clearing your filters to see all registered suppliers.
          </p>
          <button type="button" class="btn btn-white btn-sm" @click="clearAllFilters">
            Clear all filters
          </button>
        </div>

        <!-- True empty state: PaySol Playbook editorial guidance section -->
        <PaySolTipCard
          v-else
          :title="supplierTip.title"
          :title-muted="supplierTip.titleMuted"
          :description="supplierTip.description"
          :benefits="supplierTip.benefits"
          cta-label="Add Your First Supplier"
          cta-icon="ri:user-add-line"
          cta-note="Takes 15 seconds · just a name and phone or email"
          @action="openAddSupplier"
        />
      </div>

      <!-- Desktop Table & Mobile Cards View -->
      <template v-else>
        <!-- Desktop Table View (>= 768px) -->
        <div class="table-responsive d-none d-md-block">
          <table class="table verticle-middle table-hover mb-0 doc-table">
            <thead class="table-light text-nowrap">
              <tr>
                <th class="sortable" @click="toggleSort('name')">
                  Supplier / Company
                  <i v-if="sortBy === 'name'" :class="sortIcon" class="ms-1"></i>
                  <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                </th>
                <th v-if="col('contact')">Contact Person</th>
                <th v-if="col('address')">Location</th>
                <th v-if="col('terms')">Payment Terms</th>
                <th
                  v-if="col('deliveries')"
                  class="text-end sortable"
                  @click="toggleSort('deliveries_count')"
                >
                  Deliveries
                  <i v-if="sortBy === 'deliveries_count'" :class="sortIcon" class="ms-1"></i>
                  <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                </th>
                <th
                  v-if="col('total_supplied')"
                  class="text-end sortable"
                  @click="toggleSort('total_supplied_kes')"
                >
                  Total Supplied
                  <i v-if="sortBy === 'total_supplied_kes'" :class="sortIcon" class="ms-1"></i>
                  <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                </th>
                <th v-if="col('status')">Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="s in suppliers"
                :key="s.id"
                class="sup-row"
                @click="openSupplierDetails(s)"
              >
                <!-- Supplier Name & Tax PIN -->
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <div class="avatar-xs flex-shrink-0">
                      <span class="avatar-title rounded-circle fw-bold font-size-12 bg-primary-subtle text-primary">
                        {{ initialsOf(s.name) }}
                      </span>
                    </div>
                    <div class="min-w-0">
                      <div class="fw-bold text-dark font-size-13 text-truncate" style="max-width: 210px;">
                        {{ s.name }}
                      </div>
                      <div v-if="s.tax_pin" class="font-monospace text-muted font-size-11">
                        PIN: <span class="text-dark fw-medium">{{ s.tax_pin }}</span>
                      </div>
                      <div v-else class="text-muted font-size-11">No KRA PIN</div>
                    </div>
                  </div>
                </td>

                <!-- Contact Details (click to view all contacts & channels) -->
                <td
                  v-if="col('contact')"
                  style="max-width: 270px;"
                  class="sup-cell-trigger"
                  title="Click to view all contacts"
                  @click.stop="openContactsModal(s)"
                >
                  <div v-if="s.contact_person || s.phone || s.email || s.website || s.additional_contacts?.length" class="min-w-0">
                    <div class="d-flex align-items-center gap-1 min-w-0">
                      <span
                        v-if="s.contact_person"
                        class="fw-semibold text-dark font-size-13 text-truncate"
                        style="max-width: 170px;"
                        :title="s.contact_person"
                      >
                        {{ s.contact_person }}
                      </span>
                      <span
                        v-if="s.additional_contacts?.length"
                        class="badge rounded-pill bg-primary-subtle text-primary border border-primary-subtle font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 flex-shrink-0"
                        :title="additionalContactsTooltip(s)"
                      >
                        <Icon icon="ri:team-line" class="font-size-11" />
                        <span>+{{ s.additional_contacts.length }}</span>
                      </span>
                    </div>
                    <div class="d-flex align-items-center gap-2 font-size-11 text-muted mt-1 min-w-0">
                      <a
                        v-if="s.phone"
                        :href="`tel:${s.phone}`"
                        class="text-muted text-decoration-none hover-primary flex-shrink-0 text-nowrap"
                        :title="s.phone"
                        @click.stop
                      >
                        <Icon icon="ri:phone-line" class="align-middle me-1" />{{ s.phone }}
                      </a>
                      <a
                        v-if="s.email"
                        :href="`mailto:${s.email}`"
                        class="text-muted text-decoration-none hover-primary d-inline-flex align-items-center gap-1 min-w-0"
                        style="max-width: 145px;"
                        :title="s.email"
                        @click.stop
                      >
                        <Icon icon="ri:mail-line" class="flex-shrink-0" />
                        <span class="text-truncate">{{ s.email }}</span>
                      </a>
                      <a
                        v-if="whatsappHref(s)"
                        :href="whatsappHref(s)"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-success text-decoration-none flex-shrink-0"
                        title="Open WhatsApp"
                        @click.stop
                      >
                        <Icon icon="ri:whatsapp-line" class="align-middle font-size-13" />
                      </a>
                      <a
                        v-if="s.website"
                        :href="s.website"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-muted text-decoration-none hover-primary flex-shrink-0"
                        :title="s.website"
                        @click.stop
                      >
                        <Icon icon="ri:global-line" class="align-middle font-size-13" />
                      </a>
                    </div>
                  </div>
                  <span v-else class="text-muted font-size-12">—</span>
                </td>

                <!-- Location (click to fire up map modal) -->
                <td
                  v-if="col('address')"
                  class="font-size-12 text-dark"
                  :class="{ 'sup-cell-trigger': s.address || (s.latitude != null && s.longitude != null) }"
                  style="max-width: 210px;"
                  :title="s.address || (s.latitude != null ? 'Click to view on map' : '')"
                  @click.stop="s.address || (s.latitude != null && s.longitude != null) ? openMapModal(s) : openSupplierDetails(s)"
                >
                  <div v-if="s.address || (s.latitude != null && s.longitude != null)" class="d-flex align-items-center gap-1 min-w-0">
                    <Icon
                      v-if="s.latitude != null && s.longitude != null"
                      icon="ri:map-pin-2-fill"
                      class="text-danger flex-shrink-0 font-size-15 align-middle"
                    />
                    <Icon v-else icon="ri:map-pin-line" class="text-primary flex-shrink-0 align-middle font-size-14" />
                    <span class="text-truncate hover-primary">
                      {{ s.address || 'Pinned on map' }}
                    </span>
                  </div>
                  <span v-else class="text-muted">—</span>
                </td>

                <!-- Payment Terms -->
                <td v-if="col('terms')" class="text-nowrap">
                  <span
                    v-if="s.payment_terms"
                    class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                    :style="paymentTermsStyle(s.payment_terms)"
                  >
                    <Icon :icon="paymentTermsIcon(s.payment_terms)" class="font-size-13" />
                    <span>{{ s.payment_terms }}</span>
                  </span>
                  <span v-else class="text-muted font-size-12">—</span>
                </td>

                <!-- Deliveries -->
                <td v-if="col('deliveries')" class="text-end text-nowrap sup-num">
                  <span
                    class="badge rounded-pill font-size-11 fw-semibold px-2 py-1"
                    :class="Number(s.deliveries_count) > 0 ? 'bg-info-subtle text-info border border-info-subtle' : 'bg-light text-muted border'"
                  >
                    {{ (s.deliveries_count ?? 0).toLocaleString() }}
                  </span>
                </td>

                <!-- Total Supplied -->
                <td v-if="col('total_supplied')" class="text-end text-nowrap sup-num">
                  <div class="fw-bold text-dark font-size-13">KES {{ formatMoney(s.total_supplied_kes) }}</div>
                </td>

                <!-- Status -->
                <td v-if="col('status')" class="text-nowrap">
                  <span
                    class="badge rounded-pill font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 border"
                    :class="s.is_active ? 'bg-success-subtle text-success border-success-subtle' : 'bg-secondary-subtle text-muted border-secondary-subtle'"
                  >
                    <span class="sup-status-dot" :class="s.is_active ? 'bg-success' : 'bg-secondary'"></span>
                    <span>{{ s.is_active ? 'Active' : 'Inactive' }}</span>
                  </span>
                </td>

                <!-- Action Buttons (replicated from Receipts.List.vue) -->
                <td class="text-end text-nowrap" @click.stop>
                  <div class="d-inline-flex align-items-center gap-2">
                    <button
                      type="button"
                      class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                      title="View Supplier"
                      @click="openSupplierDetails(s)"
                    >
                      <Icon icon="ri:eye-line" class="font-size-14 text-primary" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                      title="Edit Supplier"
                      @click="openEditSupplier(s)"
                    >
                      <Icon icon="ri:edit-2-line" class="font-size-14" />
                      <span class="d-none d-xl-inline">Edit</span>
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-white d-inline-flex align-items-center"
                      title="Download Supplier Statement"
                      aria-label="Download Supplier Statement"
                      @click="openStatementModal(s)"
                    >
                      <Icon icon="ri:file-pdf-2-line" class="font-size-14 text-danger" />
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-white d-inline-flex align-items-center"
                      title="Remove Supplier"
                      aria-label="Remove Supplier"
                      @click="confirmDelete(s)"
                    >
                      <Icon icon="ri:delete-bin-line" class="font-size-14 text-muted" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile Cards View (< 768px, replicated from Receipts.List.vue) -->
        <div class="d-md-none p-3 d-flex flex-column gap-2">
          <div
            v-for="s in suppliers"
            :key="`m-${s.id}`"
            class="p-3 rounded-2 bg-white sup-mobile-card"
            @click="openSupplierDetails(s)"
          >
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div class="d-flex align-items-center gap-2 min-w-0">
                <div class="avatar-xs flex-shrink-0">
                  <span class="avatar-title rounded-circle fw-bold font-size-12 bg-primary-subtle text-primary">
                    {{ initialsOf(s.name) }}
                  </span>
                </div>
                <div class="min-w-0">
                  <div class="fw-bold text-dark font-size-13 text-truncate">{{ s.name }}</div>
                  <div class="font-size-11 text-muted mt-1 text-truncate">
                    <span v-if="s.contact_person">{{ s.contact_person }}</span>
                    <span v-if="s.contact_person && s.phone"> · </span>
                    <span v-if="s.phone">{{ s.phone }}</span>
                    <span v-if="!s.contact_person && !s.phone">{{ s.tax_pin ? `PIN: ${s.tax_pin}` : 'No contact info' }}</span>
                  </div>
                </div>
              </div>
              <div class="text-end flex-shrink-0 sup-num">
                <div class="fw-bold text-dark font-size-14">KES {{ formatMoney(s.total_supplied_kes) }}</div>
                <span
                  class="badge rounded-pill font-size-10 fw-semibold mt-1"
                  :class="s.is_active ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-muted'"
                >
                  {{ s.is_active ? 'Active' : 'Inactive' }}
                </span>
              </div>
            </div>

            <div class="d-flex align-items-center justify-content-between gap-2 mt-2 pt-2 border-top font-size-11 text-muted">
              <div class="d-flex align-items-center flex-wrap gap-1 min-w-0">
                <span
                  v-if="s.payment_terms"
                  class="badge d-inline-flex align-items-center gap-1 fw-semibold"
                  :style="paymentTermsStyle(s.payment_terms)"
                >
                  <Icon :icon="paymentTermsIcon(s.payment_terms)" class="font-size-12" />
                  <span>{{ s.payment_terms }}</span>
                </span>
                <button
                  v-if="s.additional_contacts?.length"
                  type="button"
                  class="badge bg-primary-subtle text-primary border border-primary-subtle fw-semibold"
                  @click.stop="openContactsModal(s)"
                >
                  +{{ s.additional_contacts.length }} contact{{ s.additional_contacts.length === 1 ? '' : 's' }}
                </button>
                <button
                  v-if="s.address || (s.latitude != null && s.longitude != null)"
                  type="button"
                  class="btn btn-link btn-sm p-0 font-size-11 text-muted text-decoration-none text-truncate"
                  style="max-width: 150px;"
                  @click.stop="openMapModal(s)"
                >
                  <Icon :icon="s.latitude != null ? 'ri:map-pin-2-fill' : 'ri:map-pin-line'" :class="s.latitude != null ? 'text-danger' : 'text-primary'" class="align-middle" />
                  {{ s.address || 'View map' }}
                </button>
              </div>
              <span class="flex-shrink-0 sup-num">{{ s.deliveries_count ?? 0 }} deliver{{ (s.deliveries_count ?? 0) === 1 ? 'y' : 'ies' }}</span>
            </div>

            <div class="d-flex align-items-center gap-2 mt-2 pt-2 border-top" @click.stop>
              <button
                type="button"
                class="btn btn-sm btn-white flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                @click="openSupplierDetails(s)"
              >
                <Icon icon="ri:eye-line" class="font-size-14 text-primary" />
                <span>View</span>
              </button>
              <button
                type="button"
                class="btn btn-sm btn-white flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                @click="openEditSupplier(s)"
              >
                <Icon icon="ri:edit-2-line" class="font-size-14" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                class="btn btn-sm btn-white d-inline-flex align-items-center justify-content-center"
                title="Download Statement"
                aria-label="Download Statement"
                @click="openStatementModal(s)"
              >
                <Icon icon="ri:file-pdf-2-line" class="font-size-14 text-danger" />
              </button>
              <button
                type="button"
                class="btn btn-sm btn-white d-inline-flex align-items-center justify-content-center"
                title="Remove Supplier"
                aria-label="Remove Supplier"
                @click="confirmDelete(s)"
              >
                <Icon icon="ri:delete-bin-line" class="font-size-14 text-muted" />
              </button>
            </div>
          </div>
        </div>

        <!-- Numbered Pagination Footer (replicated from Receipts.List.vue) -->
        <div
          v-if="lastPage > 1"
          class="px-3 px-md-4 py-3 border-top bg-white d-flex align-items-center justify-content-between flex-wrap gap-2"
        >
          <span class="font-size-12 text-muted">
            Page <strong class="text-dark">{{ currentPage }}</strong> of <strong class="text-dark">{{ lastPage }}</strong>
          </span>
          <div class="d-flex align-items-center gap-1">
            <button
              type="button"
              class="btn btn-sm btn-white"
              :disabled="currentPage <= 1 || loading"
              @click="changePage(currentPage - 1)"
            >
              Previous
            </button>
            <button
              v-for="pNum in visiblePages"
              :key="pNum"
              type="button"
              class="btn btn-sm"
              :class="pNum === currentPage ? 'btn-primary' : 'btn-white'"
              :disabled="loading"
              @click="changePage(pNum)"
            >
              {{ pNum }}
            </button>
            <button
              type="button"
              class="btn btn-sm btn-white"
              :disabled="currentPage >= lastPage || loading"
              @click="changePage(currentPage + 1)"
            >
              Next
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- Modals & Asides -->
    <SupplierFormModal
      ref="formModal"
      @saved="onSupplierSaved"
      @error="onSupplierError"
    />

    <SupplierDetailsAside
      ref="detailsAside"
      @edit="openEditSupplier"
      @receive="openReceiveForSupplier"
      @statement="openStatementModal"
      @prices="openPricesPage"
    />

    <!-- Download Suppliers / Vendor Statement Modal -->
    <SuppliersExportModal
      :open="showStatementModal"
      :single-supplier="statementSupplier"
      :initial-status="statusFilter"
      :search-query="searchQuery"
      @close="showStatementModal = false"
      @exported="onStatementExported"
    />

    <!-- Quick Contacts Modal (triggered by clicking Contact column) -->
    <SupplierContactsModal
      :open="showContactsModal"
      :supplier="activeContactsSupplier"
      @close="showContactsModal = false"
      @edit="editFromQuickModal"
    />

    <!-- Quick Location Map Modal (triggered by clicking Location column) -->
    <SupplierMapModal
      :open="showMapModal"
      :supplier="activeMapSupplier"
      @close="showMapModal = false"
      @edit="editFromQuickModal"
    />

    <!-- PaySol Tip Modal (viewable anytime from the page header) -->
    <div
      class="modal fade"
      id="supplierTipModal"
      ref="tipModalEl"
      tabindex="-1"
      aria-labelledby="supplierTipModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content border-0 bg-transparent shadow-none">
          <PaySolTipCard
            :title="supplierTip.title"
            :title-muted="supplierTip.titleMuted"
            :description="supplierTip.description"
            :benefits="supplierTip.benefits"
            cta-label="Add a Supplier"
            cta-icon="ri:user-add-line"
            cta-note="Takes 15 seconds · just a name and phone or email"
            :dismissible="true"
            :elevated="true"
            @action="addSupplierFromTip"
          />
        </div>
      </div>
    </div>

    <!-- Remove Supplier Confirmation Modal (replaces native window.confirm) -->
    <div
      class="modal fade"
      id="removeSupplierModal"
      ref="deleteModalEl"
      tabindex="-1"
      aria-labelledby="removeSupplierModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content" style="border: 1px solid #e6ebf1;">
          <div class="modal-header border-bottom" style="border-color: #edf0f5 !important;">
            <h5 class="modal-title fw-bold text-black fs-5 mb-0" id="removeSupplierModalLabel">Remove supplier?</h5>
            <button
              type="button"
              class="btn p-0 border-0"
              data-bs-dismiss="modal"
              aria-label="Close"
              :disabled="deleting"
              style="width: 32px; height: 32px; border-radius: 50%; background: rgba(0, 0, 0, .05); display: grid; place-items: center;"
            >
              <i class="bx bx-x text-dark" style="font-size: 20px; line-height: 1;"></i>
            </button>
          </div>
          <div class="modal-body">
            <p class="mb-2 text-dark">
              Remove <strong>{{ supplierToDelete?.name }}</strong> from your active suppliers list?
            </p>
            <p class="text-muted small mb-0">
              Past delivery records and stock movements will stay intact in your history.
            </p>
          </div>
          <div class="modal-footer border-top bg-light bg-opacity-50" style="border-color: #edf0f5 !important;">
            <button type="button" class="btn btn-white" data-bs-dismiss="modal" :disabled="deleting">Cancel</button>
            <button
              type="button"
              class="btn btn-danger d-inline-flex align-items-center gap-2"
              :disabled="deleting"
              @click="executeDelete"
            >
              <span v-if="deleting" class="spinner-border spinner-border-sm" role="status"></span>
              <Icon v-else icon="ri:delete-bin-line" class="fs-6" />
              <span>Remove Supplier</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Feedback Toast -->
    <ImageToast
      :status="toastStatus"
      :title="toastTitle"
      :message="toastMessage"
      :image="toastImage"
      :imageHeight="70"
      @hide="toastStatus = null"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { Icon } from "@iconify/vue";
import SuppliersAPI from "@/api/suppliers";
import SupplierFormModal from "./components/SupplierForm.modal.vue";
import SupplierDetailsAside from "./components/SupplierDetails.aside.vue";
import SuppliersExportModal from "./components/SuppliersExportModal.vue";
import SupplierContactsModal from "./components/SupplierContactsModal.vue";
import SupplierMapModal from "./components/SupplierMapModal.vue";
import PaySolTipCard from "@/components/Guidance/PaySolTipCard.vue";
import SkeletonLoader from "@/components/Loaders/SkeletonLoader.vue";
import ImageToast from "@/components/ImageToast.vue";
import successImage from "@/assets/images/icons/check.png";
import errorImage from "@/assets/images/icons/error.png";

const router = useRouter();

// State
const suppliers = ref([]);
const loading = ref(false);
const loadError = ref("");
const summary = ref({
  total_suppliers: 0,
  active_suppliers: 0,
  inactive_suppliers: 0,
  total_deliveries: 0,
});

// Filters & Pagination
const searchQuery = ref("");
const statusFilter = ref("active"); // active, all, inactive
const sortBy = ref("name");
const sortOrder = ref("asc");
const currentPage = ref(1);
const lastPage = ref(1);
const perPage = ref(20);
const total = ref(0);

const sortIcon = computed(() =>
  sortOrder.value === "asc" ? "mdi mdi-arrow-up text-primary" : "mdi mdi-arrow-down text-primary"
);

// Search debounce
let searchTimer = null;

// Modal / Aside refs
const formModal = ref(null);
const detailsAside = ref(null);

// Toast
const toastStatus = ref(null);
const toastTitle = ref("");
const toastMessage = ref("");
const toastImage = ref(successImage);

// Column Visibility (Supplier / Company and Actions are always shown, matches Receipts.List.vue)
const toggleableColumns = [
  { key: "contact", label: "Contact Person" },
  { key: "address", label: "Location" },
  { key: "terms", label: "Payment Terms" },
  { key: "deliveries", label: "Deliveries" },
  { key: "total_supplied", label: "Total Supplied" },
  { key: "status", label: "Status" },
];

const defaultVisibleColumns = () => ({
  contact: true,
  address: true,
  terms: true,
  deliveries: true,
  total_supplied: true,
  status: true,
});

const visibleColumns = ref(defaultVisibleColumns());

function col(key) {
  return visibleColumns.value[key] !== false;
}

function resetColumns() {
  visibleColumns.value = defaultVisibleColumns();
}

const statusLabel = computed(() => {
  if (statusFilter.value === "active") return "Active only";
  if (statusFilter.value === "inactive") return "Inactive";
  return "All suppliers";
});

const activeCount = computed(() => {
  return suppliers.value.filter((s) => s.is_active).length;
});

const activeFilterCount = computed(() => (statusFilter.value !== "active" ? 1 : 0));

const hasFilters = computed(() => {
  return Boolean(searchQuery.value.trim()) || activeFilterCount.value > 0;
});

const showingFrom = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * perPage.value + 1));
const showingTo = computed(() => Math.min(total.value, currentPage.value * perPage.value));

const visiblePages = computed(() => {
  const pages = [];
  const start = Math.max(1, currentPage.value - 2);
  const end = Math.min(lastPage.value, start + 4);
  for (let p = start; p <= end; p += 1) pages.push(p);
  return pages;
});

const activeChips = computed(() => {
  const chips = [];
  if (searchQuery.value.trim()) {
    chips.push({
      key: "search",
      label: `"${searchQuery.value.trim()}"`,
      clear: () => {
        searchQuery.value = "";
        loadSuppliers(true);
      },
    });
  }
  if (statusFilter.value !== "active") {
    chips.push({
      key: "status",
      label: statusFilter.value === "all" ? "All status" : "Inactive only",
      clear: () => {
        statusFilter.value = "active";
        loadSuppliers(true);
      },
    });
  }
  return chips;
});

function initialsOf(name) {
  if (!name) return "??";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

function additionalContactsTooltip(s) {
  return (s.additional_contacts || [])
    .map((c) => [c.name || c.role || c.phone || c.email, c.name && c.role ? c.role : null].filter(Boolean).join(" — "))
    .join("\n");
}

function whatsappHref(s) {
  const wa = (s.social_links || []).find((l) => l.platform === "whatsapp" && l.url);
  if (!wa) return null;
  const raw = String(wa.url).trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits.startsWith("0") ? "254" + digits.slice(1) : digits}`;
}

function paymentTermsMeta(terms) {
  const t = String(terms || "").toLowerCase();
  if (/cash|cod|mpesa|m-pesa|instant|delivery/.test(t)) {
    return {
      icon: "ri:money-dollar-circle-line",
      bg: "rgba(16, 185, 129, 0.1)",
      color: "#059669",
      border: "rgba(16, 185, 129, 0.25)",
    };
  }
  if (/net|credit|days|day|month|eom|invoice/.test(t)) {
    return {
      icon: "ri:calendar-schedule-line",
      bg: "rgba(33, 100, 243, 0.09)",
      color: "#1d4ed8",
      border: "rgba(33, 100, 243, 0.22)",
    };
  }
  if (/prepaid|advance|deposit|upfront/.test(t)) {
    return {
      icon: "ri:shield-flash-line",
      bg: "rgba(245, 158, 11, 0.12)",
      color: "#b45309",
      border: "rgba(245, 158, 11, 0.28)",
    };
  }
  return {
    icon: "ri:file-list-3-line",
    bg: "#f1f5f9",
    color: "#475569",
    border: "#e2e8f0",
  };
}

function paymentTermsStyle(terms) {
  const m = paymentTermsMeta(terms);
  return {
    backgroundColor: m.bg,
    color: m.color,
    border: `1px solid ${m.border}`,
  };
}

function paymentTermsIcon(terms) {
  return paymentTermsMeta(terms).icon;
}

const showStatementModal = ref(false);
const statementSupplier = ref(null);
const showContactsModal = ref(false);
const activeContactsSupplier = ref(null);
const showMapModal = ref(false);
const activeMapSupplier = ref(null);

function openPricesPage(supplier = null) {
  router.push({
    path: "/suppliers/prices",
    query: supplier?.id ? { supplier_id: supplier.id } : {},
  });
}

function openContactsModal(supplier) {
  activeContactsSupplier.value = supplier;
  showContactsModal.value = true;
}

function openMapModal(supplier) {
  activeMapSupplier.value = supplier;
  showMapModal.value = true;
}

function editFromQuickModal(supplier) {
  showContactsModal.value = false;
  showMapModal.value = false;
  openEditSupplier(supplier);
}

function openStatementModal(supplier = null) {
  statementSupplier.value = supplier || null;
  showStatementModal.value = true;
}

function onStatementExported({ format: fmt, count, label }) {
  showStatementModal.value = false;
  showToast(
    "Statement Ready",
    `Exported ${label} (${count} record${count === 1 ? "" : "s"}) as ${String(fmt || "").toUpperCase()}.`
  );
}

function formatMoney(amount) {
  if (amount == null) return "0.00";
  return Number(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function showToast(title, message) {
  toastStatus.value = "success";
  toastTitle.value = title;
  toastMessage.value = message;
  toastImage.value = successImage;
}

function showError(title, message) {
  toastStatus.value = "error";
  toastTitle.value = title;
  toastMessage.value = message;
  toastImage.value = errorImage;
}

async function loadSuppliers(resetPage = false) {
  if (resetPage) currentPage.value = 1;

  loading.value = true;
  loadError.value = "";
  try {
    const params = {
      page: currentPage.value,
      per_page: perPage.value,
      status: statusFilter.value,
      sort_by: sortBy.value,
      sort_order: sortOrder.value,
    };
    if (searchQuery.value.trim()) {
      params.search = searchQuery.value.trim();
    }

    const { data } = await SuppliersAPI.list(params);
    suppliers.value = data.data || [];
    total.value = data.meta?.total ?? suppliers.value.length;
    currentPage.value = data.meta?.current_page ?? 1;
    lastPage.value = data.meta?.last_page ?? 1;

    if (data.meta?.summary) {
      summary.value = data.meta.summary;
    }
  } catch (err) {
    console.error("Error loading suppliers:", err);
    loadError.value = err.response?.data?.message || "Failed to load suppliers. Please try again.";
  } finally {
    loading.value = false;
  }
}

function onSearchInput() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    loadSuppliers(true);
  }, 300);
}

function clearSearch() {
  searchQuery.value = "";
  loadSuppliers(true);
}

function setStatusFilter(filter) {
  statusFilter.value = filter;
  loadSuppliers(true);
}

function clearAllFilters() {
  searchQuery.value = "";
  statusFilter.value = "active";
  loadSuppliers(true);
}

function toggleSort(column) {
  if (sortBy.value === column) {
    sortOrder.value = sortOrder.value === "asc" ? "desc" : "asc";
  } else {
    sortBy.value = column;
    sortOrder.value = column === "name" ? "asc" : "desc";
  }
  loadSuppliers(true);
}

function changePage(p) {
  if (p < 1 || p > lastPage.value) return;
  currentPage.value = p;
  loadSuppliers();
}

// Modal / Aside actions
function openAddSupplier() {
  formModal.value?.open();
}

function openEditSupplier(supplier) {
  formModal.value?.open(supplier);
}

function openSupplierDetails(supplier) {
  detailsAside.value?.open(supplier.id);
}

function openReceiveForSupplier(supplier) {
  // Navigate to /stock with query params or open stock receive
  router.push({
    path: "/stock",
    query: {
      action: "receive",
      supplier_id: supplier.id,
      supplier_name: supplier.name,
    },
  });
}

function onSupplierSaved({ isEdit, supplier, message }) {
  showToast(isEdit ? "Updated" : "Registered", message);
  loadSuppliers();
}

function onSupplierError(msg) {
  showError("Error", msg);
}

const supplierTip = {
  title: "Know Your Suppliers",
  titleMuted: "Protect Your Margins",
  description:
    "Start with your main distributor or wholesaler. Every delivery, buying price, and invoice stays organised under their name.",
  benefits: [
    {
      icon: "ri:search-eye-fill",
      title: "Spot Price Hikes",
      text: "Catch quiet buying-cost increases between invoices before they eat into your margins.",
    },
    {
      icon: "ri:shield-check-fill",
      title: "Prevent Disputes",
      text: "Every received quantity, bonus crate, and invoice number stays on record under the vendor.",
    },
    {
      icon: "ri:bar-chart-box-fill",
      title: "Reorder Faster",
      text: "Keep sales reps, accounts contacts, WhatsApp, and warehouse pins ready when stock runs low.",
    },
  ],
};

const tipModalEl = ref(null);
const deleteModalEl = ref(null);
const supplierToDelete = ref(null);
const deleting = ref(false);

function openSupplierTip() {
  if (window.bootstrap?.Modal && tipModalEl.value) {
    window.bootstrap.Modal.getOrCreateInstance(tipModalEl.value).show();
  }
}

function addSupplierFromTip() {
  if (window.bootstrap?.Modal && tipModalEl.value) {
    window.bootstrap.Modal.getInstance(tipModalEl.value)?.hide();
  }
  openAddSupplier();
}

function confirmDelete(supplier) {
  supplierToDelete.value = supplier;
  if (window.bootstrap?.Modal && deleteModalEl.value) {
    window.bootstrap.Modal.getOrCreateInstance(deleteModalEl.value).show();
  }
}

async function executeDelete() {
  const supplier = supplierToDelete.value;
  if (!supplier?.id) return;

  deleting.value = true;
  try {
    await SuppliersAPI.remove(supplier.id);
    if (window.bootstrap?.Modal && deleteModalEl.value) {
      window.bootstrap.Modal.getInstance(deleteModalEl.value)?.hide();
    }
    showToast("Supplier Removed", `Supplier "${supplier.name}" was removed. Past delivery records are preserved.`);
    supplierToDelete.value = null;
    loadSuppliers();
  } catch (err) {
    console.error("Error removing supplier:", err);
    showError("Could not remove", err.response?.data?.message || "Failed to remove supplier.");
  } finally {
    deleting.value = false;
  }
}

onMounted(() => {
  loadSuppliers();
});
</script>

<style scoped>
.sup-kpi-clickable {
  cursor: pointer;
  transition: border-color 0.15s ease, transform 0.12s ease;
}

.sup-kpi-clickable:hover {
  border-color: rgba(59, 130, 246, 0.35);
}

.sup-row {
  cursor: pointer;
}

.sup-mobile-card {
  border: 1px solid #edf0f5;
  cursor: pointer;
}

.sup-num {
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

.sup-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.sup-cell-trigger {
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.sup-cell-trigger:hover {
  background-color: rgba(33, 100, 243, 0.04);
}

.hover-primary:hover {
  color: var(--bs-primary) !important;
}
</style>
