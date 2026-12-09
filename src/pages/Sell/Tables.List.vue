<template>
  <div class="tables-page">
    <!-- Page Title (matching Tabs.List.vue, Riders.List.vue & Staff.List.vue) -->
    <div class="row">
      <div class="col-12">
        <div class="page-title-box d-flex align-items-center justify-content-between gap-2 flex-wrap">
          <div class="min-w-0">
            <h4 class="mb-sm-0 font-size-18 pb-1 text-truncate">Floor &amp; Table Management</h4>
            <div class="page-title-right">
              <ol class="breadcrumb m-0 flex-nowrap">
                <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                <li class="breadcrumb-item"><router-link to="/sell">Selling</router-link></li>
                <li class="breadcrumb-item active text-truncate">Floor &amp; Tables</li>
              </ol>
            </div>
          </div>

          <div class="d-flex flex-wrap align-items-center gap-2 flex-shrink-0 staff-dash-toolbar">
            <!-- Branch Switcher when multiple branches exist -->
            <div v-if="branches.length > 1" class="dropdown position-relative">
              <button
                type="button"
                class="btn btn-white d-inline-flex align-items-center gap-2 fw-semibold"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <Icon icon="ri:store-2-line" class="fs-5 text-muted" />
                <span class="text-truncate" style="max-width: 150px;">{{ activeBranchName }}</span>
                <i class="mdi mdi-chevron-down fs-5"></i>
              </button>
              <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 210px; max-height: 300px; overflow-y: auto;">
                <h6 class="dropdown-header">Switch Branch</h6>
                <a
                  v-for="b in branches"
                  :key="`br-${b.id}`"
                  href="javascript:void(0);"
                  class="dropdown-item rounded py-2 d-flex align-items-center justify-content-between gap-2"
                  :class="{ active: Number(branchId) === Number(b.id) }"
                  @click="switchBranch(b.id)"
                >
                  <span class="text-truncate">{{ b.name }}</span>
                  <span v-if="b.is_main" class="badge bg-light text-muted font-size-10">Main</span>
                </a>
              </div>
            </div>

            <button
              v-if="canManageTables"
              type="button"
              class="btn btn-white d-inline-flex align-items-center gap-2"
              title="Add or arrange floor sections"
              @click="openCreateSectionModal"
            >
              <Icon icon="ri:layout-top-2-line" class="fs-5" />
              <span class="d-none d-md-inline">Add Section</span>
            </button>

            <router-link
              to="/sell/tabs"
              class="btn btn-white d-inline-flex align-items-center gap-2"
            >
              <Icon icon="ri:bill-line" class="fs-5" />
              <span class="d-none d-sm-inline">Open Tabs</span>
            </router-link>

            <router-link
              to="/sell"
              class="btn btn-white d-inline-flex align-items-center gap-2"
            >
              <Icon icon="ri:shopping-bag-3-line" class="fs-5" />
              <span class="d-none d-lg-inline">Counter POS</span>
            </router-link>

            <button
              v-if="canManageTables"
              type="button"
              class="btn btn-primary d-inline-flex align-items-center gap-2 fw-semibold"
              @click="openCreateTableModal()"
            >
              <Icon icon="ri:add-line" class="fs-5" />
              <span>Add Table</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="d-flex flex-column gap-3">
      <!-- Top KPI Strip (.mini-stats-wid .flat-card .tone-chip) -->
      <div class="row g-3">
        <div v-for="card in statCards" :key="card.key" class="col-6 col-xl-3">
          <div
            class="card mini-stats-wid flat-card mb-0 h-100 ps-stat-card"
            :class="{
              'is-clickable': Boolean(card.filterValue),
              'is-filter-active': card.filterValue && statusFilter === card.filterValue,
            }"
            @click="card.filterValue && toggleKpiStatus(card.filterValue)"
          >
            <div class="card-body">
              <div class="d-flex align-items-center">
                <div class="flex-grow-1 min-w-0">
                  <p class="text-muted fw-medium mb-1 text-truncate font-size-13">{{ card.label }}</p>
                  <template v-if="isLoading && !tables.length">
                    <SkeletonLoader type="text" width="55%" height="22px" class="my-1" />
                    <SkeletonLoader type="text" width="75%" height="11px" />
                  </template>
                  <template v-else>
                    <h4 class="mb-0 text-truncate font-size-20 fw-bold ledger-day-num text-dark">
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

      <!-- Sliding Section Navigation Tabs (v-tab-ink) -->
      <nav v-tab-ink class="page-tabs" role="tablist" aria-label="Floor sections">
        <button
          type="button"
          class="page-tab"
          :class="{ active: selectedSectionId === '' }"
          role="tab"
          :aria-selected="selectedSectionId === ''"
          @click="selectedSectionId = ''"
        >
          <Icon :icon="selectedSectionId === '' ? 'ri:layout-grid-fill' : 'ri:layout-grid-line'" class="fs-5" />
          <span>All Sections</span>
          <span class="count" :class="{ 'is-zero': activeBaseTables.length === 0 }">{{ activeBaseTables.length }}</span>
        </button>

        <div
          v-for="(sec, idx) in sections"
          :key="sec.id"
          class="d-inline-flex align-items-center"
        >
          <button
            type="button"
            class="page-tab"
            :class="{ active: String(selectedSectionId) === String(sec.id) }"
            role="tab"
            :aria-selected="String(selectedSectionId) === String(sec.id)"
            @click="selectedSectionId = String(sec.id)"
          >
            <span
              class="rounded-circle flex-shrink-0"
              style="width: 8px; height: 8px;"
              :style="{ backgroundColor: getSectionColor(sec, idx) }"
            ></span>
            <span>{{ sec.name }}</span>
            <span class="count" :class="{ 'is-zero': countTablesInSection(sec.id) === 0 }">
              {{ countTablesInSection(sec.id) }}
            </span>
          </button>
          <button
            v-if="canManageTables && String(selectedSectionId) === String(sec.id)"
            type="button"
            class="btn btn-xs btn-link text-muted p-1 ms-n1 shadow-none"
            :title="`Edit ${sec.name} section`"
            @click.stop="openEditSectionModal(sec)"
          >
            <Icon icon="ri:pencil-line" class="font-size-13" />
          </button>
        </div>

        <button
          v-if="unassignedCount > 0"
          type="button"
          class="page-tab"
          :class="{ active: selectedSectionId === '__unassigned__' }"
          role="tab"
          :aria-selected="selectedSectionId === '__unassigned__'"
          @click="selectedSectionId = '__unassigned__'"
        >
          <span>General Floor</span>
          <span class="count">{{ unassignedCount }}</span>
        </button>

        <button
          v-if="canManageTables"
          type="button"
          class="page-tab text-primary"
          @click="openCreateSectionModal"
        >
          <Icon icon="ri:add-line" class="fs-5" />
          <span>New Section</span>
        </button>
      </nav>

      <!-- Main Card: Unified Toolbar, Filter Chips, Floor Plan / Cards / Table Views -->
      <div class="card flat-card mb-0">
        <!-- Unified 42px Toolbar -->
        <div class="card-body border-bottom">
          <div class="d-flex gap-2 gap-md-3 align-items-center flex-wrap flex-xxl-nowrap staff-dash-toolbar">
            <!-- View Mode Segmented Switcher: Floor plan | Cards | Table -->
            <div class="ps-segmented" role="group" aria-label="Floor view mode">
              <button
                type="button"
                class="ps-segmented-btn"
                :class="{ 'is-active': viewMode === 'floor' }"
                title="Visual 2D floor plan"
                @click="setViewMode('floor')"
              >
                <Icon icon="mdi:floor-plan" class="fs-5" />
                <span class="d-none d-sm-inline">Floor plan</span>
              </button>
              <button
                type="button"
                class="ps-segmented-btn"
                :class="{ 'is-active': viewMode === 'cards' }"
                title="Cards view"
                @click="setViewMode('cards')"
              >
                <Icon icon="ri:layout-grid-line" class="fs-5" />
                <span class="d-none d-sm-inline">Cards</span>
              </button>
              <button
                type="button"
                class="ps-segmented-btn"
                :class="{ 'is-active': viewMode === 'table' }"
                title="Table list view"
                @click="setViewMode('table')"
              >
                <Icon icon="ri:list-check-2" class="fs-5" />
                <span class="d-none d-sm-inline">Table</span>
              </button>
            </div>

            <!-- Circular Refresh Button -->
            <button
              type="button"
              title="Refresh tables"
              class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0"
              :disabled="isLoading"
              @click="fetchData()"
            >
              <span class="avatar-title bg-transparent text-reset">
                <Icon icon="boxicons:refresh-ccw" class="fs-4" :class="{ 'spin-anim': isLoading }" />
              </span>
            </button>

            <!-- Search Box -->
            <div class="flex-grow-1" style="min-width: 170px;">
              <div class="search-box mb-0 me-0">
                <div class="position-relative">
                  <form class="input-group bg-light rounded pb-0 flex-nowrap" @submit.prevent>
                    <div class="flex-grow-1">
                      <input
                        v-model="searchQuery"
                        style="border-radius: 0px; padding-right: 35px;"
                        type="text"
                        class="form-control bg-light rounded flex-grow-1"
                        placeholder="Search table #, label, section, waiter, or guest..."
                        spellcheck="false"
                        aria-label="Search tables"
                      />
                      <i class="bx bx-search-alt search-icon fs-4"></i>
                      <i
                        v-if="searchQuery !== ''"
                        title="Clear search"
                        style="right: 15px; left: unset;"
                        class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                        @click="searchQuery = ''"
                      ></i>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            <!-- Mobile & Tablet Combined Filter Trigger -->
            <div class="position-relative d-flex d-xl-none">
              <button
                type="button"
                title="Filter tables"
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
              <div class="dropdown-menu dropdown-menu-end p-3" style="min-width: 265px; max-height: 75vh; overflow-y: auto;">
                <div class="mb-2">
                  <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Status</label>
                  <select v-model="statusFilter" class="form-select form-select-sm font-size-12">
                    <option value="">All statuses</option>
                    <option value="busy">Busy (Occupied + Bill due)</option>
                    <option v-for="st in TABLE_STATUSES" :key="`m-st-${st.key}`" :value="st.key">
                      {{ st.label }}
                    </option>
                  </select>
                </div>
                <div class="mb-2">
                  <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Party Size</label>
                  <select v-model="capacityFilter" class="form-select form-select-sm font-size-12">
                    <option value="">Any party size</option>
                    <option value="1-2">1–2 seats</option>
                    <option value="3-4">3–4 seats</option>
                    <option value="5-6">5–6 seats</option>
                    <option value="7+">7+ group</option>
                  </select>
                </div>
                <div class="mb-2">
                  <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Assigned Waiter</label>
                  <select v-model="waiterFilter" class="form-select form-select-sm font-size-12">
                    <option value="">All waiters</option>
                    <option value="__unassigned__">Unassigned only</option>
                    <option v-for="w in waiterFilterOptions" :key="`m-w-${w.id}`" :value="String(w.id)">
                      {{ w.name }}
                    </option>
                  </select>
                </div>
                <div class="mb-2">
                  <label class="form-label font-size-11 fw-bold text-uppercase text-muted mb-1">Sort By</label>
                  <select v-model="sortBy" class="form-select form-select-sm font-size-12">
                    <option value="number_asc">Table # (A–Z)</option>
                    <option value="bill_desc">Running bill (High–Low)</option>
                    <option value="capacity_desc">Seats (Most first)</option>
                    <option value="status_busy">Status (Busy first)</option>
                  </select>
                </div>
                <button
                  v-if="activeFilterCount > 0"
                  type="button"
                  class="btn btn-sm btn-white w-100 mt-1"
                  @click="clearAllFilters"
                >
                  Clear All Filters
                </button>
              </div>
            </div>

            <!-- Desktop Filter: Status -->
            <div class="dropdown position-relative d-none d-xl-flex">
              <button
                type="button"
                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                :class="statusFilter ? 'btn-soft-primary' : 'btn-light'"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <Icon icon="ri:focus-2-line" class="fs-5" />
                <span>{{ activeStatusLabel }}</span>
                <i class="mdi mdi-chevron-down fs-5"></i>
              </button>
              <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 225px;">
                <h6 class="dropdown-header">Filter by Status</h6>
                <a
                  href="javascript:void(0);"
                  class="dropdown-item rounded py-2 d-flex align-items-center justify-content-between"
                  :class="{ active: !statusFilter }"
                  @click="statusFilter = ''"
                >
                  <span>All statuses</span>
                  <span class="text-muted small">{{ activeBaseTables.length }}</span>
                </a>
                <a
                  href="javascript:void(0);"
                  class="dropdown-item rounded py-2 d-flex align-items-center justify-content-between"
                  :class="{ active: statusFilter === 'busy' }"
                  @click="statusFilter = 'busy'"
                >
                  <span>Busy (Occupied &amp; Bills)</span>
                  <span class="text-muted small">{{ busyTablesCount }}</span>
                </a>
                <div class="dropdown-divider"></div>
                <a
                  v-for="st in TABLE_STATUSES"
                  :key="`d-st-${st.key}`"
                  href="javascript:void(0);"
                  class="dropdown-item rounded py-2 d-flex align-items-center gap-2"
                  :class="{ active: statusFilter === st.key }"
                  @click="statusFilter = st.key"
                >
                  <span class="rounded-circle flex-shrink-0" style="width: 8px; height: 8px;" :style="{ backgroundColor: st.dotColor }"></span>
                  <span>{{ st.label }}</span>
                  <span class="ms-auto text-muted small">{{ countStatus(st.key) }}</span>
                </a>
              </div>
            </div>

            <!-- Desktop Filter: Party Size -->
            <div class="dropdown position-relative d-none d-xl-flex">
              <button
                type="button"
                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                :class="capacityFilter ? 'btn-soft-primary' : 'btn-light'"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <Icon icon="ri:group-line" class="fs-5" />
                <span>{{ activeCapacityLabel }}</span>
                <i class="mdi mdi-chevron-down fs-5"></i>
              </button>
              <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 190px;">
                <h6 class="dropdown-header">Seating Capacity</h6>
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: !capacityFilter }" @click="capacityFilter = ''">Any party size</a>
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: capacityFilter === '1-2' }" @click="capacityFilter = '1-2'">1–2 seats</a>
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: capacityFilter === '3-4' }" @click="capacityFilter = '3-4'">3–4 seats</a>
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: capacityFilter === '5-6' }" @click="capacityFilter = '5-6'">5–6 seats</a>
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: capacityFilter === '7+' }" @click="capacityFilter = '7+'">7+ group tables</a>
              </div>
            </div>

            <!-- Desktop Filter: Waiter -->
            <div class="dropdown position-relative d-none d-xl-flex">
              <button
                type="button"
                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                :class="waiterFilter ? 'btn-soft-primary' : 'btn-light'"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <Icon icon="ri:user-follow-line" class="fs-5" />
                <span class="text-truncate" style="max-width: 110px;">{{ activeWaiterLabel }}</span>
                <i class="mdi mdi-chevron-down fs-5"></i>
              </button>
              <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 215px; max-height: 280px; overflow-y: auto;">
                <h6 class="dropdown-header">Assigned Waiter</h6>
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: !waiterFilter }" @click="waiterFilter = ''">All waiters</a>
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: waiterFilter === '__unassigned__' }" @click="waiterFilter = '__unassigned__'">Unassigned only</a>
                <div v-if="waiterFilterOptions.length" class="dropdown-divider"></div>
                <a
                  v-for="w in waiterFilterOptions"
                  :key="`d-w-${w.id}`"
                  href="javascript:void(0);"
                  class="dropdown-item rounded py-2 d-flex align-items-center justify-content-between gap-2"
                  :class="{ active: String(waiterFilter) === String(w.id) }"
                  @click="waiterFilter = String(w.id)"
                >
                  <span class="text-truncate">{{ w.name }}</span>
                  <span class="text-muted small">{{ w.count }}</span>
                </a>
              </div>
            </div>

            <!-- Desktop Sort Dropdown (when in Cards/Table view or overall) -->
            <div v-if="viewMode !== 'floor'" class="dropdown position-relative d-none d-xl-flex">
              <button
                type="button"
                class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <Icon icon="ri:arrow-up-down-line" class="fs-5" />
                <span>{{ activeSortLabel }}</span>
                <i class="mdi mdi-chevron-down fs-5"></i>
              </button>
              <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 205px;">
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: sortBy === 'number_asc' }" @click="sortBy = 'number_asc'">Table # (A–Z)</a>
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: sortBy === 'bill_desc' }" @click="sortBy = 'bill_desc'">Running bill (High–Low)</a>
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: sortBy === 'capacity_desc' }" @click="sortBy = 'capacity_desc'">Seats (Most first)</a>
                <a href="javascript:void(0);" class="dropdown-item rounded py-2" :class="{ active: sortBy === 'status_busy' }" @click="sortBy = 'status_busy'">Status (Busy first)</a>
              </div>
            </div>

            <!-- Floor Plan Edit Toggle (Owners & Managers in Floor Plan view) -->
            <button
              v-if="canManageTables && viewMode === 'floor'"
              type="button"
              class="btn d-inline-flex align-items-center gap-2 fw-semibold flex-shrink-0"
              :class="floorEditMode ? 'btn-soft-primary border border-primary-subtle text-primary' : 'btn-white'"
              @click="floorEditMode = !floorEditMode"
            >
              <Icon icon="ri:drag-move-2-line" class="fs-5" />
              <span class="d-none d-md-inline">{{ floorEditMode ? 'Editing layout' : 'Edit layout' }}</span>
            </button>
          </div>
        </div>

        <!-- Totals + Active Filter Chips + Include Inactive Strip -->
        <div class="card-body py-2 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-13">
          <div class="d-flex flex-wrap align-items-center gap-2">
            <div v-if="isLoading && !tables.length">
              <SkeletonLoader type="text" :lines="1" height="10px" width="160px" />
            </div>
            <span v-else class="text-muted">
              Showing <span class="fw-bold text-dark">{{ sortedFilteredTables.length }}</span> of
              <span class="fw-bold text-dark">{{ activeBaseTables.length }}</span>
              {{ activeBaseTables.length === 1 ? 'table' : 'tables' }}
            </span>

            <template v-if="activeFilterChips.length">
              <span class="text-muted">· Filters:</span>
              <span
                v-for="chip in activeFilterChips"
                :key="chip.key"
                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
              >
                <span>{{ chip.label }}</span>
                <a
                  href="javascript:void(0);"
                  class="d-inline-flex align-items-center"
                  :style="{ color: PRODUCT_TAG_TONES.blue.color }"
                  :title="`Remove ${chip.label}`"
                  @click="chip.clear()"
                >
                  <i class="mdi mdi-close"></i>
                </a>
              </span>
              <a
                v-if="activeFilterChips.length > 1"
                href="javascript:void(0);"
                class="font-size-12"
                @click="clearAllFilters"
              >
                Clear all
              </a>
            </template>
          </div>

          <div class="form-check mb-0 d-flex align-items-center gap-2">
            <input
              id="includeInactiveTables"
              v-model="includeInactive"
              class="form-check-input mt-0 cursor-pointer"
              type="checkbox"
            />
            <label class="form-check-label font-size-13 text-dark fw-medium mb-0 cursor-pointer" for="includeInactiveTables">
              Show inactive tables
            </label>
          </div>
        </div>

        <!-- Main Body -->
        <div class="card-body p-0" style="min-height: 52vh;">
          <!-- Error State -->
          <div v-if="loadError" class="text-center p-5">
            <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
            <h5 class="fw-bold text-dark">Could not load floor tables</h5>
            <p class="text-muted mb-3">{{ loadError }}</p>
            <button type="button" class="btn btn-white" @click="fetchData()">Try again</button>
          </div>

          <!-- First-Load Skeletons -->
          <div v-else-if="isLoading && !tables.length" class="p-3">
            <div v-if="viewMode === 'table'" class="table-responsive">
              <table class="table mb-0 simple-log-table">
                <tbody>
                  <tr v-for="n in 6" :key="`tsk-${n}`">
                    <td v-for="c in 6" :key="c"><SkeletonLoader type="text" :lines="1" height="12px" width="90px" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="row g-3">
              <div v-for="n in 8" :key="`csk-${n}`" class="col-12 col-sm-6 col-lg-4 col-xl-3">
                <div class="card flat-card mb-0 p-3">
                  <SkeletonLoader type="text" :lines="1" height="16px" width="45%" class="mb-2" />
                  <SkeletonLoader type="text" :lines="2" height="12px" width="80%" class="mb-3" />
                  <SkeletonLoader type="text" :lines="1" height="32px" width="100%" />
                </div>
              </div>
            </div>
          </div>

          <!-- Empty State (no tables or no matches in Cards/Table view) -->
          <div
            v-else-if="!isLoading && sortedFilteredTables.length === 0 && (viewMode !== 'floor' || activeFilterCount > 0 || tables.length === 0)"
            class="text-center p-5"
          >
            <Icon icon="ri:restaurant-2-line" class="text-dark opacity-25 mb-2" style="font-size: 92px;" />
            <h4 class="fw-bold text-dark mb-2">
              {{ activeFilterCount > 0 || searchQuery ? 'No matching tables found' : 'Set up your dining floor' }}
            </h4>
            <p class="text-muted mb-3 mx-auto" style="max-width: 460px;">
              {{
                activeFilterCount > 0 || searchQuery
                  ? 'Clear search or filters to view all tables in this branch.'
                  : 'Create sections like Main Dining or Terrace and arrange your tables on the visual floor plan.'
              }}
            </p>
            <div class="d-flex justify-content-center flex-wrap gap-2">
              <button v-if="activeFilterCount > 0 || searchQuery" type="button" class="btn btn-white" @click="clearAllFilters">
                Clear filters
              </button>
              <button
                v-if="canManageTables"
                type="button"
                class="btn btn-primary d-inline-flex align-items-center gap-1"
                @click="openCreateTableModal()"
              >
                <Icon icon="ri:add-line" />
                <span>{{ tables.length === 0 ? 'Add first table' : 'Add Table' }}</span>
              </button>
            </div>
          </div>

          <!-- ==================== VIEW 1: INTERACTIVE 2D FLOOR PLAN ==================== -->
          <FloorPlanCanvas
            v-else-if="viewMode === 'floor'"
            :tables="floorCanvasTables"
            :sections="sections"
            :selected-section-id="selectedSectionId"
            :selected-table-id="selectedTable?.id || null"
            :status-filter="statusFilter"
            :highlight-ids="floorHighlightIds"
            :editable="canManageTables"
            v-model:edit-mode="floorEditMode"
            :saving-layout="savingLayout"
            @select-table="onFloorSelectTable"
            @quick-action="onFloorQuickAction"
            @add-table-at="onFloorAddTableAt"
            @save-layout="saveFloorPlanLayout"
            @toggle-status-filter="(val) => (statusFilter = val)"
          />

          <!-- ==================== VIEW 2: CARDS GRID ==================== -->
          <div v-else-if="viewMode === 'cards'" class="p-3">
            <div class="row g-3">
              <div
                v-for="table in sortedFilteredTables"
                :key="table.id"
                class="col-12 col-sm-6 col-lg-4 col-xl-3"
              >
                <div
                  class="card flat-card mb-0 h-100 ps-table-grid-card"
                  :class="{
                    'is-selected-card': selectedTable?.id === table.id,
                    'opacity-75': table.is_active === false,
                  }"
                  @click="openTableDrawer(table)"
                >
                  <div class="card-body p-3 d-flex flex-column justify-content-between gap-3">
                    <!-- Card Top: Table # + Shape + Status + RowActions -->
                    <div class="d-flex align-items-start justify-content-between gap-2">
                      <div class="d-flex align-items-center gap-2 min-w-0">
                        <span
                          class="avatar-xs flex-shrink-0 rounded-2 d-inline-flex align-items-center justify-content-center"
                          :style="{
                            backgroundColor: getStatusMeta(table.status).fill,
                            color: getStatusMeta(table.status).color,
                            border: `1px solid ${getStatusMeta(table.status).border}`,
                          }"
                        >
                          <Icon :icon="getShapeMeta(table.shape).cardIcon" class="fs-5" />
                        </span>
                        <div class="min-w-0">
                          <div class="fw-bold text-dark font-size-15 text-truncate">
                            Table {{ table.table_number }}
                          </div>
                          <div class="text-muted font-size-11 text-truncate">
                            {{ table.label || table.section?.name || 'General Floor' }}
                          </div>
                        </div>
                      </div>

                      <div class="d-flex align-items-center gap-1 flex-shrink-0" @click.stop>
                        <span
                          class="badge font-size-10 fw-semibold px-2 py-1 rounded-1"
                          :class="getStatusMeta(table.status).badgeClass"
                        >
                          {{ getStatusMeta(table.status).label }}
                        </span>
                        <RowActionsMenu
                          :sections="menuSectionsFor(table)"
                          @select="onRowAction(table, $event)"
                        />
                      </div>
                    </div>

                    <!-- Card Middle: Seats / Section / Waiter / Running Bill -->
                    <div class="rounded-2 p-3 bg-light bg-opacity-75 border border-light-subtle d-flex flex-column gap-2 font-size-12">
                      <div class="d-flex align-items-center justify-content-between text-muted">
                        <span class="d-inline-flex align-items-center gap-1">
                          <Icon icon="ri:group-line" />
                          <span>{{ table.capacity }} seats</span>
                        </span>
                        <span class="text-truncate" style="max-width: 130px;">
                          {{ table.section?.name || 'General Floor' }}
                        </span>
                      </div>

                      <div v-if="getTableRunningTotal(table) > 0 || getTablePrimaryGuest(table)" class="d-flex align-items-center justify-content-between pt-1 border-top">
                        <span class="fw-medium text-dark text-truncate" style="max-width: 125px;">
                          {{ getTablePrimaryGuest(table) || 'Active order' }}
                        </span>
                        <span class="fw-bold" :style="{ color: getStatusMeta(table.status).color }">
                          {{ formatKES(getTableRunningTotal(table)) }}
                        </span>
                      </div>
                      <div v-else class="d-flex align-items-center justify-content-between pt-1 border-top text-muted">
                        <span>Server</span>
                        <span class="text-dark fw-medium text-truncate" style="max-width: 135px;">
                          {{ (table.assigned_waiter || table.assignedWaiter)?.name || 'Any server' }}
                        </span>
                      </div>
                    </div>

                    <!-- Card Footer CTA -->
                    <div class="d-flex align-items-center gap-2 pt-1" @click.stop>
                      <button
                        type="button"
                        class="btn btn-sm flex-grow-1 fw-semibold d-inline-flex align-items-center justify-content-center gap-2"
                        :class="table.status === 'available' ? 'btn-primary' : 'btn-white'"
                        @click="startOrderForTable(table)"
                      >
                        <Icon icon="ri:restaurant-line" class="font-size-15" />
                        <span>{{ table.status === 'available' ? 'Start Order' : 'Add Items' }}</span>
                      </button>
                      <button
                        v-if="table.tabs?.length > 0"
                        type="button"
                        class="btn btn-sm btn-soft-primary border border-primary-subtle fw-semibold"
                        @click="viewTableTabs(table)"
                      >
                        Bills ({{ table.tabs.length }})
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ==================== VIEW 3: DATA TABLE & MOBILE CARDS ==================== -->
          <template v-else>
            <!-- Desktop table -->
            <div class="table-responsive d-none d-md-block">
              <table class="table verticle-middle table-hover mb-0 simple-log-table">
                <thead class="text-nowrap">
                  <tr>
                    <th class="sortable" @click="toggleTableSort('number')">
                      Table <i v-if="isSortKey('number')" class="mdi ms-1" :class="sortIcon"></i>
                    </th>
                    <th>Section &amp; Shape</th>
                    <th class="sortable" @click="toggleTableSort('capacity')">
                      Capacity <i v-if="isSortKey('capacity')" class="mdi ms-1" :class="sortIcon"></i>
                    </th>
                    <th class="sortable" @click="toggleTableSort('status')">
                      Status <i v-if="isSortKey('status')" class="mdi ms-1" :class="sortIcon"></i>
                    </th>
                    <th>Assigned Waiter</th>
                    <th class="sortable text-end" @click="toggleTableSort('bill')">
                      Running Bill <i v-if="isSortKey('bill')" class="mdi ms-1" :class="sortIcon"></i>
                    </th>
                    <th class="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="table in sortedFilteredTables"
                    :key="table.id"
                    class="staff-row"
                    :class="{ 'opacity-75': table.is_active === false }"
                    @click="openTableDrawer(table)"
                  >
                    <td>
                      <div class="d-flex align-items-center gap-2">
                        <span
                          class="avatar-xs flex-shrink-0 rounded-2 d-inline-flex align-items-center justify-content-center"
                          :style="{
                            backgroundColor: getStatusMeta(table.status).fill,
                            color: getStatusMeta(table.status).color,
                            border: `1px solid ${getStatusMeta(table.status).border}`,
                          }"
                        >
                          <Icon :icon="getShapeMeta(table.shape).cardIcon" class="fs-5" />
                        </span>
                        <div class="min-w-0">
                          <div class="fw-bold text-dark text-truncate">Table {{ table.table_number }}</div>
                          <small v-if="table.label" class="text-muted">{{ table.label }}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="d-flex align-items-center gap-2">
                        <span
                          v-if="table.section"
                          class="rounded-circle flex-shrink-0"
                          style="width: 8px; height: 8px;"
                          :style="{ backgroundColor: sectionColorFor(table.section_id) }"
                        ></span>
                        <span class="fw-medium text-dark font-size-13">{{ table.section?.name || 'General Floor' }}</span>
                      </div>
                      <small class="text-muted">{{ getShapeMeta(table.shape).label }}</small>
                    </td>
                    <td class="text-dark font-size-13">
                      <span class="fw-semibold">{{ table.capacity || 4 }} seats</span>
                      <small v-if="table.min_capacity > 1" class="text-muted d-block">Min {{ table.min_capacity }}</small>
                    </td>
                    <td>
                      <span
                        class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                        :class="getStatusMeta(table.status).badgeClass"
                      >
                        <span class="rounded-circle" style="width: 6px; height: 6px;" :style="{ backgroundColor: getStatusMeta(table.status).dotColor }"></span>
                        <span>{{ getStatusMeta(table.status).label }}</span>
                      </span>
                    </td>
                    <td>
                      <span v-if="(table.assigned_waiter || table.assignedWaiter)?.name" class="fw-medium text-dark font-size-13">
                        {{ (table.assigned_waiter || table.assignedWaiter).name }}
                      </span>
                      <span v-else class="text-muted font-size-12">Any server</span>
                    </td>
                    <td class="text-end ledger-day-num">
                      <template v-if="getTableRunningTotal(table) > 0">
                        <div class="fw-bold text-dark">{{ formatKES(getTableRunningTotal(table)) }}</div>
                        <small class="text-muted">{{ table.tabs?.length || 1 }} active {{ (table.tabs?.length || 1) === 1 ? 'bill' : 'bills' }}</small>
                      </template>
                      <span v-else class="text-muted font-size-12">—</span>
                    </td>
                    <td class="text-end" @click.stop>
                      <RowActionsMenu
                        :sections="menuSectionsFor(table)"
                        @select="onRowAction(table, $event)"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Mobile fallback cards (< 768px) -->
            <div class="d-md-none p-3 d-flex flex-column gap-2">
              <div
                v-for="table in sortedFilteredTables"
                :key="`mob-${table.id}`"
                class="card flat-card mb-0 p-3"
                @click="openTableDrawer(table)"
              >
                <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
                  <div>
                    <div class="fw-bold text-dark font-size-15">Table {{ table.table_number }}</div>
                    <div class="text-muted font-size-12">
                      {{ table.section?.name || 'General Floor' }} · {{ table.capacity }} seats
                    </div>
                  </div>
                  <span class="badge font-size-11 fw-semibold px-2 py-1 rounded-1" :class="getStatusMeta(table.status).badgeClass">
                    {{ getStatusMeta(table.status).label }}
                  </span>
                </div>
                <div class="d-flex align-items-center justify-content-between pt-2 border-top" @click.stop>
                  <span class="fw-bold font-size-13" :class="getTableRunningTotal(table) > 0 ? 'text-dark' : 'text-muted'">
                    {{ getTableRunningTotal(table) > 0 ? formatKES(getTableRunningTotal(table)) : 'No open bill' }}
                  </span>
                  <div class="d-flex align-items-center gap-2">
                    <button type="button" class="btn btn-sm btn-primary d-inline-flex align-items-center gap-1" @click="startOrderForTable(table)">
                      <Icon icon="ri:restaurant-line" />
                      <span>{{ table.status === 'available' ? 'Start Order' : 'Add Items' }}</span>
                    </button>
                    <RowActionsMenu :sections="menuSectionsFor(table)" @select="onRowAction(table, $event)" />
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- Reusable Add / Edit Table Modal -->
    <TableAddModal
      :table="editingTable"
      :branch-id="branchId"
      :default-section-id="prefillSectionId"
      :default-position="prefillPosition"
      :existing-tables="tables"
      :staff-list="staffList"
      :show-select="false"
      @table-added="onTableSaved('created', $event)"
      @table-updated="onTableSaved('updated', $event)"
      @close="onTableModalClosed"
    />

    <!-- Floor Section Modal -->
    <TableSectionModal
      :visible="showSectionModal"
      :branch-id="branchId"
      :section="editingSection"
      :next-sort-order="sections.length + 1"
      @close="showSectionModal = false"
      @saved="onSectionSaved"
      @deleted="onSectionDeleted"
    />

    <!-- Slide-over Table Details Drawer -->
    <TableDetailsDrawer
      :visible="showDrawer"
      :table="drawerTable"
      :staff-list="staffList"
      :can-manage="canManageTables"
      :status-busy="statusBusy"
      :waiter-busy="waiterBusy"
      :delete-busy="deleteBusy"
      @close="showDrawer = false"
      @change-status="onDrawerStatusChange"
      @assign-waiter="onDrawerAssignWaiter"
      @start-order="startOrderForTable"
      @view-bills="viewTableTabs"
      @open-tab="({ tab }) => router.push({ path: '/sell/tabs', query: { search: tab.tab_number } })"
      @open-transfer="openTransferModal"
      @edit-table="openEditTableModal"
      @delete-table="handleDeleteTable"
    />

    <!-- Transfer Table Modal -->
    <TransferTableModal
      :visible="showTransferModal"
      :source-table="transferSourceTable"
      :tables="tables"
      @close="showTransferModal = false"
      @transferred="onTableTransferred"
    />

    <!-- ImageToast -->
    <ImageToast
      :status="toastStatus"
      :title="toastTitle"
      :message="toastMessage"
      :image="toastStatus === 'success' ? successImage : toastStatus === 'error' ? errorImage : null"
      :image-height="64"
      @hide="toastStatus = null"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import tablesApi from '@/api/tables';
import staffApi from '@/api/staff';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { useShiftStore } from '@/stores/shift';
import { formatKES } from '@/utils/currency';
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta';
import {
  TABLE_STATUSES,
  TABLE_SHAPE_MAP,
  getStatusMeta,
  getSectionColor,
  getTableRunningTotal,
  getTablePrimaryGuest,
} from '@/pages/Sell/helpers/tableMeta';
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue';
import RowActionsMenu from '@/components/Data-tools/RowActionsMenu.vue';
import ImageToast from '@/components/ImageToast.vue';
import FloorPlanCanvas from './components/FloorPlanCanvas.vue';
import TableAddModal from './components/TableAddModal.vue';
import TableSectionModal from './components/TableSectionModal.vue';
import TableDetailsDrawer from './components/TableDetailsDrawer.vue';
import TransferTableModal from './components/TransferTableModal.vue';
import successImage from '@/assets/images/icons/check.png';
import errorImage from '@/assets/images/icons/error.png';

const VIEW_STORAGE_KEY = 'paysol.tables.view_mode';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();
const shiftStore = useShiftStore();

const canManageTables = computed(() => authStore.hasRole(['owner', 'manager']));

const tables = ref([]);
const sections = ref([]);
const staffList = ref([]);
const branchId = ref(null);
const isLoading = ref(false);
const loadError = ref('');

// Filters & view state
const viewMode = ref(
  ['floor', 'cards', 'table'].includes(localStorage.getItem(VIEW_STORAGE_KEY))
    ? localStorage.getItem(VIEW_STORAGE_KEY)
    : 'floor'
);
const floorEditMode = ref(false);
const savingLayout = ref(false);
const selectedSectionId = ref('');
const statusFilter = ref('');
const capacityFilter = ref('');
const waiterFilter = ref('');
const searchQuery = ref(typeof route.query.search === 'string' ? route.query.search : '');
const includeInactive = ref(false);
const sortBy = ref('number_asc');
const sortDir = ref('asc');

// Selection / Modals / Drawer
const selectedTable = ref(null);
const showDrawer = ref(false);
const editingTable = ref(null);
const prefillSectionId = ref('');
const prefillPosition = ref(null);
const showSectionModal = ref(false);
const editingSection = ref(null);
const showTransferModal = ref(false);
const transferSourceTable = ref(null);
const statusBusy = ref(false);
const waiterBusy = ref(false);
const deleteBusy = ref(false);

// Toast
const toastStatus = ref(null);
const toastTitle = ref('');
const toastMessage = ref('');

function showToast(status, title, message) {
  toastStatus.value = status;
  toastTitle.value = title;
  toastMessage.value = message;
}

const branches = computed(() => shiftStore.branches || []);
const activeBranchName = computed(() => {
  const match = branches.value.find((b) => Number(b.id) === Number(branchId.value));
  return match?.name || 'Main Branch';
});

const drawerTable = computed(() => {
  if (!selectedTable.value) return null;
  return tables.value.find((t) => String(t.id) === String(selectedTable.value.id)) || selectedTable.value;
});

function getShapeMeta(shape) {
  return TABLE_SHAPE_MAP[shape] || TABLE_SHAPE_MAP.square;
}

function sectionColorFor(secId) {
  const idx = sections.value.findIndex((s) => String(s.id) === String(secId));
  return idx >= 0 ? getSectionColor(sections.value[idx], idx) : '#64748b';
}

const activeBaseTables = computed(() =>
  includeInactive.value
    ? tables.value
    : tables.value.filter((t) => t.is_active !== false && t.status !== 'inactive')
);

const sectionScopedTables = computed(() => {
  if (!selectedSectionId.value) return activeBaseTables.value;
  if (selectedSectionId.value === '__unassigned__') {
    return activeBaseTables.value.filter((t) => !t.section_id);
  }
  return activeBaseTables.value.filter((t) => String(t.section_id) === String(selectedSectionId.value));
});

function matchesSearchAndFacetFilters(t) {
  if (statusFilter.value === 'busy') {
    if (!['occupied', 'awaiting_payment'].includes(t.status)) return false;
  } else if (statusFilter.value && t.status !== statusFilter.value) {
    return false;
  }

  const cap = Number(t.capacity) || 4;
  if (capacityFilter.value === '1-2' && cap > 2) return false;
  if (capacityFilter.value === '3-4' && (cap < 3 || cap > 4)) return false;
  if (capacityFilter.value === '5-6' && (cap < 5 || cap > 6)) return false;
  if (capacityFilter.value === '7+' && cap < 7) return false;

  if (waiterFilter.value === '__unassigned__' && t.assigned_waiter_id) return false;
  if (waiterFilter.value && waiterFilter.value !== '__unassigned__' && String(t.assigned_waiter_id) !== String(waiterFilter.value)) {
    return false;
  }

  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    const waiterName = (t.assigned_waiter || t.assignedWaiter)?.name || '';
    const guest = getTablePrimaryGuest(t) || '';
    const tabNums = Array.isArray(t.tabs) ? t.tabs.map((tab) => tab.tab_number).join(' ') : '';
    const hay = [t.table_number, t.label, t.section?.name, waiterName, guest, tabNums, t.notes]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    if (!hay.includes(q)) return false;
  }

  return true;
}

const filteredTables = computed(() =>
  sectionScopedTables.value.filter(matchesSearchAndFacetFilters)
);

const STATUS_PRIORITY = { awaiting_payment: 0, occupied: 1, reserved: 2, cleaning: 3, available: 4, inactive: 5 };

const sortedFilteredTables = computed(() => {
  const list = [...filteredTables.value];
  const dir = sortDir.value === 'desc' ? -1 : 1;

  return list.sort((a, b) => {
    if (sortBy.value === 'bill_desc') {
      const diff = getTableRunningTotal(b) - getTableRunningTotal(a);
      if (diff !== 0) return diff;
    } else if (sortBy.value === 'bill_asc') {
      const diff = getTableRunningTotal(a) - getTableRunningTotal(b);
      if (diff !== 0) return diff;
    } else if (sortBy.value === 'capacity_desc') {
      const diff = (Number(b.capacity) || 0) - (Number(a.capacity) || 0);
      if (diff !== 0) return diff;
    } else if (sortBy.value === 'capacity_asc') {
      const diff = (Number(a.capacity) || 0) - (Number(b.capacity) || 0);
      if (diff !== 0) return diff;
    } else if (sortBy.value === 'status_busy') {
      const diff = (STATUS_PRIORITY[a.status] ?? 9) - (STATUS_PRIORITY[b.status] ?? 9);
      if (diff !== 0) return diff * dir;
    }
    const cmp = String(a.table_number || '').localeCompare(String(b.table_number || ''), undefined, { numeric: true, sensitivity: 'base' });
    return sortBy.value === 'number_desc' ? -cmp : cmp;
  });
});

// Floor plan shows all tables in section, dimming non-matching tables smoothly when filters/search active
const floorCanvasTables = computed(() => activeBaseTables.value);
const floorHighlightIds = computed(() => {
  if (!statusFilter.value && !capacityFilter.value && !waiterFilter.value && !searchQuery.value.trim()) {
    return null;
  }
  return filteredTables.value.map((t) => t.id);
});

const busyTablesCount = computed(() =>
  activeBaseTables.value.filter((t) => ['occupied', 'awaiting_payment'].includes(t.status)).length
);

const totalRunningBillsAmount = computed(() =>
  activeBaseTables.value.reduce((sum, t) => sum + getTableRunningTotal(t), 0)
);

const statCards = computed(() => {
  const all = activeBaseTables.value;
  const available = all.filter((t) => t.status === 'available').length;
  const seats = all.reduce((s, t) => s + (Number(t.capacity) || 0), 0);
  const reserved = all.filter((t) => t.status === 'reserved').length;
  const cleaning = all.filter((t) => t.status === 'cleaning').length;
  const occPct = all.length ? Math.round((busyTablesCount.value / all.length) * 100) : 0;

  return [
    {
      key: 'total',
      label: 'Total Tables',
      value: all.length,
      note: `${sections.value.length || 1} ${sections.value.length === 1 ? 'section' : 'sections'} configured`,
      icon: 'ri:restaurant-2-line',
      tone: '#2164F3',
      filterValue: '',
    },
    {
      key: 'available',
      label: 'Available Now',
      value: available,
      note: all.length ? `${Math.round((available / all.length) * 100)}% ready for guests` : 'Add tables to begin',
      icon: 'ri:checkbox-circle-line',
      tone: '#1E7F45',
      filterValue: 'available',
    },
    {
      key: 'busy',
      label: 'Occupied & Bills',
      value: busyTablesCount.value,
      note: totalRunningBillsAmount.value > 0
        ? `${formatKES(totalRunningBillsAmount.value)} in open tabs (${occPct}%)`
        : `${occPct}% floor occupancy`,
      icon: 'ri:bill-line',
      tone: '#D97706',
      filterValue: 'busy',
    },
    {
      key: 'seats',
      label: 'Total Seating',
      value: `${seats} seats`,
      note: `${reserved} reserved · ${cleaning} clearing`,
      icon: 'ri:group-line',
      tone: '#6B3FD1',
      filterValue: '',
    },
  ];
});

const unassignedCount = computed(() =>
  activeBaseTables.value.filter((t) => !t.section_id).length
);

function countTablesInSection(secId) {
  return activeBaseTables.value.filter((t) => String(t.section_id) === String(secId)).length;
}

function countStatus(statusKey) {
  return sectionScopedTables.value.filter((t) => t.status === statusKey).length;
}

const waiterFilterOptions = computed(() => {
  const map = new Map();
  for (const t of activeBaseTables.value) {
    const w = t.assigned_waiter || t.assignedWaiter;
    if (w?.id) {
      const k = String(w.id);
      if (!map.has(k)) map.set(k, { id: w.id, name: w.name, count: 0 });
      map.get(k).count++;
    }
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
});

const activeStatusLabel = computed(() => {
  if (!statusFilter.value) return 'Status';
  if (statusFilter.value === 'busy') return 'Busy';
  return getStatusMeta(statusFilter.value).label;
});

const activeCapacityLabel = computed(() => {
  if (!capacityFilter.value) return 'Party size';
  return `${capacityFilter.value} seats`;
});

const activeWaiterLabel = computed(() => {
  if (!waiterFilter.value) return 'Waiter';
  if (waiterFilter.value === '__unassigned__') return 'Unassigned';
  return waiterFilterOptions.value.find((w) => String(w.id) === String(waiterFilter.value))?.name || 'Waiter';
});

const activeSortLabel = computed(() => {
  const labels = {
    number_asc: 'Table #',
    number_desc: 'Table # (Z–A)',
    bill_desc: 'Bill: High–Low',
    bill_asc: 'Bill: Low–High',
    capacity_desc: 'Seats: Most',
    capacity_asc: 'Seats: Fewest',
    status_busy: 'Busy first',
  };
  return labels[sortBy.value] || 'Sort';
});

const activeFilterCount = computed(() => {
  let c = 0;
  if (statusFilter.value) c++;
  if (capacityFilter.value) c++;
  if (waiterFilter.value) c++;
  if (includeInactive.value) c++;
  return c;
});

const activeFilterChips = computed(() => {
  const list = [];
  if (searchQuery.value.trim()) {
    list.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = ''; } });
  }
  if (statusFilter.value) {
    list.push({ key: 'status', label: `Status: ${activeStatusLabel.value}`, clear: () => { statusFilter.value = ''; } });
  }
  if (capacityFilter.value) {
    list.push({ key: 'cap', label: `${capacityFilter.value} seats`, clear: () => { capacityFilter.value = ''; } });
  }
  if (waiterFilter.value) {
    list.push({ key: 'waiter', label: `Waiter: ${activeWaiterLabel.value}`, clear: () => { waiterFilter.value = ''; } });
  }
  return list;
});

function setViewMode(mode) {
  viewMode.value = mode;
  localStorage.setItem(VIEW_STORAGE_KEY, mode);
  if (mode !== 'floor') {
    floorEditMode.value = false;
  }
}

function toggleKpiStatus(val) {
  statusFilter.value = statusFilter.value === val ? '' : val;
}

function clearAllFilters() {
  searchQuery.value = '';
  statusFilter.value = '';
  capacityFilter.value = '';
  waiterFilter.value = '';
  includeInactive.value = false;
}

function isSortKey(key) {
  return sortBy.value.startsWith(`${key}_`);
}

const sortIcon = computed(() =>
  sortBy.value.endsWith('_desc') ? 'mdi-arrow-down' : 'mdi-arrow-up'
);

function toggleTableSort(key) {
  const asc = `${key}_asc`;
  const desc = `${key}_desc`;
  if (key === 'status') {
    sortBy.value = sortBy.value === 'status_busy' ? 'number_asc' : 'status_busy';
    return;
  }
  if (sortBy.value === desc) sortBy.value = asc;
  else if (sortBy.value === asc) sortBy.value = desc;
  else sortBy.value = key === 'bill' || key === 'capacity' ? desc : asc;
}

function menuSectionsFor(table) {
  const primary = [
    { key: 'inspect', label: 'Inspect details', icon: 'ri:eye-line' },
    {
      key: 'order',
      label: table.status === 'available' ? 'Start order at POS' : 'Add items at POS',
      icon: 'ri:shopping-bag-3-line',
    },
  ];
  if (table.tabs?.length) {
    primary.push({ key: 'bills', label: `View open bills (${table.tabs.length})`, icon: 'ri:bill-line' });
  }

  const ops = [
    { key: 'status:available', label: 'Mark available', icon: 'ri:checkbox-circle-line' },
    { key: 'status:reserved', label: 'Mark reserved', icon: 'ri:calendar-check-line' },
    { key: 'status:cleaning', label: 'Mark clearing', icon: 'ri:brush-3-line' },
    { key: 'transfer', label: 'Transfer table', icon: 'ri:arrow-left-right-line' },
  ];

  const out = [primary, ops];
  if (canManageTables.value) {
    out.push([
      { key: 'edit', label: 'Edit table', icon: 'ri:edit-line' },
      {
        key: 'delete',
        label: 'Remove table',
        icon: 'ri:delete-bin-line',
        danger: true,
        disabled: ['occupied', 'awaiting_payment'].includes(table.status) || (table.tabs?.length || 0) > 0,
      },
    ]);
  }
  return out;
}

function onRowAction(table, key) {
  if (key === 'inspect') openTableDrawer(table);
  else if (key === 'order') startOrderForTable(table);
  else if (key === 'bills') viewTableTabs(table);
  else if (key === 'transfer') openTransferModal(table);
  else if (key === 'edit') openEditTableModal(table);
  else if (key === 'delete') handleDeleteTable(table);
  else if (key.startsWith('status:')) {
    updateTableStatus(table, key.replace('status:', ''));
  }
}

async function resolveInitialBranch() {
  if (!shiftStore.branches?.length) {
    await shiftStore.fetchBranches();
  }
  if (!shiftStore.activeShift) {
    await shiftStore.checkCurrentShift().catch(() => {});
  }
  const fallbackBranch =
    shiftStore.activeShift?.branch_id ||
    authStore.activeBranchId ||
    shiftStore.selectedBranchId ||
    shiftStore.branches?.find((b) => b.is_main)?.id ||
    shiftStore.branches?.[0]?.id ||
    null;

  if (!branchId.value && fallbackBranch) {
    branchId.value = Number(fallbackBranch);
  }
}

async function loadStaffOptions() {
  if (!canManageTables.value) return;
  try {
    const res = await staffApi.list({ status: 'active', per_page: 100 });
    const rows = res.data?.data || [];
    staffList.value = rows.filter((p) => {
      if (!p.branch_scope || !p.branch_scope.length || !branchId.value) return true;
      return p.branch_scope.map(Number).includes(Number(branchId.value));
    });
  } catch {
    staffList.value = [];
  }
}

async function fetchData() {
  isLoading.value = true;
  loadError.value = '';
  try {
    await resolveInitialBranch();
    if (!branchId.value) {
      tables.value = [];
      sections.value = [];
      return;
    }

    const [secRes, tblRes] = await Promise.all([
      tablesApi.sections({ branch_id: branchId.value }),
      tablesApi.list({ branch_id: branchId.value }),
    ]);

    sections.value = secRes.data?.data || [];
    tables.value = tblRes.data?.data || [];
    await loadStaffOptions();
  } catch (err) {
    loadError.value = err?.response?.data?.message || 'Unable to load floor plan data right now.';
  } finally {
    isLoading.value = false;
  }
}

function switchBranch(nextBranchId) {
  branchId.value = Number(nextBranchId);
  selectedSectionId.value = '';
  floorEditMode.value = false;
  selectedTable.value = null;
  showDrawer.value = false;
  fetchData();
}

function openTableDrawer(table) {
  selectedTable.value = table;
  showDrawer.value = true;
}

function onFloorSelectTable(table, opts = {}) {
  selectedTable.value = table;
  if (!opts.silentDrawer && table) {
    showDrawer.value = true;
  }
}

function onFloorQuickAction({ action, table }) {
  if (action === 'edit' && table) {
    openEditTableModal(table);
  }
}

function showBootstrapTableModal() {
  const el = document.getElementById('addTableModal');
  if (el && window.bootstrap?.Modal) {
    window.bootstrap.Modal.getOrCreateInstance(el).show();
  }
}

function openCreateTableModal(defaults = null) {
  editingTable.value = null;
  prefillSectionId.value = defaults?.sectionId ?? (selectedSectionId.value !== '__unassigned__' ? selectedSectionId.value : '');
  prefillPosition.value = defaults?.posX != null ? { posX: defaults.posX, posY: defaults.posY } : null;
  showBootstrapTableModal();
}

function onFloorAddTableAt({ sectionId, posX, posY }) {
  openCreateTableModal({ sectionId: sectionId || '', posX, posY });
}

function openEditTableModal(table) {
  showDrawer.value = false;
  editingTable.value = table;
  prefillSectionId.value = '';
  prefillPosition.value = null;
  showBootstrapTableModal();
}

function onTableModalClosed() {
  editingTable.value = null;
  prefillSectionId.value = '';
  prefillPosition.value = null;
}

async function onTableSaved() {
  await fetchData();
}

function openCreateSectionModal() {
  editingSection.value = null;
  showSectionModal.value = true;
}

function openEditSectionModal(sec) {
  editingSection.value = sec;
  showSectionModal.value = true;
}

async function onSectionSaved({ mode, section }) {
  showToast('success', mode === 'updated' ? 'Section Updated' : 'Section Added', `<strong>${section?.name || 'Section'}</strong> saved.`);
  await fetchData();
}

async function onSectionDeleted(sec) {
  if (String(selectedSectionId.value) === String(sec?.id)) {
    selectedSectionId.value = '';
  }
  showToast('success', 'Section Removed', `<strong>${sec?.name || 'Section'}</strong> removed. Tables remain intact.`);
  await fetchData();
}

async function saveFloorPlanLayout(layoutItems) {
  if (!branchId.value || !layoutItems?.length) return;
  savingLayout.value = true;
  try {
    const res = await tablesApi.saveLayout(branchId.value, layoutItems);
    if (res.data?.data) {
      tables.value = res.data.data;
    } else {
      await fetchData();
    }
    floorEditMode.value = false;
    showToast('success', 'Floor Layout Saved', 'Table positions, shapes, and rotations updated for your whole team.');
  } catch (err) {
    showToast('error', 'Layout Save Failed', err?.response?.data?.message || 'Could not save floor layout.');
  } finally {
    savingLayout.value = false;
  }
}

function startOrderForTable(table) {
  showDrawer.value = false;
  cartStore.clearCart();
  cartStore.setTable(table);
  router.push({ path: '/sell', query: { table_id: table.id } });
}

function viewTableTabs(table) {
  showDrawer.value = false;
  router.push({ path: '/sell/tabs', query: { table: table.table_number } });
}

async function updateTableStatus(table, status) {
  statusBusy.value = true;
  try {
    await tablesApi.updateStatus(table.id, status);
    await fetchData();
    showToast('success', 'Status Updated', `<strong>Table ${table.table_number}</strong> marked as ${getStatusMeta(status).label}.`);
  } catch (err) {
    showToast('error', 'Status Update Failed', err?.response?.data?.message || 'Could not update table status.');
  } finally {
    statusBusy.value = false;
  }
}

function onDrawerStatusChange({ table, status }) {
  updateTableStatus(table, status);
}

async function onDrawerAssignWaiter({ table, waiterId }) {
  waiterBusy.value = true;
  try {
    await tablesApi.updateTable(table.id, { assigned_waiter_id: waiterId });
    await fetchData();
    showToast('success', 'Waiter Updated', `Server assignment updated for <strong>Table ${table.table_number}</strong>.`);
  } catch (err) {
    showToast('error', 'Assignment Failed', err?.response?.data?.message || 'Could not assign waiter.');
  } finally {
    waiterBusy.value = false;
  }
}

function openTransferModal(table) {
  showDrawer.value = false;
  transferSourceTable.value = table;
  showTransferModal.value = true;
}

async function onTableTransferred({ from, to }) {
  await fetchData();
  showToast('success', 'Table Transferred', `Moved guests &amp; bills from <strong>${from?.table_number}</strong> to <strong>${to?.table_number}</strong>.`);
}

async function handleDeleteTable(table) {
  deleteBusy.value = true;
  try {
    await tablesApi.deleteTable(table.id);
    showDrawer.value = false;
    selectedTable.value = null;
    await fetchData();
    showToast('success', 'Table Removed', `<strong>Table ${table.table_number}</strong> was removed.`);
  } catch (err) {
    showToast('error', 'Cannot Remove Table', err?.response?.data?.message || 'This table could not be removed.');
  } finally {
    deleteBusy.value = false;
  }
}

watch(
  () => route.query.search,
  (q) => {
    if (typeof q === 'string' && q !== searchQuery.value) {
      searchQuery.value = q;
    }
  }
);

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.ps-stat-card.is-clickable {
  cursor: pointer;
  transition: transform 0.14s cubic-bezier(0.23, 1, 0.32, 1), border-color 0.14s ease, box-shadow 0.14s ease;
}

@media (hover: hover) and (pointer: fine) {
  .ps-stat-card.is-clickable:hover {
    transform: translateY(-2px);
    border-color: #cbd5e1;
  }
}

.ps-stat-card.is-filter-active {
  border-color: #2164f3 !important;
  box-shadow: 0 0 0 2px rgba(33, 100, 243, 0.12) !important;
}

.ps-table-grid-card {
  cursor: pointer;
  transition: transform 0.16s cubic-bezier(0.23, 1, 0.32, 1), border-color 0.16s ease, box-shadow 0.16s ease;
}

@media (hover: hover) and (pointer: fine) {
  .ps-table-grid-card:hover {
    transform: translateY(-2px);
    border-color: #cbd5e1;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
  }
}

.ps-table-grid-card.is-selected-card {
  border-color: #2164f3 !important;
  box-shadow: 0 0 0 2px rgba(33, 100, 243, 0.16);
}

.spin-anim {
  animation: ps-spin 0.9s linear infinite;
}

@keyframes ps-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ps-stat-card.is-clickable,
  .ps-table-grid-card {
    transition: none;
  }
  .spin-anim {
    animation: none;
  }
}
</style>
