<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                    <h4 class="mb-sm-0 font-size-18 pb-2">Staff &amp; Team</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item active">People</li>
                            <li class="breadcrumb-item active">Staff</li>
                        </ol>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2 flex-wrap">
                    <button
                        v-if="seatUsage && !seatUsage.unlimited"
                        type="button"
                        class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap staff-hdr-btn seat-pill-btn"
                        :class="seatUsage.at_limit ? 'is-full' : 'is-ok'"
                        @click="openUpgradeModal"
                    >
                        <Icon
                            :icon="planIcon(seatUsage.plan, true)"
                            class="fs-5 d-flex"
                            :style="seatUsage.plan?.color && !seatUsage.at_limit ? { color: seatUsage.plan.color } : undefined"
                        />
                        <span>{{ seatUsage.used }}/{{ seatUsage.limit }} logins · {{ seatUsage.plan?.name || 'Plan' }}</span>
                        <span v-if="seatUsage.at_limit" class="fw-semibold text-decoration-underline ms-1">Upgrade</span>
                    </button>
                    <span v-else-if="seatUsage?.unlimited" class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap staff-hdr-btn seat-pill-static">
                        <Icon
                            :icon="planIcon(seatUsage.plan, true)"
                            class="fs-5 d-flex"
                            :style="seatUsage.plan?.color ? { color: seatUsage.plan.color } : undefined"
                        />
                        <span>{{ seatUsage.plan?.name || 'Plan' }} · Unlimited logins</span>
                    </span>
                    <router-link
                        to="/roles"
                        class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap staff-hdr-btn"
                    >
                        <Icon icon="ri:shield-keyhole-line" class="fs-5 d-flex" />
                        <span class="d-none d-sm-inline">Roles &amp; access</span>
                    </router-link>
                    <router-link
                        :to="tab === 'workers' ? '/staff/add?mode=worker' : '/staff/add'"
                        class="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap text-white staff-hdr-btn"
                    >
                        <Icon icon="ri:user-add-line" class="fs-5 d-flex" />
                        <span class="d-none d-sm-inline">{{ tab === 'workers' ? 'Add Provider' : 'Add Staff' }}</span>
                    </router-link>
                </div>
            </div>
        </div>
    </div>

    <div class="row">
        <div class="col-12">
            <!-- Tabs: Unified All team | System logins | Service providers -->
            <nav v-tab-ink class="page-tabs mb-3" role="tablist" aria-label="Team view">
                <button
                    type="button"
                    class="page-tab"
                    :class="{ active: tab === 'all' }"
                    role="tab"
                    :aria-selected="tab === 'all'"
                    @click="setTab('all')"
                >
                    <Icon :icon="tab === 'all' ? 'ri:team-fill' : 'ri:team-line'" class="fs-5" />
                    <span>All team</span>
                    <span class="count" :class="{ 'is-zero': !allRoster.length }">{{ allRoster.length }}</span>
                </button>
                <button
                    type="button"
                    class="page-tab"
                    :class="{ active: tab === 'staff' }"
                    role="tab"
                    :aria-selected="tab === 'staff'"
                    @click="setTab('staff')"
                >
                    <Icon :icon="tab === 'staff' ? 'ri:shield-user-fill' : 'ri:shield-user-line'" class="fs-5" />
                    <span>System logins</span>
                    <span class="count" :class="{ 'is-zero': !total }">{{ total }}</span>
                </button>
                <button
                    type="button"
                    class="page-tab"
                    :class="{ active: tab === 'workers' }"
                    role="tab"
                    :aria-selected="tab === 'workers'"
                    @click="setTab('workers')"
                >
                    <Icon :icon="tab === 'workers' ? 'ri:tools-fill' : 'ri:tools-line'" class="fs-5" />
                    <span>Service providers</span>
                    <span class="count" :class="{ 'is-zero': !loginLessWorkersCount }">{{ loginLessWorkersCount }}</span>
                </button>
                <button
                    v-if="canManageCommissions"
                    type="button"
                    class="page-tab"
                    :class="{ active: tab === 'commissions' }"
                    role="tab"
                    :aria-selected="tab === 'commissions'"
                    @click="setTab('commissions')"
                >
                    <Icon :icon="tab === 'commissions' ? 'ri:scissors-2-fill' : 'ri:scissors-2-line'" class="fs-5" />
                    <span>Services &amp; commissions</span>
                </button>
            </nav>

            <!-- KPI stat cards (dynamic per active navigation tab & toolbar filters) -->
            <div
                v-if="canManageCommissions && tab !== 'commissions'"
                class="row g-3 row-cols-1 row-cols-sm-2 mb-3"
                :class="triageTiles.length === 5 ? 'row-cols-lg-3 row-cols-xl-5' : 'row-cols-xl-4'"
            >
                <div
                    v-for="tile in triageTiles"
                    :key="tile.key"
                    class="col"
                >
                    <div
                        class="card mini-stats-wid flat-card mb-0 h-100 product-stat"
                        :class="{ 'is-active': activeFocusKey === tile.key }"
                        role="button"
                        tabindex="0"
                        :aria-pressed="activeFocusKey === tile.key"
                        :title="tile.sub"
                        @click="toggleFocusFilter(tile.key)"
                        @keydown.enter.prevent="toggleFocusFilter(tile.key)"
                        @keydown.space.prevent="toggleFocusFilter(tile.key)"
                    >
                        <div class="card-body">
                            <div class="d-flex align-items-center">
                                <div class="flex-grow-1 min-w-0">
                                    <p class="text-muted fw-medium mb-1 text-truncate">{{ tile.label }}</p>
                                    <template v-if="kpiLoading">
                                        <SkeletonLoader type="text" width="65%" height="22px" class="my-1" />
                                        <SkeletonLoader type="text" width="45%" height="11px" />
                                    </template>
                                    <template v-else>
                                        <h4 class="mb-0 text-truncate font-size-20">{{ tile.value }}</h4>
                                        <p class="font-size-12 mb-0 mt-1 text-muted text-truncate">{{ tile.sub }}</p>
                                    </template>
                                </div>
                                <span class="avatar-sm flex-shrink-0 ms-2">
                                    <span class="avatar-title rounded-circle tone-chip font-size-22" :style="{ '--tone': tile.toneHex }">
                                        <Icon :icon="activeFocusKey === tile.key ? tile.activeIcon : tile.icon" />
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Seat cap prompt banner when at plan login cap -->
            <div v-if="seatUsage?.at_limit && tab !== 'workers'" class="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 py-2 px-3">
                <div class="d-flex align-items-center gap-2 font-size-13">
                    <Icon
                        :icon="planIcon(seatUsage.plan, true)"
                        class="fs-5 flex-shrink-0"
                        :style="seatUsage.plan?.color ? { color: seatUsage.plan.color } : undefined"
                    />
                    <span>
                        Your <strong>{{ seatUsage.plan?.name || 'current' }}</strong> plan's {{ seatUsage.limit }} login {{ seatUsage.limit === 1 ? 'seat is' : 'seats are' }} full.
                        Need commission-only providers? Add unlimited workers without logins, or upgrade for more team logins.
                    </span>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <router-link to="/staff/add?mode=worker" class="btn btn-sm btn-white border text-dark">Add provider (no login)</router-link>
                    <button type="button" class="btn btn-sm btn-primary" @click="openUpgradeModal">Upgrade plan</button>
                </div>
            </div>

            <!-- ================= TAB 1: Unified All Team (Users + Service Providers) ================= -->
            <template v-if="tab === 'all'">
                <div class="card flat-card">
                <div class="card-body border-bottom">
                    <div class="d-flex gap-2 gap-md-3 align-items-center">
                        <button
                            type="button"
                            title="Refresh full team list"
                            class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0"
                            @click="reloadAll()"
                        >
                            <span class="avatar-title bg-transparent text-reset">
                                <Icon icon="boxicons:refresh-ccw" class="fs-4" />
                            </span>
                        </button>

                        <div class="flex-grow-1" style="min-width: 0;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form class="input-group bg-light rounded pb-0 flex-nowrap" @submit.prevent>
                                        <div class="flex-grow-1">
                                            <input
                                                v-model="allSearch"
                                                style="border-radius: 0px; padding-right: 35px;"
                                                type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search by name, phone, email, role or title..."
                                                spellcheck="false"
                                                aria-label="Search full team"
                                            >
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i
                                                v-if="allSearch !== ''"
                                                title="Clear search"
                                                style="right: 15px; left: unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="allSearch = ''"
                                            ></i>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <!-- Mobile combined filter trigger -->
                        <div class="position-relative d-flex d-lg-none">
                            <button
                                type="button"
                                title="Filter team"
                                class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                                data-bs-toggle="dropdown"
                                data-bs-auto-close="outside"
                                aria-expanded="false"
                            >
                                <span class="avatar-title bg-transparent text-reset"><i class="mdi mdi-filter-variant fs-4"></i></span>
                                <span v-if="allFocusFilter || allTypeFilter || allRoleFilter || allStatusFilter" class="filter-dot"></span>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 265px; max-height: 70vh; overflow-y: auto;">
                                <template v-if="canManageCommissions">
                                    <h6 class="dropdown-header">Focus</h6>
                                    <a
                                        v-for="f in allFocusOptions"
                                        :key="`m-af-${f.key}`"
                                        href="javascript:void(0);"
                                        class="dropdown-item"
                                        :class="{ active: allFocusFilter === f.key }"
                                        @click="allFocusFilter = f.key"
                                    >{{ f.label }} ({{ f.count }})</a>
                                    <div class="dropdown-divider"></div>
                                </template>
                                <h6 class="dropdown-header">Account type</h6>
                                <a
                                    v-for="t in allTypeOptions"
                                    :key="`m-at-${t.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: allTypeFilter === t.key }"
                                    @click="allTypeFilter = t.key"
                                >{{ t.label }} ({{ t.count }})</a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Role</h6>
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: allRoleFilter === '' }"
                                    @click="allRoleFilter = ''"
                                >All roles ({{ allRoster.length }})</a>
                                <a
                                    v-for="r in allSystemRoleOptions"
                                    :key="`m-ar-${r.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: allRoleFilter === r.key }"
                                    @click="allRoleFilter = r.key"
                                >{{ r.label }} ({{ r.count }})</a>
                                <template v-if="allJobRoleOptions.length">
                                    <div class="dropdown-divider"></div>
                                    <h6 class="dropdown-header">Job roles (e.g. Barber)</h6>
                                    <a
                                        v-for="r in allJobRoleOptions"
                                        :key="`m-ajt-${r.key}`"
                                        href="javascript:void(0);"
                                        class="dropdown-item"
                                        :class="{ active: allRoleFilter === r.key }"
                                        @click="allRoleFilter = r.key"
                                    >{{ r.label }} ({{ r.count }})</a>
                                </template>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Status</h6>
                                <a
                                    v-for="s in allStatusOptions"
                                    :key="`m-as-${s.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: allStatusFilter === s.key }"
                                    @click="allStatusFilter = s.key"
                                >{{ s.label }} ({{ s.count }})</a>
                            </div>
                        </div>

                        <!-- Focus filter (Needs attention / On shift / Setup / Active cycle) -->
                        <div v-if="canManageCommissions" class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2 text-nowrap"
                                :class="allFocusFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon :icon="allFocusOptions.find((f) => f.key === allFocusFilter)?.icon || 'ri:focus-3-line'" class="fs-5" />
                                <span>{{ allFocusOptions.find((f) => f.key === allFocusFilter)?.shortLabel || 'Focus' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 235px;">
                                <a
                                    v-for="f in allFocusOptions"
                                    :key="f.key"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: allFocusFilter === f.key }"
                                    @click="pickAllFilter('focus', f.key, $event)"
                                >
                                    <Icon :icon="f.icon" class="fs-5 flex-shrink-0" />
                                    <span>{{ f.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ f.count }}</span>
                                </a>
                            </div>
                        </div>

                        <!-- Access Type filter (User with login vs Service provider vs Both) -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="allTypeFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:user-settings-line" class="fs-4" />
                                <span>{{ allTypeOptions.find((t) => t.key === allTypeFilter)?.shortLabel || 'Account type' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 265px;">
                                <a
                                    v-for="t in allTypeOptions"
                                    :key="t.key"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: allTypeFilter === t.key }"
                                    @click="pickAllFilter('type', t.key, $event)"
                                >
                                    <Icon :icon="t.icon" class="fs-5 flex-shrink-0" />
                                    <span>{{ t.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ t.count }}</span>
                                </a>
                            </div>
                        </div>

                        <!-- Role filter (System access + Job role e.g. Barber) -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="allRoleFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon :icon="allRoleButtonIcon" class="fs-4" />
                                <span>{{ allRoleButtonLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 240px; max-height: 360px; overflow-y: auto;">
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: allRoleFilter === '' }"
                                    @click="pickAllFilter('role', '', $event)"
                                >
                                    <span>All roles</span>
                                    <span class="ms-auto small opacity-75">{{ allRoster.length }}</span>
                                </a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header px-2">Job roles</h6>
                                <a
                                    v-for="r in allJobRoleOptions"
                                    :key="`jt-${r.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: allRoleFilter === r.key }"
                                    @click="pickAllFilter('role', r.key, $event)"
                                >
                                    <Icon icon="ri:briefcase-4-line" class="fs-5 flex-shrink-0" />
                                    <span>{{ r.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ r.count }}</span>
                                </a>
                                <span v-if="!allJobRoleOptions.length" class="dropdown-item-text small text-muted px-2 py-1">
                                    No job titles yet (e.g. Barber)
                                </span>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header px-2">System access roles</h6>
                                <a
                                    v-for="r in allSystemRoleOptions"
                                    :key="`sr-${r.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: allRoleFilter === r.key }"
                                    @click="pickAllFilter('role', r.key, $event)"
                                >
                                    <Icon :icon="r.icon || 'ri:user-line'" class="fs-5 flex-shrink-0" />
                                    <span>{{ r.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ r.count }}</span>
                                </a>
                            </div>
                        </div>

                        <!-- Unified Status filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="allStatusFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <i class="mdi mdi-toggle-switch-outline fs-4"></i>
                                <span>{{ allStatusOptions.find((s) => s.key === allStatusFilter)?.shortLabel || allStatusOptions.find((s) => s.key === allStatusFilter)?.label || 'Status' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 195px;">
                                <a
                                    v-for="s in allStatusOptions"
                                    :key="s.key"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: allStatusFilter === s.key }"
                                    @click="pickAllFilter('status', s.key, $event)"
                                >
                                    <span>{{ s.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ s.count }}</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Showing bar + active filter chips -->
                <div class="card-body py-2 border-bottom d-flex flex-wrap align-items-center gap-2 font-size-13">
                    <div v-if="(loadingAll || loadingWorkers) && !allRoster.length">
                        <SkeletonLoader type="text" :lines="1" height="10px" width="160px" />
                    </div>
                    <span v-else class="text-muted">
                        Showing <span class="fw-bold text-black">{{ filteredAllRoster.length }}</span> of
                        <span class="fw-bold text-black">{{ allRoster.length }}</span>
                        {{ allRoster.length === 1 ? 'person' : 'people' }}
                    </span>

                    <template v-if="allChips.length">
                        <span class="text-muted">· Filters in use:</span>
                        <span
                            v-for="c in allChips"
                            :key="c.key"
                            class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                            :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
                        >
                            <span>{{ c.label }}</span>
                            <a
                                href="javascript:void(0);"
                                class="d-inline-flex align-items-center"
                                :style="{ color: PRODUCT_TAG_TONES.blue.color }"
                                :title="`Remove ${c.label}`"
                                @click="c.clear()"
                            ><i class="mdi mdi-close"></i></a>
                        </span>
                        <a v-if="allChips.length > 1" href="javascript:void(0);" class="ms-1 font-size-12" @click="clearAllFilters">Clear all</a>
                    </template>

                    <span
                        v-if="canManageCommissions && rosterCycle?.label"
                        class="ms-auto font-size-12 text-muted d-none d-md-inline-flex align-items-center gap-1"
                    >
                        <Icon icon="ri:calendar-schedule-line" class="font-size-13" />
                        <span>Pay cycle: <strong class="text-dark fw-medium">{{ rosterCycle.label }}</strong></span>
                    </span>
                </div>

                <div class="card-body p-0" style="min-height: 55vh;">
                    <div v-if="!(loadingAll || loadingWorkers) && !filteredAllRoster.length" class="text-center p-5">
                        <Icon icon="ri:team-line" class="text-black opacity-25" style="font-size: 110px;" />
                        <h4 class="fw-bold text-dark mb-2">{{ hasAllFilters ? 'Nobody matches' : 'No team members yet' }}</h4>
                        <p class="text-muted mb-3">
                            {{ hasAllFilters ? 'No staff or service providers match those filters.' : 'Add users with system logins or commission-earning service providers without logins.' }}
                        </p>
                        <button v-if="hasAllFilters" type="button" class="btn btn-white border" @click="clearAllFilters">Clear filters</button>
                        <router-link v-else to="/staff/add" class="btn btn-primary">Add Staff</router-link>
                    </div>

                    <template v-else>
                        <!-- Desktop table (6 un-cramped triage columns) -->
                        <div class="table-responsive d-none d-md-block">
                            <table class="table verticle-middle table-hover mb-0">
                                <thead class="table-light text-nowrap">
                                    <tr>
                                        <th class="sortable" @click="toggleAllSort('name')">
                                            Person <i v-if="allSortBy === 'name'" class="mdi ms-1" :class="allSortIcon"></i>
                                        </th>
                                        <th class="sortable" @click="toggleAllSort('role')">
                                            Role &amp; Access <i v-if="allSortBy === 'role'" class="mdi ms-1" :class="allSortIcon"></i>
                                        </th>
                                        <th v-if="canManageCommissions" class="sortable" @click="toggleAllSort('priority')">
                                            Needs attention <i v-if="allSortBy === 'priority'" class="mdi ms-1" :class="allSortIcon"></i>
                                        </th>
                                        <th v-if="canManageCommissions" class="sortable" @click="toggleAllSort('duty')">
                                            Duty &amp; Cycle <i v-if="allSortBy === 'duty'" class="mdi ms-1" :class="allSortIcon"></i>
                                        </th>
                                        <th v-else>Works at</th>
                                        <th class="sortable" @click="toggleAllSort('status')">
                                            Status <i v-if="allSortBy === 'status'" class="mdi ms-1" :class="allSortIcon"></i>
                                        </th>
                                        <th class="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody v-if="(loadingAll || loadingWorkers) && !allRoster.length">
                                    <tr v-for="n in 6" :key="`ask-${n}`">
                                        <td>
                                            <div class="d-flex align-items-center gap-2">
                                                <SkeletonLoader width="32px" height="32px" custom-radius="50%" />
                                                <div class="d-flex flex-column gap-1">
                                                    <SkeletonLoader type="text" :lines="1" height="10px" width="120px" />
                                                    <SkeletonLoader type="text" :lines="1" height="10px" width="145px" />
                                                </div>
                                            </div>
                                        </td>
                                        <td v-for="c in (canManageCommissions ? 5 : 4)" :key="c"><SkeletonLoader type="text" :lines="1" height="10px" width="85px" /></td>
                                    </tr>
                                </tbody>
                                <tbody v-else>
                                    <tr
                                        v-for="r in filteredAllRoster"
                                        :key="r.key"
                                        class="staff-row"
                                        @click="openRosterRow(r)"
                                    >
                                        <!-- 1. Person + Works at · Phone -->
                                        <td>
                                            <div class="d-flex gap-2 align-items-center">
                                                <div class="avatar-xs flex-shrink-0 position-relative">
                                                    <img
                                                        v-if="r.photoUrl"
                                                        :src="r.photoUrl"
                                                        :alt="r.name"
                                                        class="rounded-circle object-fit-cover w-100 h-100"
                                                    >
                                                    <span
                                                        v-else
                                                        class="avatar-title rounded-circle fw-semibold font-size-11"
                                                        :class="r.role && ROLE_META[r.role] ? ROLE_META[r.role].tint : 'bg-secondary bg-soft text-dark'"
                                                    >{{ initialsOf(r.name) }}</span>
                                                    <span
                                                        v-if="r.summary?.on_shift"
                                                        class="roster-live-dot"
                                                        :title="`On shift now${r.summary.open_shift_branch ? ` at ${r.summary.open_shift_branch}` : ''}`"
                                                    ></span>
                                                </div>
                                                <div class="min-w-0">
                                                    <div class="d-flex align-items-center gap-1 flex-wrap">
                                                        <span class="fw-bold text-dark text-truncate" style="max-width: 195px;">
                                                            {{ r.name }}
                                                            <small v-if="r.isMe" class="text-muted fw-normal">(you)</small>
                                                        </span>
                                                        <span
                                                            v-if="r.hasLogin && r.isProvider"
                                                            class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1 py-0 rounded-1"
                                                            :style="productTagStyle(r.providerActive ? PRODUCT_TAG_TONES.emerald : PRODUCT_TAG_TONES.amber)"
                                                            title="Also serves customers for commissions"
                                                        >
                                                            <Icon icon="ri:tools-line" class="font-size-10" />
                                                            <span>Provider</span>
                                                        </span>
                                                        <span
                                                            v-else-if="!r.hasLogin"
                                                            class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1 py-0 rounded-1"
                                                            :style="productTagStyle(PRODUCT_TAG_TONES.slate)"
                                                        >No login</span>
                                                    </div>
                                                    <span
                                                        class="text-muted font-size-12 text-truncate d-block"
                                                        style="max-width: 245px;"
                                                        :title="`${r.branchText}${r.phone ? ` · ${r.phone}` : ''}`"
                                                    >
                                                        {{ r.branchText }}<template v-if="r.phone"> · {{ r.phone }}</template>
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <!-- 2. Role & Access -->
                                        <td class="text-nowrap">
                                            <template v-if="r.hasLogin">
                                                <div class="fw-medium text-dark">
                                                    <Icon :icon="ROLE_META[r.role]?.icon || 'ri:user-line'" class="me-1 align-middle" />
                                                    <span>{{ r.roleLabel }}</span>
                                                </div>
                                                <small class="text-muted">
                                                    <template v-if="r.job_title"><span class="fw-medium text-dark">{{ r.job_title }}</span> · </template>
                                                    <template v-if="r.membership?.can_use_pin">POS PIN</template>
                                                    <template v-else-if="r.role === 'owner' || r.role === 'manager'">Password login</template>
                                                    <template v-else>No PIN set</template>
                                                </small>
                                            </template>
                                            <template v-else>
                                                <div class="fw-medium text-dark">
                                                    <Icon icon="ri:tools-line" class="me-1 align-middle text-muted" />
                                                    <span>{{ r.worker?.job_title || 'Service staff' }}</span>
                                                </div>
                                                <small class="text-muted">
                                                    {{ r.worker?.services?.length ? `${r.worker.services.length} assigned ${r.worker.services.length === 1 ? 'service' : 'services'}` : 'Standard services' }}
                                                </small>
                                            </template>
                                        </td>

                                        <!-- 3. Needs attention (interactive deep-link pills) -->
                                        <td v-if="canManageCommissions">
                                            <div v-if="r.summary?.flags?.length" class="d-flex flex-wrap gap-1 align-items-center" style="max-width: 270px;">
                                                <button
                                                    v-for="f in r.summary.flags.slice(0, 2)"
                                                    :key="f.key"
                                                    type="button"
                                                    class="btn btn-link p-0 border-0 text-decoration-none roster-flag-btn"
                                                    :title="`${f.detail} — click to open`"
                                                    @click.stop="openRosterSection(r, f.section)"
                                                >
                                                    <span
                                                        class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                                        :style="productTagStyle(flagTone(f.severity))"
                                                    >
                                                        <Icon :icon="flagIcon(f.severity)" class="font-size-12" />
                                                        <span>{{ f.label }}</span>
                                                    </span>
                                                </button>
                                                <button
                                                    v-if="r.summary.flags.length > 2"
                                                    type="button"
                                                    class="btn btn-link p-0 border-0 text-decoration-none roster-flag-btn"
                                                    :title="r.summary.flags.slice(2).map((x) => `${x.label}: ${x.detail}`).join(' | ')"
                                                    @click.stop="openRosterSection(r, r.summary.flags[2].section)"
                                                >
                                                    <span
                                                        class="badge font-size-11 fw-semibold px-2 py-1 rounded-1"
                                                        :style="productTagStyle(PRODUCT_TAG_TONES.slate)"
                                                    >+{{ r.summary.flags.length - 2 }} more</span>
                                                </button>
                                            </div>
                                            <span
                                                v-else-if="r.summary && r.isActive"
                                                class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                                :style="productTagStyle(PRODUCT_TAG_TONES.emerald)"
                                            >
                                                <Icon icon="ri:checkbox-circle-line" class="font-size-12" />
                                                <span>All clear</span>
                                            </span>
                                            <span v-else class="text-muted font-size-12">—</span>
                                        </td>

                                        <!-- 4. Duty & Cycle -->
                                        <td v-if="canManageCommissions" class="text-nowrap">
                                            <div v-if="r.summary?.on_shift" class="d-flex align-items-center gap-1 fw-semibold text-success font-size-12">
                                                <span class="live-inline-dot"></span>
                                                <span>On shift</span>
                                                <span v-if="r.summary.open_shift_branch" class="text-muted fw-normal">· {{ r.summary.open_shift_branch }}</span>
                                            </div>
                                            <div v-else-if="r.summary?.last_activity_at || r.membership?.last_seen_at" class="text-dark font-size-12">
                                                Active {{ smartDate(r.summary?.last_activity_at || r.membership?.last_seen_at) }}
                                            </div>
                                            <div v-else class="text-muted font-size-12">No activity yet</div>

                                            <small class="text-muted d-block mt-0">
                                                <template v-if="(r.summary?.sales_total_kes || 0) > 0 && (r.summary?.cycle_commission_kes || 0) > 0">
                                                    Sales {{ formatKES(r.summary.sales_total_kes, { showDecimals: false }) }} · Comm {{ formatKES(r.summary.cycle_commission_kes, { showDecimals: false }) }}
                                                </template>
                                                <template v-else-if="(r.summary?.sales_total_kes || 0) > 0 || (r.summary?.receipts_count || 0) > 0">
                                                    Sales {{ formatKES(r.summary?.sales_total_kes || 0, { showDecimals: false }) }} ({{ r.summary?.receipts_count || 0 }})
                                                </template>
                                                <template v-else-if="(r.summary?.cycle_jobs_count || 0) > 0 || (r.summary?.cycle_commission_kes || 0) > 0">
                                                    {{ r.summary?.cycle_jobs_count || 0 }} {{ r.summary?.cycle_jobs_count === 1 ? 'job' : 'jobs' }} · {{ formatKES(r.summary?.cycle_commission_kes || 0, { showDecimals: false }) }} comm
                                                </template>
                                                <template v-else-if="r.hasLogin">No sales (30d)</template>
                                                <template v-else>No jobs this cycle</template>
                                            </small>
                                        </td>
                                        <td v-else class="text-truncate" style="max-width: 170px;" :title="r.branchText">{{ r.branchText }}</td>

                                        <!-- 5. Status -->
                                        <td>
                                            <span
                                                class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                                :style="productTagStyle(r.statusTag)"
                                            >
                                                <Icon :icon="r.statusTag.icon" class="font-size-12" />
                                                <span>{{ r.statusTag.label }}</span>
                                            </span>
                                            <small v-if="r.hasLogin && r.isProvider && !r.providerActive && r.isActive" class="d-block text-muted font-size-11 mt-1">
                                                Provider paused
                                            </small>
                                        </td>

                                        <!-- 6. Actions -->
                                        <td class="text-end" @click.stop>
                                            <RowActionsMenu
                                                :sections="allMenuSections(r)"
                                                :label="`More actions for ${r.name}`"
                                                @select="onAllMenuAction(r, $event)"
                                            />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Mobile cards for unified roster -->
                        <div class="d-md-none">
                            <template v-if="(loadingAll || loadingWorkers) && !allRoster.length">
                                <div v-for="n in 4" :key="`askc-${n}`" class="p-3 border-bottom"><SkeletonLoader type="text" :lines="2" height="12px" /></div>
                            </template>
                            <div
                                v-for="r in filteredAllRoster"
                                :key="`ac-${r.key}`"
                                class="staff-card"
                                @click="openRosterRow(r)"
                            >
                                <div class="avatar-sm flex-shrink-0 position-relative">
                                    <img
                                        v-if="r.photoUrl"
                                        :src="r.photoUrl"
                                        :alt="r.name"
                                        class="rounded-circle object-fit-cover w-100 h-100"
                                    >
                                    <span
                                        v-else
                                        class="avatar-title rounded-circle fw-semibold"
                                        :class="r.role && ROLE_META[r.role] ? ROLE_META[r.role].tint : 'bg-secondary bg-soft text-dark'"
                                    >{{ initialsOf(r.name) }}</span>
                                    <span v-if="r.summary?.on_shift" class="roster-live-dot" title="On shift now"></span>
                                </div>
                                <div class="flex-grow-1 min-w-0">
                                    <div class="d-flex align-items-center gap-2">
                                        <span class="fw-bold text-dark text-truncate">{{ r.name }}</span>
                                        <span
                                            class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-0 rounded-1 ms-auto flex-shrink-0"
                                            :style="productTagStyle(r.statusTag)"
                                        >{{ r.statusTag.label }}</span>
                                    </div>
                                    <div class="d-flex flex-wrap gap-1 my-1">
                                        <span
                                            v-if="r.hasLogin"
                                            class="badge font-size-10 fw-semibold px-1 py-0 rounded-1"
                                            :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
                                        >{{ r.roleLabel }}<template v-if="r.job_title"> ({{ r.job_title }})</template></span>
                                        <span
                                            v-if="!r.hasLogin"
                                            class="badge font-size-10 fw-semibold px-1 py-0 rounded-1"
                                            :style="productTagStyle(PRODUCT_TAG_TONES.slate)"
                                        >{{ r.worker?.job_title || 'Provider' }} · No login</span>
                                        <span
                                            v-if="r.summary?.on_shift"
                                            class="badge font-size-10 fw-semibold px-1 py-0 rounded-1"
                                            :style="productTagStyle(PRODUCT_TAG_TONES.emerald)"
                                        >On shift</span>
                                        <button
                                            v-for="f in (r.summary?.flags || []).slice(0, 2)"
                                            :key="`mf-${f.key}`"
                                            type="button"
                                            class="btn btn-link p-0 border-0 text-decoration-none"
                                            @click.stop="openRosterSection(r, f.section)"
                                        >
                                            <span
                                                class="badge font-size-10 fw-semibold px-1 py-0 rounded-1"
                                                :style="productTagStyle(flagTone(f.severity))"
                                            >{{ f.label }}</span>
                                        </button>
                                    </div>
                                    <small class="d-block text-muted text-truncate">
                                        {{ r.branchText }}<template v-if="r.phone"> · {{ r.phone }}</template>
                                        <template v-if="(r.summary?.sales_total_kes || 0) > 0"> · {{ formatKES(r.summary.sales_total_kes, { showDecimals: false }) }}</template>
                                        <template v-else-if="(r.summary?.cycle_commission_kes || 0) > 0"> · {{ formatKES(r.summary.cycle_commission_kes, { showDecimals: false }) }} comm</template>
                                    </small>
                                </div>
                                <RowActionsMenu
                                    :sections="allMenuSections(r)"
                                    :label="`More actions for ${r.name}`"
                                    @select="onAllMenuAction(r, $event)"
                                />
                            </div>
                        </div>
                    </template>
                </div>
            </div>
            </template>

            <!-- ================= TAB 2: System Logins (Paginated Account View) ================= -->
            <div v-else-if="tab === 'staff'" class="card flat-card">
                <div class="card-body border-bottom">
                    <div class="d-flex gap-2 gap-md-3 align-items-center">
                        <div>
                            <button
                                type="button"
                                class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle"
                                @click="reload()"
                            >
                                <span class="avatar-title bg-transparent text-reset">
                                    <Icon title="Refresh the staff list" icon="boxicons:refresh-ccw" class="fs-4" />
                                </span>
                            </button>
                        </div>

                        <div class="flex-grow-1" style="min-width: 0;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form class="input-group bg-light rounded pb-0 flex-nowrap" @submit.prevent="reload()">
                                        <div class="flex-grow-1">
                                            <input
                                                v-model="searchQuery"
                                                style="border-radius: 0px; padding-right: 35px;"
                                                type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search by name, phone, email or role (e.g. Barber)..."
                                                spellcheck="false"
                                                aria-label="Search staff"
                                                @input="onSearch"
                                            >
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i
                                                v-if="searchQuery != ''"
                                                title="Clear search"
                                                style="right: 15px; left: unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="searchQuery = ''; reload();"
                                            ></i>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <div class="position-relative d-flex d-lg-none">
                            <button
                                type="button"
                                title="Filter the staff list"
                                class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                                data-bs-toggle="dropdown"
                                data-bs-auto-close="outside"
                                aria-expanded="false"
                            >
                                <span class="avatar-title bg-transparent text-reset"><i class="mdi mdi-filter-variant fs-4"></i></span>
                                <span v-if="staffTypeFilter || roleFilter || statusFilter" class="filter-dot"></span>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 245px;">
                                <h6 class="dropdown-header">Account type</h6>
                                <a v-for="t in staffTypeOptions" :key="`m-st-${t.key}`" href="javascript:void(0);" class="dropdown-item"
                                    :class="{ active: staffTypeFilter === t.key }" @click="staffTypeFilter = t.key">{{ t.label }}</a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Role</h6>
                                <a href="javascript:void(0);" class="dropdown-item"
                                    :class="{ active: roleFilter === '' }" @click="setRole('')">All roles</a>
                                <a v-for="r in roleSystemOptions" :key="`m-r-${r.key}`" href="javascript:void(0);" class="dropdown-item"
                                    :class="{ active: roleFilter === r.key }" @click="setRole(r.key)">{{ r.label }}</a>
                                <template v-if="staffJobRoleOptions.length">
                                    <div class="dropdown-divider"></div>
                                    <h6 class="dropdown-header">Job roles (e.g. Barber)</h6>
                                    <a v-for="r in staffJobRoleOptions" :key="`m-sjt-${r.key}`" href="javascript:void(0);" class="dropdown-item"
                                        :class="{ active: roleFilter === r.key }" @click="setRole(r.key)">{{ r.label }} ({{ r.count }})</a>
                                </template>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Status</h6>
                                <a v-for="s in statusOptions" :key="`m-s-${s.key}`" href="javascript:void(0);" class="dropdown-item"
                                    :class="{ active: statusFilter === s.key }" @click="setStatus(s.key)">{{ s.label }}</a>
                            </div>
                        </div>

                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="staffTypeFilter ? 'btn-soft-primary' : 'btn-light'"
                                type="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:user-settings-line" class="fs-4" />
                                <span>{{ staffTypeOptions.find((t) => t.key === staffTypeFilter)?.shortLabel || 'Account type' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 245px;">
                                <a v-for="t in staffTypeOptions" :key="t.key" href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: staffTypeFilter === t.key }"
                                    @click="pickStaffType(t.key, $event)">
                                    <Icon :icon="t.icon" class="fs-5 flex-shrink-0" />
                                    <span>{{ t.label }}</span>
                                    <span class="ms-auto text-muted small">{{ t.count }}</span>
                                </a>
                            </div>
                        </div>

                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="roleFilter ? 'btn-soft-primary' : 'btn-light'"
                                type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                <Icon :icon="staffRoleButtonIcon" class="fs-4" />
                                <span>{{ staffRoleButtonLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu p-2" style="min-width: 235px; max-height: 360px; overflow-y: auto;">
                                <a href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: roleFilter === '' }"
                                    @click="setRole('', $event)">
                                    <span>All roles</span>
                                    <span v-if="counts?.total != null" class="ms-auto small opacity-75">{{ counts.total }}</span>
                                </a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header px-2">Job roles</h6>
                                <a v-for="r in staffJobRoleOptions" :key="`sjt-${r.key}`" href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: roleFilter === r.key }"
                                    @click="setRole(r.key, $event)">
                                    <Icon icon="ri:briefcase-4-line" class="fs-5 flex-shrink-0" />
                                    <span>{{ r.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ r.count }}</span>
                                </a>
                                <span v-if="!staffJobRoleOptions.length" class="dropdown-item-text small text-muted px-2 py-1">
                                    No job titles yet (e.g. Barber)
                                </span>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header px-2">System access roles</h6>
                                <a v-for="r in roleSystemOptions" :key="r.key" href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2" :class="{ active: roleFilter === r.key }" @click="setRole(r.key, $event)">
                                    <Icon :icon="r.icon || 'ri:user-line'" class="fs-5 flex-shrink-0" />
                                    <span>{{ r.label }}</span>
                                    <span v-if="r.count != null" class="ms-auto small opacity-75">{{ r.count }}</span>
                                </a>
                            </div>
                        </div>

                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="statusFilter ? 'btn-soft-primary' : 'btn-light'"
                                type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                <i class="mdi mdi-toggle-switch-outline fs-4"></i>
                                <span>{{ statusFilter ? (statusFilter === 'suspended' ? 'Deactivated' : statusMeta(statusFilter).label) : 'Status' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu p-2" style="min-width: 185px;">
                                <a v-for="s in statusOptions" :key="s.key" href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2" :class="{ active: statusFilter === s.key }" @click="setStatus(s.key, $event)">
                                    {{ s.label }}
                                    <span v-if="s.count != null" class="ms-auto text-muted small">{{ s.count }}</span>
                                </a>
                            </div>
                        </div>

                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button title="Choose the columns to show" class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2"
                                type="button" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                                <i class="mdi mdi-format-columns fs-4"></i>
                                <span>Columns</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-3" style="min-width: 200px;">
                                <div v-for="column in allColumns" :key="column.key" class="form-check mb-3">
                                    <input class="form-check-input" type="checkbox" :id="`col-${column.key}`" v-model="column.visible" />
                                    <label class="form-check-label" :for="`col-${column.key}`">{{ column.label }}</label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card-body py-2 border-bottom d-flex flex-wrap align-items-center gap-2 font-size-13">
                    <div v-if="loading && !staff.length"><SkeletonLoader type="text" :lines="1" height="10px" width="150px" /></div>
                    <span v-else class="text-muted">Showing <span class="fw-bold text-black">{{ displayedStaff.length }}</span> of <span class="fw-bold text-black">{{ total }}</span> {{ total === 1 ? 'account' : 'accounts' }}</span>
                    <template v-if="chips.length">
                        <span class="text-muted">· Filters in use:</span>
                        <span v-for="c in chips" :key="c.key"
                            class="badge rounded-pill bg-primary bg-soft text-primary font-size-12 fw-medium px-2 py-1 d-inline-flex align-items-center gap-1">
                            {{ c.label }}
                            <a href="javascript:void(0);" class="text-primary" :title="`Remove ${c.label}`" @click="c.clear()"><i class="mdi mdi-close"></i></a>
                        </span>
                        <a v-if="chips.length > 1" href="javascript:void(0);" class="ms-1" @click="clearAll">Clear all</a>
                    </template>
                </div>

                <div class="card-body p-0" style="min-height: 55vh;">
                    <div v-if="!loading && !displayedStaff.length" class="text-center p-5">
                        <Icon icon="ri:team-line" class="text-black opacity-25" style="font-size: 120px;" />
                        <h4 class="fw-bold text-dark mb-2">{{ hasFilters ? 'Nobody matches' : 'Just you so far' }}</h4>
                        <p class="text-muted mb-3">{{ hasFilters ? 'No login accounts match your search or filters.' : 'Add your managers, cashiers and waiters so each sale is recorded against the person who made it.' }}</p>
                        <button v-if="hasFilters" type="button" class="btn btn-white border" @click="clearAll">Clear filters</button>
                        <router-link v-else to="/staff/add" class="btn btn-primary">Add Staff</router-link>
                    </div>

                    <template v-else>
                        <div class="table-responsive d-none d-md-block">
                            <table class="table verticle-middle table-hover mb-0">
                                <thead class="table-light text-nowrap">
                                    <tr>
                                        <th class="sortable" @click="sort('name')">Person <i v-if="sortBy === 'name'" class="mdi ms-1" :class="sortIcon"></i></th>
                                        <th v-if="col('role')" class="sortable" @click="sort('role')">Role <i v-if="sortBy === 'role'" class="mdi ms-1" :class="sortIcon"></i></th>
                                        <th v-if="col('branches')">Works at</th>
                                        <th v-if="col('phone')">Phone</th>
                                        <th v-if="col('signin')">Signs in with</th>
                                        <th v-if="col('status')" class="sortable" @click="sort('status')">Status <i v-if="sortBy === 'status'" class="mdi ms-1" :class="sortIcon"></i></th>
                                        <th v-if="col('joined')" class="sortable" @click="sort('joined')">Joined <i v-if="sortBy === 'joined'" class="mdi ms-1" :class="sortIcon"></i></th>
                                        <th v-if="col('lastSeen')" class="sortable" @click="sort('last_seen')">Last seen <i v-if="sortBy === 'last_seen'" class="mdi ms-1" :class="sortIcon"></i></th>
                                        <th class="text-end">Actions</th>
                                    </tr>
                                </thead>

                                <tbody v-if="!(loading && page === 1)">
                                    <tr v-for="p in displayedStaff" :key="p.id" class="staff-row" @click="openPerson(p)">
                                        <td>
                                            <div class="d-flex gap-2 align-items-center">
                                                <div class="avatar-xs flex-shrink-0">
                                                    <img v-if="p.profile_photo_url" :src="p.profile_photo_url" :alt="p.name" class="rounded-circle object-fit-cover w-100 h-100" />
                                                    <span v-else class="avatar-title rounded-circle fw-semibold font-size-11" :class="ROLE_META[p.role]?.tint || 'bg-light text-muted'">{{ initialsOf(p.name) }}</span>
                                                </div>
                                                <div class="min-w-0">
                                                    <div class="d-flex align-items-center gap-1 flex-wrap">
                                                        <span class="fw-bold text-dark text-truncate">{{ p.name }} <small v-if="isMe(p)" class="text-muted fw-normal">(you)</small></span>
                                                        <span
                                                            v-if="workerByUserId[p.user_id]"
                                                            class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1 py-0 rounded-1"
                                                            :style="productTagStyle(workerByUserId[p.user_id].is_active ? PRODUCT_TAG_TONES.emerald : PRODUCT_TAG_TONES.amber)"
                                                        >
                                                            <Icon icon="ri:tools-line" class="font-size-10" />
                                                            <span>{{ workerByUserId[p.user_id].is_active ? 'Provider' : 'Provider off' }}</span>
                                                        </span>
                                                        <span
                                                            v-if="canManageCommissions && p.roster_summary?.flags?.length"
                                                            class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1 py-0 rounded-1"
                                                            :style="productTagStyle(flagTone(p.roster_summary.flags[0].severity))"
                                                            :title="p.roster_summary.flags.map((f) => f.label).join(' · ')"
                                                        >
                                                            <Icon :icon="flagIcon(p.roster_summary.flags[0].severity)" class="font-size-10" />
                                                            <span>{{ p.roster_summary.flags[0].label }}<template v-if="p.roster_summary.flags.length > 1"> +{{ p.roster_summary.flags.length - 1 }}</template></span>
                                                        </span>
                                                    </div>
                                                    <span class="text-muted font-size-12 text-truncate d-block">{{ p.email || '—' }}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td v-if="col('role')" class="text-nowrap">
                                            <div><Icon :icon="ROLE_META[p.role]?.icon" class="me-1 align-middle" /> {{ p.role_label || roleLabel(p.role) }}</div>
                                            <small v-if="p.job_title || workerByUserId[p.user_id]?.job_title" class="text-muted">
                                                {{ p.job_title || workerByUserId[p.user_id]?.job_title }}
                                            </small>
                                        </td>
                                        <td v-if="col('branches')" class="text-truncate" style="max-width: 200px;" :title="branchNames(p.branch_scope, branches)">{{ branchNames(p.branch_scope, branches) }}</td>
                                        <td v-if="col('phone')" class="text-nowrap">{{ p.phone }}</td>
                                        <td v-if="col('signin')" class="text-nowrap">
                                            <span v-if="p.can_use_pin"><Icon icon="ri:lock-password-line" class="me-1 align-middle" />PIN</span>
                                            <span v-else-if="p.role === 'owner' || p.role === 'manager'"><Icon icon="ri:key-2-line" class="me-1 align-middle" />Password</span>
                                            <span v-else class="text-muted">No PIN yet</span>
                                        </td>
                                        <td v-if="col('status')">
                                            <span class="badge rounded-pill font-size-12 px-2" :class="statusMeta(p.membership_status).cls">{{ p.membership_status === 'suspended' ? 'Deactivated' : (p.membership_status_label || statusMeta(p.membership_status).label) }}</span>
                                        </td>
                                        <td v-if="col('joined')" class="text-nowrap" :title="p.joined_at ? formatDateTime(p.joined_at) : ''">{{ p.joined_at ? smartDate(p.joined_at) : '—' }}</td>
                                        <td v-if="col('lastSeen')" class="text-nowrap" :title="p.last_seen_at ? formatDateTime(p.last_seen_at) : ''">{{ p.last_seen_at ? smartDate(p.last_seen_at) : 'Never' }}</td>
                                        <td class="text-end" @click.stop>
                                            <RowActionsMenu
                                                :sections="staffMenuSections(p)"
                                                :label="`More actions for ${p.name}`"
                                                @select="onStaffMenuAction(p, $event)"
                                            />
                                        </td>
                                    </tr>
                                </tbody>

                                <tbody v-if="loading">
                                    <tr v-for="n in (page === 1 ? 6 : 2)" :key="`sk-${n}`">
                                        <td>
                                            <div class="d-flex align-items-center gap-2">
                                                <SkeletonLoader width="32px" height="32px" />
                                                <div class="d-flex flex-column gap-1"><SkeletonLoader type="text" :lines="1" height="10px" width="120px" /><SkeletonLoader type="text" :lines="1" height="10px" width="90px" /></div>
                                            </div>
                                        </td>
                                        <td v-for="c in visibleCount" :key="c"><SkeletonLoader type="text" :lines="1" height="10px" width="70px" /></td>
                                        <td></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div class="d-md-none">
                            <template v-if="loading && page === 1">
                                <div v-for="n in 4" :key="`skc-${n}`" class="p-3 border-bottom"><SkeletonLoader type="text" :lines="2" height="12px" /></div>
                            </template>
                            <div v-for="p in displayedStaff" :key="`c-${p.id}`" class="staff-card" @click="openPerson(p)">
                                <div class="avatar-sm flex-shrink-0">
                                    <img v-if="p.profile_photo_url" :src="p.profile_photo_url" :alt="p.name" class="rounded-circle object-fit-cover w-100 h-100" />
                                    <span v-else class="avatar-title rounded-circle fw-semibold" :class="ROLE_META[p.role]?.tint || 'bg-light text-muted'">{{ initialsOf(p.name) }}</span>
                                </div>
                                <div class="flex-grow-1 min-w-0">
                                    <div class="d-flex align-items-center gap-2">
                                        <span class="fw-bold text-dark text-truncate">{{ p.name }}</span>
                                        <span class="badge rounded-pill font-size-11 px-2 ms-auto flex-shrink-0" :class="statusMeta(p.membership_status).cls">{{ p.membership_status === 'suspended' ? 'Deactivated' : statusMeta(p.membership_status).label }}</span>
                                    </div>
                                    <small class="d-block text-muted text-truncate">
                                        {{ p.role_label || roleLabel(p.role) }}<template v-if="p.job_title || workerByUserId[p.user_id]?.job_title"> · {{ p.job_title || workerByUserId[p.user_id]?.job_title }}</template> · {{ branchNames(p.branch_scope, branches) }}
                                    </small>
                                    <small class="d-block text-muted">{{ p.phone }} · {{ p.last_seen_at ? `seen ${smartDate(p.last_seen_at)}` : 'never signed in' }}</small>
                                </div>
                                <RowActionsMenu
                                    :sections="staffMenuSections(p)"
                                    :label="`More actions for ${p.name}`"
                                    @select="onStaffMenuAction(p, $event)"
                                />
                            </div>
                        </div>

                        <div class="p-3 text-center">
                            <button v-if="hasMore" class="btn btn-primary" :disabled="loading" @click="loadMore">Load more</button>
                            <p v-else-if="staff.length" class="text-muted mb-0 small"><i class="bx bx-check-circle text-success me-1"></i>Showing all {{ total }} {{ total === 1 ? 'account' : 'accounts' }}</p>
                        </div>
                    </template>
                </div>
            </div>

            <!-- ================= TAB 3: Service Providers ================= -->
            <div v-else-if="tab === 'workers'" class="card flat-card">
                <div class="card-body border-bottom">
                    <div class="d-flex gap-2 gap-md-3 align-items-center">
                        <button @click="getWorkers()" type="button" title="Refresh service providers"
                            class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0">
                            <span class="avatar-title bg-transparent text-reset">
                                <Icon icon="boxicons:refresh-ccw" class="fs-4" />
                            </span>
                        </button>

                        <div class="flex-grow-1" style="min-width: 0;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form @submit.prevent="getWorkers()" class="input-group bg-light rounded pb-0 flex-nowrap">
                                        <div class="flex-grow-1">
                                            <input
                                                v-model="workerSearch"
                                                style="border-radius: 0px; padding-right: 35px;"
                                                type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search service providers by name, phone or specialty..."
                                                spellcheck="false"
                                            >
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i
                                                v-if="workerSearch !== ''"
                                                title="Clear"
                                                style="right: 15px; left: unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="workerSearch = ''"
                                            ></i>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <!-- Mobile combined filter trigger -->
                        <div class="position-relative d-flex d-lg-none">
                            <button
                                type="button"
                                title="Filter service providers"
                                class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                                data-bs-toggle="dropdown"
                                data-bs-auto-close="outside"
                                aria-expanded="false"
                            >
                                <span class="avatar-title bg-transparent text-reset"><i class="mdi mdi-filter-variant fs-4"></i></span>
                                <span v-if="workerTypeFilter || workerRoleFilter || workerStatusFilter !== 'active'" class="filter-dot"></span>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 255px; max-height: 70vh; overflow-y: auto;">
                                <h6 class="dropdown-header">Account type</h6>
                                <a
                                    v-for="t in workerTypeOptions"
                                    :key="`mw-t-${t.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: workerTypeFilter === t.key }"
                                    @click="pickWorkerFilter('type', t.key)"
                                >{{ t.label }} ({{ t.count }})</a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Role</h6>
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: workerRoleFilter === '' }"
                                    @click="pickWorkerFilter('role', '')"
                                >All roles ({{ workers.length }})</a>
                                <template v-if="workerJobRoleOptions.length">
                                    <div class="dropdown-divider"></div>
                                    <h6 class="dropdown-header">Job roles (e.g. Barber)</h6>
                                    <a
                                        v-for="r in workerJobRoleOptions"
                                        :key="`mw-jt-${r.key}`"
                                        href="javascript:void(0);"
                                        class="dropdown-item"
                                        :class="{ active: workerRoleFilter === r.key }"
                                        @click="pickWorkerFilter('role', r.key)"
                                    >{{ r.label }} ({{ r.count }})</a>
                                </template>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Access role</h6>
                                <a
                                    v-for="r in workerSystemRoleOptions"
                                    :key="`mw-r-${r.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: workerRoleFilter === r.key }"
                                    @click="pickWorkerFilter('role', r.key)"
                                >{{ r.label }} ({{ r.count }})</a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Status</h6>
                                <a
                                    v-for="s in workerStatusOptions"
                                    :key="`mw-s-${s.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item"
                                    :class="{ active: workerStatusFilter === s.key }"
                                    @click="pickWorkerFilter('status', s.key)"
                                >{{ s.label }}</a>
                            </div>
                        </div>

                        <!-- Desktop: Account type filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="workerTypeFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon icon="ri:user-settings-line" class="fs-4" />
                                <span>{{ workerTypeOptions.find((t) => t.key === workerTypeFilter)?.shortLabel || 'Account type' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 260px;">
                                <a
                                    v-for="t in workerTypeOptions"
                                    :key="`w-t-${t.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: workerTypeFilter === t.key }"
                                    @click="pickWorkerFilter('type', t.key, $event)"
                                >
                                    <Icon :icon="t.icon" class="fs-5 flex-shrink-0" />
                                    <span>{{ t.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ t.count }}</span>
                                </a>
                            </div>
                        </div>

                        <!-- Desktop: Role filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                type="button"
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="workerRoleFilter ? 'btn-soft-primary' : 'btn-light'"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <Icon :icon="workerRoleButtonIcon" class="fs-4" />
                                <span>{{ workerRoleButtonLabel }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 240px; max-height: 360px; overflow-y: auto;">
                                <a
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: workerRoleFilter === '' }"
                                    @click="pickWorkerFilter('role', '', $event)"
                                >
                                    <span>All roles</span>
                                    <span class="ms-auto small opacity-75">{{ workers.length }}</span>
                                </a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header px-2">Job roles</h6>
                                <a
                                    v-for="r in workerJobRoleOptions"
                                    :key="`w-jt-${r.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: workerRoleFilter === r.key }"
                                    @click="pickWorkerFilter('role', r.key, $event)"
                                >
                                    <Icon icon="ri:briefcase-4-line" class="fs-5 flex-shrink-0" />
                                    <span>{{ r.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ r.count }}</span>
                                </a>
                                <span v-if="!workerJobRoleOptions.length" class="dropdown-item-text small text-muted px-2 py-1">
                                    No job titles yet (e.g. Barber)
                                </span>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header px-2">Account &amp; access role</h6>
                                <a
                                    v-for="r in workerSystemRoleOptions"
                                    :key="`w-r-${r.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: workerRoleFilter === r.key }"
                                    @click="pickWorkerFilter('role', r.key, $event)"
                                >
                                    <Icon :icon="r.icon || 'ri:user-line'" class="fs-5 flex-shrink-0" />
                                    <span>{{ r.label }}</span>
                                    <span class="ms-auto small opacity-75">{{ r.count }}</span>
                                </a>
                            </div>
                        </div>

                        <!-- Desktop: Status filter -->
                        <div class="dropdown position-relative d-none d-lg-flex">
                            <button
                                class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                                :class="workerStatusFilter !== 'active' ? 'btn-soft-primary' : 'btn-light'"
                                type="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <i class="mdi mdi-toggle-switch-outline fs-4"></i>
                                <span>{{ workerStatusOptions.find((s) => s.key === workerStatusFilter)?.label || 'Status' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 175px;">
                                <a
                                    v-for="s in workerStatusOptions"
                                    :key="`w-s-${s.key}`"
                                    href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2 rounded py-2"
                                    :class="{ active: workerStatusFilter === s.key }"
                                    @click="pickWorkerFilter('status', s.key, $event)"
                                >
                                    <span>{{ s.label }}</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card-body p-0" style="min-height: 45vh;">
                    <div class="px-3 py-2 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-13">
                        <div class="d-flex flex-wrap align-items-center gap-2">
                            <span class="text-muted">
                                Showing <span class="fw-bold text-dark">{{ filteredWorkers.length }}</span>
                                {{ filteredWorkers.length === 1 ? 'service provider' : 'service providers' }}
                                <template v-if="!showLoginProviders"> · no-login only (unlimited on every plan)</template>
                                <template v-else> · including staff with logins</template>
                            </span>

                            <template v-if="workerChips.length">
                                <span class="text-muted">· Filters:</span>
                                <span
                                    v-for="c in workerChips"
                                    :key="c.key"
                                    class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                                    :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
                                >
                                    <span>{{ c.label }}</span>
                                    <a
                                        href="javascript:void(0);"
                                        class="d-inline-flex align-items-center"
                                        :style="{ color: PRODUCT_TAG_TONES.blue.color }"
                                        :title="`Remove ${c.label}`"
                                        @click="c.clear()"
                                    ><i class="mdi mdi-close"></i></a>
                                </span>
                                <a v-if="workerChips.length > 1" href="javascript:void(0);" class="font-size-12" @click="clearWorkerFilters">Clear all</a>
                            </template>
                        </div>

                        <div class="d-flex flex-wrap align-items-center gap-3">
                            <div class="form-check mb-0 d-flex align-items-center gap-2">
                                <input
                                    id="showLoginWorkers"
                                    :checked="showLoginProviders"
                                    class="form-check-input mt-0 cursor-pointer"
                                    type="checkbox"
                                    @change="onToggleLoginProviders($event.target.checked)"
                                >
                                <label class="form-check-label font-size-13 text-dark fw-medium mb-0 cursor-pointer" for="showLoginWorkers">
                                    Include staff with logins
                                </label>
                            </div>
                            <router-link to="/staff/add?mode=worker" class="fw-semibold text-primary text-decoration-none">
                                + Add service provider (no login)
                            </router-link>
                        </div>
                    </div>

                    <!-- Desktop table -->
                    <div class="d-none d-md-block table-responsive">
                        <table class="table table-hover align-middle mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th>Provider</th>
                                    <th>Account &amp; Role</th>
                                    <th>Phone</th>
                                    <th>Home branch</th>
                                    <th>Services &amp; cuts</th>
                                    <th>Status</th>
                                    <th class="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template v-if="loadingWorkers">
                                    <tr v-for="n in 4" :key="`wsk-${n}`">
                                        <td v-for="c in 7" :key="c"><SkeletonLoader type="text" :lines="1" height="10px" width="80px" /></td>
                                    </tr>
                                </template>
                                <tr v-else-if="!filteredWorkers.length">
                                    <td colspan="7" class="text-center py-5">
                                        <div class="text-muted mb-2">
                                            {{ workers.length ? 'No service providers match your current search or filters.' : 'No service providers added yet.' }}
                                        </div>
                                        <button
                                            v-if="workerChips.length || workerSearch.trim()"
                                            type="button"
                                            class="btn btn-sm btn-white border me-2"
                                            @click="clearWorkerFilters"
                                        >Clear filters</button>
                                        <router-link to="/staff/add?mode=worker" class="btn btn-sm btn-primary">
                                            <Icon icon="ri:add-line" class="me-1" /> Add service provider (no login)
                                        </router-link>
                                    </td>
                                </tr>
                                <tr v-else v-for="w in filteredWorkers" :key="w.id" class="staff-row" @click="openWorkerDrawer(w)">
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <div class="avatar-xs flex-shrink-0">
                                                <img v-if="w.profile_photo_url" :src="w.profile_photo_url" :alt="w.name" class="rounded-circle object-fit-cover w-100 h-100" />
                                                <span v-else class="avatar-title rounded-circle bg-secondary bg-soft text-dark font-size-12 fw-semibold">
                                                    {{ initialsOf(w.name) }}
                                                </span>
                                            </div>
                                            <div class="min-w-0">
                                                <div class="d-flex align-items-center gap-1 flex-wrap">
                                                    <span class="fw-semibold text-dark text-truncate">{{ w.name }}</span>
                                                    <span
                                                        v-if="canManageCommissions && w.roster_summary?.flags?.length"
                                                        class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-1 py-0 rounded-1"
                                                        :style="productTagStyle(flagTone(w.roster_summary.flags[0].severity))"
                                                        :title="w.roster_summary.flags.map((f) => f.label).join(' · ')"
                                                    >
                                                        <Icon :icon="flagIcon(w.roster_summary.flags[0].severity)" class="font-size-10" />
                                                        <span>{{ w.roster_summary.flags[0].label }}</span>
                                                    </span>
                                                </div>
                                                <div class="font-size-12 text-muted text-truncate">{{ w.job_title || 'Service staff' }}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="d-flex flex-wrap align-items-center gap-1">
                                            <span
                                                class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                                :style="productTagStyle(w.is_login ? PRODUCT_TAG_TONES.blue : PRODUCT_TAG_TONES.slate)"
                                            >
                                                <Icon :icon="w.is_login ? 'ri:shield-user-line' : 'ri:lock-unlock-line'" class="font-size-12" />
                                                <span>{{ workerRoleText(w) }}</span>
                                            </span>
                                        </div>
                                    </td>
                                    <td class="text-nowrap">{{ w.phone || '—' }}</td>
                                    <td>{{ w.branch?.name || 'Any branch' }}</td>
                                    <td>
                                        <div v-if="w.services?.length" class="d-flex flex-wrap gap-1">
                                            <span v-for="s in w.services.slice(0, 3)" :key="s.product_id" class="svc-chip">
                                                {{ s.name }}
                                                <template v-if="s.commission?.value != null">
                                                    · {{ s.commission.type === 'percent' ? `${s.commission.value}%` : `KSh ${Number(s.commission.value).toLocaleString('en-KE')}` }}
                                                </template>
                                            </span>
                                            <span v-if="w.services.length > 3" class="svc-chip">+{{ w.services.length - 3 }} more</span>
                                        </div>
                                        <span v-else class="text-muted font-size-12">Standard services</span>
                                    </td>
                                    <td>
                                        <span class="worker-tag" :class="w.is_active ? 'is-active' : 'is-inactive'">
                                            {{ w.is_active ? 'Active' : 'Deactivated' }}
                                        </span>
                                    </td>
                                    <td class="text-end text-nowrap" @click.stop>
                                        <RowActionsMenu
                                            :sections="workerMenuSections(w)"
                                            :label="`More actions for ${w.name}`"
                                            @select="onWorkerMenuAction(w, $event)"
                                        />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Mobile cards -->
                    <div class="d-md-none">
                        <template v-if="loadingWorkers">
                            <div v-for="n in 3" :key="`wmc-${n}`" class="p-3 border-bottom">
                                <SkeletonLoader type="text" :lines="2" height="12px" />
                            </div>
                        </template>
                        <div v-else-if="!filteredWorkers.length" class="text-center p-4">
                            <p class="text-muted mb-2">
                                {{ workers.length ? 'No service providers match your filter.' : 'No service providers added yet.' }}
                            </p>
                            <router-link to="/staff/add?mode=worker" class="btn btn-sm btn-primary">Add service provider</router-link>
                        </div>
                        <div v-else v-for="w in filteredWorkers" :key="`wm-${w.id}`" class="staff-card" @click="openWorkerDrawer(w)">
                            <div class="avatar-xs flex-shrink-0">
                                <img v-if="w.profile_photo_url" :src="w.profile_photo_url" :alt="w.name" class="rounded-circle object-fit-cover w-100 h-100" />
                                <span v-else class="avatar-title rounded-circle bg-secondary bg-soft text-dark font-size-12 fw-semibold">
                                    {{ initialsOf(w.name) }}
                                </span>
                            </div>
                            <div class="flex-grow-1 min-w-0">
                                <div class="d-flex align-items-center gap-2">
                                    <span class="fw-semibold text-dark text-truncate">{{ w.name }}</span>
                                    <span class="worker-tag ms-auto flex-shrink-0" :class="w.is_active ? 'is-active' : 'is-inactive'">
                                        {{ w.is_active ? 'Active' : 'Deactivated' }}
                                    </span>
                                </div>
                                <div class="d-flex flex-wrap gap-2 font-size-12 text-muted my-1">
                                    <span class="worker-tag" :class="w.is_login ? 'is-login' : 'is-worker'">
                                        {{ workerRoleText(w) }}
                                    </span>
                                    <span v-if="w.job_title">{{ w.job_title }}</span>
                                </div>
                                <small class="d-block text-muted text-truncate">
                                    {{ w.phone || '—' }} · {{ w.branch?.name || 'Any branch' }}
                                </small>
                            </div>
                            <RowActionsMenu
                                :sections="workerMenuSections(w)"
                                :label="`More actions for ${w.name}`"
                                @select="onWorkerMenuAction(w, $event)"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <!-- ================= TAB 4: Agreed Services & Commissions ================= -->
            <AgreedCommissionsTab
                v-else-if="tab === 'commissions' && canManageCommissions"
                ref="commissionsTabRef"
                @open-drawer="openDrawerFromMatrix"
                @toast="({ title, message }) => showToast(title, message)"
            />
        </div>
    </div>

    <!-- Confirm account or service-provider deactivate / reactivate / remove -->
    <StaffActionModal ref="actionModal" @done="onActionDone" />

    <!-- Tier upgrade comparison modal -->
    <StaffPlanUpgradeModal
        ref="upgradeModal"
        :seat-usage="seatUsage"
        @copied="(msg) => showToast('Upgrade details copied', msg)"
    />

    <!-- Individual Services & Commissions Slide-over Drawer -->
    <Teleport to="body">
        <ProviderServicesDrawer
            ref="servicesDrawer"
            @updated="onDrawerUpdated"
            @toast="({ title, message }) => showToast(title, message)"
            @error="({ title, message }) => showError(title, message)"
        />
    </Teleport>

    <ImageToast :status="toastStatus" :title="toastTitle" :message="toastMessage" :image="toastImage"
        :imageHeight="70" @hide="toastStatus = null" />
</template>

<script setup>
// ---------------------------------------------------------------
// Staff.List — full team directory (users with logins + service providers).
// Default "All team" tab joins GET /tenant/staff (per_page: 100) and
// GET /tenant/service-workers so owners/managers see a crisp distinction
// between system login accounts, service providers, and dual-role staff,
// with filters (type, role, status) and confirmed deactivation for both.
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'

// API
import StaffAPI from '@/api/staff'
import ServiceWorkersAPI from '@/api/serviceWorkers'
import BranchesAPI from '@/api/branches'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ImageToast from '@/components/ImageToast.vue'
import RowActionsMenu from '@/components/Data-tools/RowActionsMenu.vue'
import StaffActionModal from './components/StaffAction.modal.vue'
import StaffPlanUpgradeModal from './components/StaffPlanUpgradeModal.vue'
import ProviderServicesDrawer from './components/ProviderServicesDrawer.vue'
import AgreedCommissionsTab from './components/AgreedCommissionsTab.vue'

// Utils
import { formatDateTime, smartDate } from '@/utils/dates'
import { formatKES } from '@/utils/currency'
import { ROLE_META, roleLabel, statusMeta, initialsOf, branchNames, planIcon, buildJobTitleOptions, staffRef, workerRef } from './helpers/staffMeta'
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta'
import { useAuthStore } from '@/stores/auth'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const canManageCommissions = computed(() => authStore.hasRole(['owner', 'manager']))

// Tabs & seat usage
const VALID_TABS = ['all', 'staff', 'workers', 'commissions']
const tab = ref('all')
const seatUsage = ref(null)
const upgradeModal = ref(null)
const servicesDrawer = ref(null)
const commissionsTabRef = ref(null)

// Data
const staff = ref([])
const allMembers = ref([])       // Full team login dataset for unified All team view
const workers = ref([])
const branches = ref([])
const counts = ref(null)
const staffJobTitles = ref([])
const rosterTriage = ref(null)
const rosterCycle = ref(null)
const loading = ref(false)
const loadingAll = ref(false)
const loadingWorkers = ref(false)
const enablingProviderUserId = ref(null)

// Unified tab ("All team") filters & sort
const allSearch = ref('')
const allFocusFilter = ref('')   // '' | 'attention' | 'on_shift' | 'setup' | 'active_cycle'
const allTypeFilter = ref('')    // '' | 'login' | 'provider' | 'both' | 'login_only' | 'provider_only'
const allRoleFilter = ref('')    // '' | 'owner' | 'manager' | 'cashier' | 'waiter' | 'provider_only'
const allStatusFilter = ref('')  // '' | 'active' | 'invited' | 'deactivated'
const allSortBy = ref(authStore.hasRole(['owner', 'manager']) ? 'priority' : 'name')
const allSortOrder = ref(authStore.hasRole(['owner', 'manager']) ? 'desc' : 'asc')
const allSortIcon = computed(() => (allSortOrder.value === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down'))

// Workers tab filters
const workerSearch = ref('')
const workerFocusFilter = ref('')   // '' | 'attention' | 'no_services' | 'missing_kyc' | 'active_cycle'
const workerTypeFilter = ref('')    // '' | 'provider_only' | 'both'
const workerRoleFilter = ref('')    // '' | 'provider_only' | 'owner' | 'manager' | 'cashier' | 'waiter'
const workerStatusFilter = ref('active') // 'active' | 'inactive' | 'all'
const showLoginProviders = ref(false)

// Paging ("System logins" tab)
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const hasMore = computed(() => page.value < lastPage.value)

// Filters and sort ("System logins" tab)
const searchQuery = ref('')
const staffFocusFilter = ref('')    // '' | 'attention' | 'on_shift' | 'dormant' | 'setup' | 'active_cycle'
const staffTypeFilter = ref('')     // '' | 'both' | 'login_only'
const roleFilter = ref('')
const statusFilter = ref('')
const sortBy = ref('name')
const sortOrder = ref('asc')
const sortIcon = computed(() => (sortOrder.value === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down'))
const hasFilters = computed(() => !!(searchQuery.value.trim() || staffFocusFilter.value || staffTypeFilter.value || roleFilter.value || statusFilter.value))

// Columns ("System logins" tab)
const allColumns = ref([
    { key: 'role', label: 'Role', visible: true },
    { key: 'branches', label: 'Works at', visible: true },
    { key: 'phone', label: 'Phone', visible: true },
    { key: 'signin', label: 'Signs in with', visible: false },
    { key: 'status', label: 'Status', visible: true },
    { key: 'joined', label: 'Joined', visible: false },
    { key: 'lastSeen', label: 'Last seen', visible: true },
])
const col = (key) => allColumns.value.find((c) => c.key === key)?.visible
const visibleCount = computed(() => allColumns.value.filter((c) => c.visible).length)

// Modal & Toast
const actionModal = ref(null)
const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
const toastImage = ref(null)

// ---- Shared permissions ----
const isMe = (p) => p?.user_id && p.user_id === authStore.user?.id
const canManage = (p) => p && p.role !== 'owner' && !isMe(p)

// ---- Map linked workers by user_id ----
const workerByUserId = computed(() => {
    const map = {}
    for (const w of workers.value) {
        if (w.user_id) map[w.user_id] = w
    }
    return map
})

const membershipByUserId = computed(() => {
    const map = {}
    for (const m of allMembers.value) {
        if (m.user_id) map[m.user_id] = m
    }
    return map
})

function resolveStatusTag(hasLogin, membershipStatus, providerActive) {
    if (hasLogin) {
        if (membershipStatus === 'suspended') {
            return { key: 'deactivated', label: 'Deactivated', icon: 'ri:pause-circle-line', ...PRODUCT_TAG_TONES.rose }
        }
        if (membershipStatus === 'invited') {
            return { key: 'invited', label: 'Invited', icon: 'ri:mail-send-line', ...PRODUCT_TAG_TONES.amber }
        }
        return { key: 'active', label: 'Active', icon: 'ri:checkbox-circle-line', ...PRODUCT_TAG_TONES.emerald }
    }
    return providerActive
        ? { key: 'active', label: 'Active', icon: 'ri:checkbox-circle-line', ...PRODUCT_TAG_TONES.emerald }
        : { key: 'deactivated', label: 'Deactivated', icon: 'ri:pause-circle-line', ...PRODUCT_TAG_TONES.rose }
}

// Unified roster combining all system login accounts + login-less service providers
const allRoster = computed(() => {
    const list = []
    for (const m of allMembers.value) {
        const linked = m.user_id ? workerByUserId.value[m.user_id] : null
        const statusTag = resolveStatusTag(true, m.membership_status, Boolean(linked?.is_active))
        list.push({
            key: `m-${m.id}`,
            name: m.name || 'Unnamed staff',
            phone: m.phone || '',
            email: m.email || '',
            job_title: m.job_title || linked?.job_title || '',
            subtitle: m.job_title || m.email || (linked ? 'Also a service provider' : 'System account only'),
            photoUrl: m.profile_photo_url || linked?.profile_photo_url || null,
            hasLogin: true,
            isProvider: Boolean(linked),
            providerActive: Boolean(linked?.is_active),
            isMe: isMe(m),
            role: m.role,
            roleLabel: m.role_label || roleLabel(m.role),
            branchText: branchNames(m.branch_scope, branches.value),
            statusKey: statusTag.key,
            statusTag,
            isActive: m.membership_status === 'active',
            membership: m,
            worker: linked || null,
            summary: m.roster_summary || linked?.roster_summary || null,
        })
    }

    for (const w of workers.value) {
        if (w.user_id && membershipByUserId.value[w.user_id]) continue
        const statusTag = resolveStatusTag(false, null, Boolean(w.is_active))
        list.push({
            key: `w-${w.id}`,
            name: w.name || 'Unnamed provider',
            phone: w.phone || '',
            email: '',
            job_title: w.job_title || '',
            subtitle: w.job_title || 'Service provider (no login)',
            photoUrl: w.profile_photo_url || null,
            hasLogin: false,
            isProvider: true,
            providerActive: Boolean(w.is_active),
            isMe: false,
            role: null,
            roleLabel: 'Service provider (no login)',
            branchText: w.branch?.name || 'Any branch',
            statusKey: statusTag.key,
            statusTag,
            isActive: Boolean(w.is_active),
            membership: null,
            worker: w,
            summary: w.roster_summary || null,
        })
    }

    return list
})

function flagTone(severity) {
    if (severity === 'danger') return PRODUCT_TAG_TONES.rose
    if (severity === 'warn') return PRODUCT_TAG_TONES.amber
    return PRODUCT_TAG_TONES.blue
}

function flagIcon(severity) {
    if (severity === 'danger') return 'ri:alert-fill'
    if (severity === 'warn') return 'ri:error-warning-line'
    return 'ri:information-line'
}

const isSummaryAttention = (s) => s?.attention_level === 'danger' || s?.attention_level === 'warn'
const isRowAttention = (r) => isSummaryAttention(r.summary)
const isRowOnShift = (r) => Boolean(r.summary?.on_shift)
const isRowDormant = (r) => Boolean(r.summary?.dormant_login)
const isRowSetupGap = (r) => Boolean(r.summary?.setup_incomplete)
const isRowActiveCycle = (r) => Boolean(
    (r.summary?.sales_total_kes || 0) > 0
    || (r.summary?.receipts_count || 0) > 0
    || (r.summary?.cycle_jobs_count || 0) > 0
    || r.summary?.on_shift,
)

const isWorkerAttention = (w) => isSummaryAttention(w.roster_summary)
const isWorkerNoServices = (w) => Boolean(w.is_active && !(w.services?.length > 0))
const isWorkerMissingKyc = (w) => Boolean(w.roster_summary && (!w.roster_summary.id_number_on_file || (w.roster_summary.documents_count || 0) === 0))
const isWorkerActiveCycle = (w) => Boolean((w.roster_summary?.cycle_jobs_count || 0) > 0 || (w.roster_summary?.cycle_commission_kes || 0) > 0)

// Non-focus filtered slices for each tab so KPI stat cards follow the active tab & filters
const allScopeRoster = computed(() => {
    const q = allSearch.value.trim().toLowerCase()
    return allRoster.value.filter((r) => {
        if (allTypeFilter.value === 'login' && !r.hasLogin) return false
        if (allTypeFilter.value === 'provider' && !r.isProvider) return false
        if (allTypeFilter.value === 'both' && !(r.hasLogin && r.isProvider)) return false
        if (allTypeFilter.value === 'login_only' && !(r.hasLogin && !r.isProvider)) return false
        if (allTypeFilter.value === 'provider_only' && r.hasLogin) return false

        const roleParsed = parseRoleFilterKey(allRoleFilter.value)
        if (roleParsed.kind === 'provider_only' && r.hasLogin) return false
        if (roleParsed.kind === 'sys' && r.role !== roleParsed.role) return false
        if (roleParsed.kind === 'title' && (r.job_title || '').trim().toLowerCase() !== roleParsed.titleLower) return false

        if (allStatusFilter.value && r.statusKey !== allStatusFilter.value) return false

        if (!q) return true
        return [r.name, r.phone, r.email, r.job_title, r.roleLabel, r.branchText]
            .some((v) => String(v || '').toLowerCase().includes(q))
    })
})

const staffBaseRows = computed(() => {
    if (!staffTypeFilter.value) return staff.value
    return staff.value.filter((p) => {
        const isProv = Boolean(workerByUserId.value[p.user_id])
        return staffTypeFilter.value === 'both' ? isProv : !isProv
    })
})

const workerBaseRows = computed(() => {
    const q = workerSearch.value.trim().toLowerCase()
    return workers.value.filter((w) => {
        if (!showLoginProviders.value && w.is_login) return false
        if (workerTypeFilter.value === 'provider_only' && w.is_login) return false
        if (workerTypeFilter.value === 'both' && !w.is_login) return false

        const loginRole = workerMembershipRole(w)
        const roleParsed = parseRoleFilterKey(workerRoleFilter.value)
        if (roleParsed.kind === 'provider_only' && w.is_login) return false
        if (roleParsed.kind === 'sys' && loginRole !== roleParsed.role) return false
        if (roleParsed.kind === 'title' && workerEffectiveTitle(w).toLowerCase() !== roleParsed.titleLower) return false

        if (workerStatusFilter.value === 'active' && !w.is_active) return false
        if (workerStatusFilter.value === 'inactive' && w.is_active) return false

        if (!q) return true
        return [w.name, w.phone, workerEffectiveTitle(w), w.branch?.name, workerRoleText(w)]
            .some((v) => String(v || '').toLowerCase().includes(q))
    })
})

const kpiLoading = computed(() => {
    if (tab.value === 'staff') return loading.value && !staff.value.length
    if (tab.value === 'workers') return loadingWorkers.value && !workers.value.length
    return (loadingAll.value || loadingWorkers.value) && !allRoster.value.length
})

const activeFocusKey = computed(() => {
    if (tab.value === 'staff') return staffFocusFilter.value
    if (tab.value === 'workers') return workerFocusFilter.value
    return allFocusFilter.value
})

function buildFiveLoginTriageTiles(rows, fallbackTriage, scopeLabel = 'team') {
    const attentionCount = rows.filter(isRowAttention).length
    const onShiftCount = rows.filter(isRowOnShift).length
    const dormantCount = rows.filter(isRowDormant).length
    const setupCount = rows.filter(isRowSetupGap).length
    const activeCycleCount = rows.filter(isRowActiveCycle).length

    const useFallbackTotals = fallbackTriage && rows.length === allRoster.value.length
    const salesTotal = useFallbackTotals
        ? Number(fallbackTriage.sales_total_kes || 0)
        : rows.reduce((sum, r) => sum + Number(r.summary?.sales_total_kes || 0), 0)
    const cycleComm = useFallbackTotals
        ? Number(fallbackTriage.cycle_commission_kes || 0)
        : rows.reduce((sum, r) => sum + Number(r.summary?.cycle_commission_kes || 0), 0)

    const cycleSub = cycleComm > 0
        ? `${rosterCycle.value?.label || 'Cycle'} · ${formatKES(cycleComm, { showDecimals: false })} comm`
        : (salesTotal > 0
            ? `${formatKES(salesTotal, { showDecimals: false })} sales (30d)`
            : `${rosterCycle.value?.label || 'Current pay cycle'}`)

    return [
        {
            key: 'attention',
            label: 'Needs attention',
            value: String(attentionCount),
            sub: attentionCount > 0 ? 'Cash variances, unverified M-Pesa, or gaps' : `All clear across matching ${scopeLabel}`,
            icon: attentionCount > 0 ? 'ri:alert-line' : 'ri:checkbox-circle-line',
            activeIcon: attentionCount > 0 ? 'ri:alert-fill' : 'ri:checkbox-circle-fill',
            toneHex: attentionCount > 0 ? '#dc2626' : '#34c38f',
        },
        {
            key: 'on_shift',
            label: 'On shift now',
            value: String(onShiftCount),
            sub: onShiftCount > 0 ? 'Clocked into open till shifts' : 'No open POS shifts right now',
            icon: 'ri:record-circle-line',
            activeIcon: 'ri:record-circle-fill',
            toneHex: onShiftCount > 0 ? '#34c38f' : '#64748b',
        },
        {
            key: 'dormant',
            label: 'No login 7+ days',
            value: String(dormantCount),
            sub: dormantCount > 0 ? 'Active logins idle 7+ days' : 'Everyone signed in recently',
            icon: 'ri:time-line',
            activeIcon: 'ri:time-fill',
            toneHex: dormantCount > 0 ? '#f1b44c' : '#34c38f',
        },
        {
            key: 'setup',
            label: 'Setup / docs needed',
            value: String(setupCount),
            sub: setupCount > 0 ? 'Pending invites, missing PIN, ID, or docs' : 'Every profile is ready',
            icon: setupCount > 0 ? 'ri:file-warning-line' : 'ri:shield-check-line',
            activeIcon: setupCount > 0 ? 'ri:file-warning-fill' : 'ri:shield-check-fill',
            toneHex: setupCount > 0 ? '#f1b44c' : '#34c38f',
        },
        {
            key: 'active_cycle',
            label: 'Active this cycle',
            value: String(activeCycleCount),
            sub: cycleSub,
            icon: 'ri:line-chart-line',
            activeIcon: 'ri:line-chart-fill',
            toneHex: '#556ee6',
        },
    ]
}

const triageTiles = computed(() => {
    if (tab.value === 'workers') {
        const pool = workerBaseRows.value
        const attentionCount = pool.filter(isWorkerAttention).length
        const noServicesCount = pool.filter(isWorkerNoServices).length
        const missingKycCount = pool.filter(isWorkerMissingKyc).length
        const activeCycleCount = pool.filter(isWorkerActiveCycle).length
        const cycleComm = pool.reduce((sum, w) => sum + Number(w.roster_summary?.cycle_commission_kes || 0), 0)
        const cycleJobs = pool.reduce((sum, w) => sum + Number(w.roster_summary?.cycle_jobs_count || 0), 0)

        return [
            {
                key: 'attention',
                label: 'Needs attention',
                value: String(attentionCount),
                sub: attentionCount > 0 ? 'Providers missing setup or flagged' : 'Filtered providers look good',
                icon: attentionCount > 0 ? 'ri:alert-line' : 'ri:checkbox-circle-line',
                activeIcon: attentionCount > 0 ? 'ri:alert-fill' : 'ri:checkbox-circle-fill',
                toneHex: attentionCount > 0 ? '#dc2626' : '#34c38f',
            },
            {
                key: 'no_services',
                label: 'No services assigned',
                value: String(noServicesCount),
                sub: noServicesCount > 0 ? 'Active providers hidden at POS checkout' : 'All active providers have services',
                icon: 'ri:scissors-2-line',
                activeIcon: 'ri:scissors-2-fill',
                toneHex: noServicesCount > 0 ? '#f1b44c' : '#34c38f',
            },
            {
                key: 'missing_kyc',
                label: 'Missing ID / docs',
                value: String(missingKycCount),
                sub: missingKycCount > 0 ? 'National ID or vault docs missing' : 'All ID & docs on file',
                icon: 'ri:file-warning-line',
                activeIcon: 'ri:file-warning-fill',
                toneHex: missingKycCount > 0 ? '#f1b44c' : '#34c38f',
            },
            {
                key: 'active_cycle',
                label: 'Earning this cycle',
                value: String(activeCycleCount),
                sub: cycleComm > 0
                    ? `${cycleJobs} jobs · ${formatKES(cycleComm, { showDecimals: false })} comm`
                    : (rosterCycle.value?.label || 'Current pay cycle'),
                icon: 'ri:line-chart-line',
                activeIcon: 'ri:line-chart-fill',
                toneHex: '#556ee6',
            },
        ]
    }

    if (tab.value === 'staff') {
        const loginRows = staffBaseRows.value.map((p) => ({
            summary: p.roster_summary || (p.user_id ? workerByUserId.value[p.user_id]?.roster_summary : null) || null,
        }))
        return buildFiveLoginTriageTiles(loginRows, null, 'logins')
    }

    return buildFiveLoginTriageTiles(allScopeRoster.value, rosterTriage.value, 'team')
})

const allFocusOptions = computed(() => [
    { key: '', label: 'Everyone (all staff)', shortLabel: 'Focus', icon: 'ri:focus-3-line', count: allScopeRoster.value.length },
    { key: 'attention', label: 'Needs attention', shortLabel: 'Needs attention', icon: 'ri:alert-line', count: allScopeRoster.value.filter(isRowAttention).length },
    { key: 'on_shift', label: 'On shift now', shortLabel: 'On shift', icon: 'ri:record-circle-line', count: allScopeRoster.value.filter(isRowOnShift).length },
    { key: 'dormant', label: 'No login 7+ days', shortLabel: 'Idle 7d+', icon: 'ri:time-line', count: allScopeRoster.value.filter(isRowDormant).length },
    { key: 'setup', label: 'Setup / docs needed', shortLabel: 'Setup gaps', icon: 'ri:file-warning-line', count: allScopeRoster.value.filter(isRowSetupGap).length },
    { key: 'active_cycle', label: 'Active this cycle', shortLabel: 'Active cycle', icon: 'ri:line-chart-line', count: allScopeRoster.value.filter(isRowActiveCycle).length },
])

function toggleFocusFilter(key) {
    if (tab.value === 'staff') {
        staffFocusFilter.value = staffFocusFilter.value === key ? '' : key
        return
    }
    if (tab.value === 'workers') {
        workerFocusFilter.value = workerFocusFilter.value === key ? '' : key
        return
    }
    allFocusFilter.value = allFocusFilter.value === key ? '' : key
}

const allTypeOptions = computed(() => [
    { key: '', label: 'All account types', shortLabel: 'Account type', icon: 'ri:team-line', count: allRoster.value.length },
    { key: 'login', label: 'Users (has system login)', shortLabel: 'Has login', icon: 'ri:shield-user-line', count: allRoster.value.filter((r) => r.hasLogin).length },
    { key: 'provider', label: 'Service providers (all)', shortLabel: 'Service providers', icon: 'ri:tools-line', count: allRoster.value.filter((r) => r.isProvider).length },
    { key: 'both', label: 'Login + Service provider', shortLabel: 'Login + Provider', icon: 'ri:links-line', count: allRoster.value.filter((r) => r.hasLogin && r.isProvider).length },
    { key: 'login_only', label: 'System login only', shortLabel: 'Login only', icon: 'ri:user-line', count: allRoster.value.filter((r) => r.hasLogin && !r.isProvider).length },
    { key: 'provider_only', label: 'Provider only (no login)', shortLabel: 'No login', icon: 'ri:lock-unlock-line', count: allRoster.value.filter((r) => !r.hasLogin).length },
])

function parseRoleFilterKey(key) {
    if (!key) return { kind: '' }
    if (key === 'provider_only') return { kind: 'provider_only' }
    if (key.startsWith('sys:')) return { kind: 'sys', role: key.slice(4) }
    if (key.startsWith('title:')) return { kind: 'title', titleLower: key.slice(6) }
    return { kind: 'sys', role: key }
}

const allSystemRoleOptions = computed(() => [
    ...['owner', 'manager', 'cashier', 'waiter'].map((k) => ({
        key: `sys:${k}`,
        label: ROLE_META[k].label,
        icon: ROLE_META[k].icon,
        count: allRoster.value.filter((r) => r.role === k).length,
    })),
    {
        key: 'provider_only',
        label: 'No login (Provider)',
        icon: 'ri:lock-unlock-line',
        count: allRoster.value.filter((r) => !r.hasLogin).length,
    },
])

const allJobRoleOptions = computed(() => buildJobTitleOptions(allRoster.value, (r) => r.job_title))

const allRoleOptions = computed(() => [
    { key: '', label: 'All roles', shortLabel: 'Role', count: allRoster.value.length },
    ...allJobRoleOptions.value,
    ...allSystemRoleOptions.value,
])

const allRoleButtonIcon = computed(() => {
    const p = parseRoleFilterKey(allRoleFilter.value)
    if (p.kind === 'sys' && ROLE_META[p.role]) return ROLE_META[p.role].iconActive
    if (p.kind === 'title') return 'ri:briefcase-4-fill'
    if (p.kind === 'provider_only') return 'ri:lock-unlock-line'
    return 'ri:team-line'
})

const allRoleButtonLabel = computed(() => {
    if (!allRoleFilter.value) return 'Role'
    return allRoleOptions.value.find((r) => r.key === allRoleFilter.value)?.label || 'Role'
})

const allStatusOptions = computed(() => [
    { key: '', label: 'All statuses', shortLabel: 'Status', count: allRoster.value.length },
    { key: 'active', label: 'Active', count: allRoster.value.filter((r) => r.statusKey === 'active').length },
    { key: 'invited', label: 'Invited', count: allRoster.value.filter((r) => r.statusKey === 'invited').length },
    { key: 'deactivated', label: 'Deactivated', count: allRoster.value.filter((r) => r.statusKey === 'deactivated').length },
])

const hasAllFilters = computed(() => !!(allSearch.value.trim() || allFocusFilter.value || allTypeFilter.value || allRoleFilter.value || allStatusFilter.value))

const allChips = computed(() => {
    const out = []
    if (allFocusFilter.value) {
        const opt = allFocusOptions.value.find((f) => f.key === allFocusFilter.value)
        out.push({ key: 'focus', label: opt?.label || allFocusFilter.value, clear: () => { allFocusFilter.value = '' } })
    }
    if (allTypeFilter.value) {
        const opt = allTypeOptions.value.find((t) => t.key === allTypeFilter.value)
        out.push({ key: 'type', label: opt?.label || allTypeFilter.value, clear: () => { allTypeFilter.value = '' } })
    }
    if (allRoleFilter.value) {
        const opt = allRoleOptions.value.find((r) => r.key === allRoleFilter.value)
        out.push({ key: 'role', label: opt?.label || allRoleFilter.value, clear: () => { allRoleFilter.value = '' } })
    }
    if (allStatusFilter.value) {
        const opt = allStatusOptions.value.find((s) => s.key === allStatusFilter.value)
        out.push({ key: 'status', label: opt?.label || allStatusFilter.value, clear: () => { allStatusFilter.value = '' } })
    }
    if (allSearch.value.trim()) {
        out.push({ key: 'q', label: `"${allSearch.value.trim()}"`, clear: () => { allSearch.value = '' } })
    }
    return out
})

const filteredAllRoster = computed(() => {
    const rows = allScopeRoster.value.filter((r) => {
        if (allFocusFilter.value === 'attention' && !isRowAttention(r)) return false
        if (allFocusFilter.value === 'on_shift' && !isRowOnShift(r)) return false
        if (allFocusFilter.value === 'dormant' && !isRowDormant(r)) return false
        if (allFocusFilter.value === 'setup' && !isRowSetupGap(r)) return false
        if (allFocusFilter.value === 'active_cycle' && !isRowActiveCycle(r)) return false
        return true
    })

    const dir = allSortOrder.value === 'asc' ? 1 : -1
    const priorityScore = (r) => Number(r.summary?.priority_score || 0)
    const dutyScore = (r) => {
        if (r.summary?.on_shift) return 9e15
        const ts = Date.parse(r.summary?.last_activity_at || r.membership?.last_seen_at || '') || 0
        return ts + Number(r.summary?.sales_total_kes || 0) + Number(r.summary?.cycle_commission_kes || 0)
    }

    return rows.slice().sort((a, b) => {
        if (allSortBy.value === 'priority') {
            const diff = priorityScore(a) - priorityScore(b)
            if (diff !== 0) return diff * dir
            return a.name.localeCompare(b.name)
        }
        if (allSortBy.value === 'duty') {
            const diff = dutyScore(a) - dutyScore(b)
            if (diff !== 0) return diff * dir
            return a.name.localeCompare(b.name)
        }
        if (allSortBy.value === 'role') return a.roleLabel.localeCompare(b.roleLabel) * dir || a.name.localeCompare(b.name)
        if (allSortBy.value === 'status') return a.statusTag.label.localeCompare(b.statusTag.label) * dir || a.name.localeCompare(b.name)
        return a.name.localeCompare(b.name) * dir
    })
})

function toggleAllSort(field) {
    if (allSortBy.value === field) allSortOrder.value = allSortOrder.value === 'asc' ? 'desc' : 'asc'
    else {
        allSortBy.value = field
        allSortOrder.value = field === 'priority' || field === 'duty' ? 'desc' : 'asc'
    }
}

function clearAllFilters() {
    allSearch.value = ''
    allFocusFilter.value = ''
    allTypeFilter.value = ''
    allRoleFilter.value = ''
    allStatusFilter.value = ''
}

function openRosterRow(r) {
    if (r.hasLogin && r.membership?.id) {
        router.push(`/staff/${staffRef(r.membership)}`)
        return
    }
    if (r.worker?.id) {
        openWorkerDrawer(r.worker)
    }
}

function openRosterSection(r, section) {
    if (section === 'commissions' && r.worker?.id) {
        router.push({ path: `/staff/commissions/${workerRef(r.worker)}`, query: { tab: 'commissions' } })
        return
    }
    if (r.hasLogin && r.membership?.id) {
        const targetTab = ['shifts', 'sales', 'personal', 'access', 'activity', 'overview'].includes(section) ? section : 'overview'
        router.push({ path: `/staff/${staffRef(r.membership)}`, query: targetTab === 'overview' ? {} : { tab: targetTab } })
        return
    }
    if (r.worker?.id) {
        const workerTab = section === 'personal' ? 'personal' : 'commissions'
        router.push({ path: `/staff/commissions/${workerRef(r.worker)}`, query: { tab: workerTab } })
    }
}

function openWorkerDrawer(w, tabName = 'earnings') {
    if (!w) return
    const linkedMembership = w.user_id ? membershipByUserId.value[w.user_id] : null
    servicesDrawer.value?.open({
        workerId: workerRef(w),
        userId: w.user_id || null,
        membershipId: linkedMembership ? staffRef(linkedMembership) : null,
        name: w.name,
        phone: w.phone || '',
        jobTitle: w.job_title || linkedMembership?.job_title || '',
        photoUrl: w.profile_photo_url || linkedMembership?.profile_photo_url || null,
        branchId: w.branch_id || null,
        branchName: w.branch?.name || '',
    }, { tab: tabName })
}

function openStaffDrawer(p, tabName = 'earnings') {
    if (!p) return
    const linked = p.user_id ? workerByUserId.value[p.user_id] : null
    servicesDrawer.value?.open({
        workerId: linked ? workerRef(linked) : '',
        userId: p.user_id || null,
        membershipId: staffRef(p),
        name: p.name,
        phone: p.phone || '',
        jobTitle: p.job_title || linked?.job_title || '',
        photoUrl: p.profile_photo_url || linked?.profile_photo_url || null,
        branchId: Array.isArray(p.branch_scope) && p.branch_scope.length === 1 ? p.branch_scope[0] : null,
        branchName: branchNames(p.branch_scope, branches.value),
    }, { tab: tabName })
}

// ---- System logins tab filter options ----
const roleSystemOptions = computed(() => [
    ...['owner', 'manager', 'cashier', 'waiter'].map((k) => ({
        key: `sys:${k}`,
        label: ROLE_META[k].label,
        icon: ROLE_META[k].icon,
        count: counts.value?.by_role?.[k] ?? null,
    })),
])

const staffJobRoleOptions = computed(() => {
    if (staffJobTitles.value.length) {
        return staffJobTitles.value.map((jt) => ({
            key: `title:${String(jt.value || jt.label).trim().toLowerCase()}`,
            raw: jt.value || jt.label,
            label: jt.label || jt.value,
            count: jt.count ?? 0,
        }))
    }
    return buildJobTitleOptions(allMembers.value, (m) => m.job_title || workerByUserId.value[m.user_id]?.job_title || '')
})

const roleOptions = computed(() => [
    { key: '', label: 'All roles', count: counts.value?.total ?? null },
    ...staffJobRoleOptions.value,
    ...roleSystemOptions.value,
])

const staffRoleButtonIcon = computed(() => {
    const p = parseRoleFilterKey(roleFilter.value)
    if (p.kind === 'sys' && ROLE_META[p.role]) return ROLE_META[p.role].iconActive
    if (p.kind === 'title') return 'ri:briefcase-4-fill'
    return 'ri:team-line'
})

const staffRoleButtonLabel = computed(() => {
    if (!roleFilter.value) return 'Role'
    return roleOptions.value.find((r) => r.key === roleFilter.value)?.label || 'Role'
})
const statusOptions = computed(() => [
    { key: '', label: 'Any status', count: null },
    { key: 'active', label: 'Active', count: counts.value?.active ?? null },
    { key: 'invited', label: 'Invited', count: counts.value?.invited ?? null },
    { key: 'suspended', label: 'Deactivated', count: counts.value?.suspended ?? null },
])

const staffTypeOptions = computed(() => [
    { key: '', label: 'All login accounts', shortLabel: 'Account type', icon: 'ri:shield-user-line', count: staff.value.length },
    { key: 'login_only', label: 'System login only', shortLabel: 'Login only', icon: 'ri:user-line', count: staff.value.filter((p) => !workerByUserId.value[p.user_id]).length },
    { key: 'both', label: 'Also a service provider', shortLabel: 'Login + Provider', icon: 'ri:links-line', count: staff.value.filter((p) => Boolean(workerByUserId.value[p.user_id])).length },
])

const displayedStaff = computed(() => {
    if (!staffFocusFilter.value) return staffBaseRows.value
    return staffBaseRows.value.filter((p) => {
        const s = p.roster_summary || null
        if (staffFocusFilter.value === 'attention') return isSummaryAttention(s)
        if (staffFocusFilter.value === 'on_shift') return Boolean(s?.on_shift)
        if (staffFocusFilter.value === 'dormant') return Boolean(s?.dormant_login)
        if (staffFocusFilter.value === 'setup') return Boolean(s?.setup_incomplete)
        if (staffFocusFilter.value === 'active_cycle') {
            return Boolean((s?.sales_total_kes || 0) > 0 || (s?.receipts_count || 0) > 0 || (s?.cycle_jobs_count || 0) > 0 || s?.on_shift)
        }
        return true
    })
})

const chips = computed(() => {
    const out = []
    if (staffFocusFilter.value) {
        const focusLabels = {
            attention: 'Needs attention',
            on_shift: 'On shift now',
            dormant: 'No login 7+ days',
            setup: 'Setup / docs needed',
            active_cycle: 'Active this cycle',
        }
        out.push({ key: 'focus', label: focusLabels[staffFocusFilter.value] || staffFocusFilter.value, clear: () => { staffFocusFilter.value = '' } })
    }
    if (staffTypeFilter.value) {
        const opt = staffTypeOptions.value.find((t) => t.key === staffTypeFilter.value)
        out.push({ key: 'type', label: opt?.label || staffTypeFilter.value, clear: () => { staffTypeFilter.value = '' } })
    }
    if (roleFilter.value) {
        const opt = roleOptions.value.find((r) => r.key === roleFilter.value)
        out.push({ key: 'role', label: opt?.label || roleFilter.value, clear: () => setRole('') })
    }
    if (statusFilter.value) out.push({ key: 'status', label: statusFilter.value === 'suspended' ? 'Deactivated' : statusMeta(statusFilter.value).label, clear: () => setStatus('') })
    if (searchQuery.value.trim()) out.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = ''; reload() } })
    return out
})

// ---- Fetchers ----
async function getAllMembers() {
    loadingAll.value = true
    try {
        const { data } = await StaffAPI.list({ page: 1, per_page: 100, sort_by: 'name', sort_order: 'asc' })
        allMembers.value = data.data || []
        counts.value = data.meta?.counts || counts.value
        if (data.meta?.roster_triage) rosterTriage.value = data.meta.roster_triage
        if (data.meta?.roster_cycle) rosterCycle.value = data.meta.roster_cycle
        if (Array.isArray(data.meta?.job_titles)) staffJobTitles.value = data.meta.job_titles
        if (data.meta?.seat_usage) seatUsage.value = data.meta.seat_usage
    } catch (error) {
        console.error('Error fetching full staff roster:', error)
    } finally {
        loadingAll.value = false
    }
}

async function getStaff(more = false) {
    loading.value = true
    try {
        const params = { page: page.value, per_page: 25, sort_by: sortBy.value, sort_order: sortOrder.value }
        if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
        const roleParsed = parseRoleFilterKey(roleFilter.value)
        if (roleParsed.kind === 'sys') params.role = roleParsed.role
        else if (roleParsed.kind === 'title') {
            const opt = staffJobRoleOptions.value.find((o) => o.key === roleFilter.value)
            params.job_title = opt?.raw || roleParsed.titleLower
        }
        if (statusFilter.value) params.status = statusFilter.value
        const { data } = await StaffAPI.list(params)
        staff.value = more ? [...staff.value, ...(data.data || [])] : (data.data || [])
        lastPage.value = data.meta?.last_page || 1
        total.value = data.meta?.total ?? staff.value.length
        counts.value = data.meta?.counts || counts.value
        if (Array.isArray(data.meta?.job_titles)) staffJobTitles.value = data.meta.job_titles
        if (data.meta?.seat_usage) seatUsage.value = data.meta.seat_usage
    } catch (error) {
        console.error('Error fetching staff:', error)
        if (!more) staff.value = []
        showError('Could Not Load Staff', error.response?.data?.message || 'Please try again.')
    } finally {
        loading.value = false
    }
}

async function getBranches() {
    try {
        const { data } = await BranchesAPI.list({ include_inactive: 1 })
        branches.value = data.data || []
    } catch (error) {
        console.error('Error fetching branches:', error)
    }
}

async function reloadAll() {
    await Promise.all([getAllMembers(), getWorkers(), getStaff()])
}

function reload() {
    page.value = 1
    getStaff()
}

function loadMore() {
    if (!hasMore.value || loading.value) return
    page.value++
    getStaff(true)
}

let searchTimer = null
function onSearch() {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(reload, 400)
}

function pickStaffType(key, event) {
    staffTypeFilter.value = key
    closeDropdownMenu(event)
}
function setRole(key, event) {
    roleFilter.value = key
    closeDropdownMenu(event)
    reload()
}
function setStatus(key, event) {
    statusFilter.value = key
    closeDropdownMenu(event)
    reload()
}
function clearAll() {
    staffFocusFilter.value = ''
    staffTypeFilter.value = ''
    roleFilter.value = ''
    statusFilter.value = ''
    searchQuery.value = ''
    reload()
}

function sort(field) {
    if (sortBy.value === field) sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    else { sortBy.value = field; sortOrder.value = field === 'name' || field === 'role' ? 'asc' : 'desc' }
    reload()
}

function openPerson(p) {
    router.push(`/staff/${staffRef(p)}`)
}

// ---- Menu builders ----
function staffMenuSections(p) {
    const linked = p?.user_id ? workerByUserId.value[p.user_id] : null
    const primary = [
        { key: 'view', label: 'View details', icon: 'ri:information-line' },
        ...(canManageCommissions.value ? [{ key: 'services', label: 'Services & commissions', icon: 'ri:scissors-2-line' }] : []),
        ...(canManageCommissions.value && linked ? [{ key: 'commission-profile', label: 'Commission profile', icon: 'ri:bar-chart-2-line' }] : []),
    ]
    if (!canManage(p)) {
        return [{ id: 'view', items: primary }]
    }
    primary.push({ key: 'access', label: 'Edit role & access', icon: 'ri:edit-line' })

    const providerItems = []
    if (linked) {
        providerItems.push(
            linked.is_active
                ? { key: 'deactivate-worker', label: 'Deactivate as provider', icon: 'ri:tools-line', className: 'text-warning' }
                : { key: 'reactivate-worker', label: 'Reactivate as provider', icon: 'ri:tools-line', className: 'text-success' },
        )
    } else if (p.membership_status !== 'suspended') {
        providerItems.push({ key: 'enable-provider', label: 'Enable as service provider', icon: 'ri:tools-line' })
    }

    const accountItems = [
        p.membership_status !== 'suspended'
            ? { key: 'suspend', label: 'Deactivate account', icon: 'ri:user-forbid-line', className: 'text-danger' }
            : { key: 'reactivate', label: 'Reactivate account', icon: 'ri:user-follow-line' },
        { key: 'remove', label: 'Remove from business', icon: 'ri:delete-bin-line', className: 'text-danger' },
    ]

    return [
        { id: 'main', items: primary },
        ...(providerItems.length ? [{ id: 'provider', items: providerItems }] : []),
        { id: 'account', items: accountItems },
    ]
}

function workerMenuSections(w) {
    const main = canManageCommissions.value
        ? [
            { key: 'commission-profile', label: 'Commission profile', icon: 'ri:bar-chart-2-line' },
            { key: 'services', label: 'Services & rates', icon: 'ri:scissors-2-line' },
            { key: 'earnings', label: 'Earned commissions', icon: 'ri:money-dollar-circle-line' },
            { key: 'history', label: 'Rate history', icon: 'ri:history-line' },
        ]
        : []
    const linkedMembership = w.user_id ? membershipByUserId.value[w.user_id] : null
    if (linkedMembership) {
        main.push({ key: 'view-account', label: 'View login account', icon: 'ri:shield-user-line' })
    }
    const items = [
        w.is_active
            ? { key: 'deactivate-worker', label: 'Deactivate provider', icon: 'ri:pause-circle-line', className: 'text-danger' }
            : { key: 'reactivate-worker', label: 'Reactivate provider', icon: 'ri:play-circle-line', className: 'text-success' },
    ]
    return [
        { id: 'nav', items: main },
        { id: 'status', items },
    ]
}

function allMenuSections(r) {
    if (r.hasLogin && r.membership) return staffMenuSections(r.membership)
    const sections = []
    if (canManageCommissions.value) {
        sections.push({
            id: 'main',
            items: [
                { key: 'commission-profile', label: 'Commission profile', icon: 'ri:bar-chart-2-line' },
                { key: 'services', label: 'Services & rates', icon: 'ri:scissors-2-line' },
                { key: 'earnings', label: 'Earned commissions', icon: 'ri:money-dollar-circle-line' },
                { key: 'history', label: 'Rate history', icon: 'ri:history-line' },
            ],
        })
    }
    sections.push({
        id: 'status',
        items: [
            r.providerActive
                ? { key: 'deactivate-worker', label: 'Deactivate staff (provider)', icon: 'ri:pause-circle-line', className: 'text-danger' }
                : { key: 'reactivate-worker', label: 'Reactivate staff (provider)', icon: 'ri:play-circle-line', className: 'text-success' },
        ],
    })
    return sections
}

async function enableAsProvider(m) {
    if (!m?.user_id || enablingProviderUserId.value === m.user_id) return
    enablingProviderUserId.value = m.user_id
    try {
        await ServiceWorkersAPI.create({
            user_id: m.user_id,
            name: m.name,
            phone: m.phone || null,
            job_title: m.job_title || m.role_label || null,
            branch_id: Array.isArray(m.branch_scope) && m.branch_scope.length === 1 ? m.branch_scope[0] : null,
        })
        showToast('Provider Enabled', `${m.name} can now be picked for services at the Counter POS.`)
        await getWorkers()
    } catch (error) {
        showError('Could Not Enable Provider', error.response?.data?.message || 'Please try again.')
    } finally {
        enablingProviderUserId.value = null
    }
}

function onStaffMenuAction(p, key) {
    if (key === 'view') router.push(`/staff/${staffRef(p)}`)
    else if (key === 'commission-profile') {
        const linked = p?.user_id ? workerByUserId.value[p.user_id] : null
        if (linked?.id) router.push(`/staff/commissions/${workerRef(linked)}`)
    } else if (key === 'services') openStaffDrawer(p, 'earnings')
    else if (key === 'access') router.push({ path: `/staff/${staffRef(p)}`, query: { tab: 'access' } })
    else if (key === 'enable-provider') enableAsProvider(p)
    else if (key === 'deactivate-worker' || key === 'reactivate-worker') {
        const linked = p?.user_id ? workerByUserId.value[p.user_id] : null
        if (linked) ask(linked, key)
    } else if (['suspend', 'reactivate', 'remove'].includes(key)) {
        ask(p, key)
    }
}

function onWorkerMenuAction(w, key) {
    if (key === 'commission-profile') {
        if (w?.id) router.push(`/staff/commissions/${workerRef(w)}`)
        return
    }
    if (key === 'services' || key === 'earnings' || key === 'history') {
        openWorkerDrawer(w, key)
        return
    }
    if (key === 'view-account') {
        const linkedMembership = w.user_id ? membershipByUserId.value[w.user_id] : null
        if (linkedMembership?.id) router.push(`/staff/${staffRef(linkedMembership)}`)
        return
    }
    if (key === 'deactivate-worker' || key === 'reactivate-worker') {
        ask(w, key)
    }
}

function onAllMenuAction(r, key) {
    if (r.hasLogin && r.membership) {
        onStaffMenuAction(r.membership, key)
        return
    }
    if (r.worker && key === 'commission-profile') {
        router.push(`/staff/commissions/${workerRef(r.worker)}`)
        return
    }
    if (r.worker && (key === 'services' || key === 'earnings' || key === 'history')) {
        openWorkerDrawer(r.worker, key)
        return
    }
    if (r.worker && (key === 'deactivate-worker' || key === 'reactivate-worker')) {
        ask(r.worker, key)
    }
}

function ask(targetObj, action) {
    actionModal.value?.open(targetObj, action)
}

function onActionDone({ person, action, data }) {
    if (action === 'deactivate-worker' || action === 'reactivate-worker') {
        const nextActive = action === 'reactivate-worker'
        const targetId = person.worker_id || person.id
        const wIdx = workers.value.findIndex((w) => w.id === targetId)
        if (wIdx !== -1) workers.value[wIdx] = { ...workers.value[wIdx], ...(data || {}), is_active: nextActive }
        showToast(
            nextActive ? 'Provider reactivated' : 'Provider deactivated',
            nextActive ? `${person.name} can perform services again.` : `${person.name} can no longer be picked for new services.`,
        )
        getWorkers()
        return
    }

    if (action === 'remove') {
        staff.value = staff.value.filter((x) => x.id !== person.id)
        allMembers.value = allMembers.value.filter((x) => x.id !== person.id)
        total.value = Math.max(0, total.value - 1)
        showToast('Removed', `${person.name} no longer works at this business.`)
    } else {
        const i = staff.value.findIndex((x) => x.id === person.id)
        if (i !== -1 && data) staff.value[i] = data
        const ai = allMembers.value.findIndex((x) => x.id === person.id)
        if (ai !== -1 && data) allMembers.value[ai] = data
        showToast(
            action === 'suspend' ? 'Account Deactivated' : 'Account Reactivated',
            action === 'suspend' ? `${person.name} can't sign in here until reactivated.` : `${person.name} can sign in again.`,
        )
    }
    reloadAll()
}

// ---- Toast helpers ----
function showToast(title, message) {
    toastStatus.value = 'success'
    toastTitle.value = title
    toastMessage.value = message
    toastImage.value = successImage
}
function showError(title, message) {
    toastStatus.value = 'error'
    toastTitle.value = title
    toastMessage.value = message
    toastImage.value = errorImage
}

const loginLessWorkersCount = computed(() => workers.value.filter((w) => !w.is_login && w.is_active).length)

function workerMembershipRole(w) {
    return w?.user_id ? membershipByUserId.value[w.user_id]?.role || null : null
}

function workerEffectiveTitle(w) {
    return String(w?.job_title || (w?.user_id ? membershipByUserId.value[w.user_id]?.job_title : '') || '').trim()
}

function workerRoleText(w) {
    if (!w?.is_login) return 'No login · Service provider'
    const r = workerMembershipRole(w)
    return r ? `Has login · ${roleLabel(r)}` : 'Has login · Service provider'
}

const workerTypeOptions = computed(() => [
    { key: '', label: 'All providers (use checkbox)', shortLabel: 'Account type', icon: 'ri:tools-line', count: workers.value.length },
    { key: 'provider_only', label: 'No login (provider only)', shortLabel: 'No login only', icon: 'ri:lock-unlock-line', count: workers.value.filter((w) => !w.is_login).length },
    { key: 'both', label: 'Has login + Service provider', shortLabel: 'Has login', icon: 'ri:shield-user-line', count: workers.value.filter((w) => w.is_login).length },
])

const workerJobRoleOptions = computed(() => buildJobTitleOptions(workers.value, workerEffectiveTitle))

const workerSystemRoleOptions = computed(() => [
    { key: 'provider_only', label: 'No login (Provider)', icon: 'ri:lock-unlock-line', count: workers.value.filter((w) => !w.is_login).length },
    ...['owner', 'manager', 'cashier', 'waiter'].map((k) => ({
        key: `sys:${k}`,
        label: ROLE_META[k].label,
        icon: ROLE_META[k].icon,
        count: workers.value.filter((w) => w.is_login && workerMembershipRole(w) === k).length,
    })),
])

const workerRoleOptions = computed(() => [
    { key: '', label: 'All roles', count: workers.value.length },
    ...workerJobRoleOptions.value,
    ...workerSystemRoleOptions.value,
])

const workerRoleButtonIcon = computed(() => {
    const p = parseRoleFilterKey(workerRoleFilter.value)
    if (p.kind === 'sys' && ROLE_META[p.role]) return ROLE_META[p.role].iconActive
    if (p.kind === 'title') return 'ri:briefcase-4-fill'
    if (p.kind === 'provider_only') return 'ri:lock-unlock-line'
    return 'ri:team-line'
})

const workerRoleButtonLabel = computed(() => {
    if (!workerRoleFilter.value) return 'Role'
    return workerRoleOptions.value.find((r) => r.key === workerRoleFilter.value)?.label || 'Role'
})

const workerStatusOptions = [
    { key: 'active', label: 'Active' },
    { key: 'inactive', label: 'Deactivated' },
    { key: 'all', label: 'All statuses' },
]

const workerChips = computed(() => {
    const out = []
    if (workerFocusFilter.value) {
        const focusLabels = {
            attention: 'Needs attention',
            no_services: 'No services assigned',
            missing_kyc: 'Missing ID / docs',
            active_cycle: 'Earning this cycle',
        }
        out.push({ key: 'focus', label: focusLabels[workerFocusFilter.value] || workerFocusFilter.value, clear: () => { workerFocusFilter.value = '' } })
    }
    if (workerTypeFilter.value) {
        const opt = workerTypeOptions.value.find((t) => t.key === workerTypeFilter.value)
        out.push({ key: 'type', label: opt?.shortLabel || workerTypeFilter.value, clear: () => { workerTypeFilter.value = '' } })
    }
    if (workerRoleFilter.value) {
        const opt = workerRoleOptions.value.find((r) => r.key === workerRoleFilter.value)
        out.push({ key: 'role', label: opt?.label || workerRoleFilter.value, clear: () => { workerRoleFilter.value = '' } })
    }
    if (workerStatusFilter.value !== 'active') {
        const opt = workerStatusOptions.find((s) => s.key === workerStatusFilter.value)
        out.push({ key: 'status', label: opt?.label || workerStatusFilter.value, clear: () => { workerStatusFilter.value = 'active' } })
    }
    if (workerSearch.value.trim()) {
        out.push({ key: 'q', label: `"${workerSearch.value.trim()}"`, clear: () => { workerSearch.value = '' } })
    }
    return out
})

const filteredWorkers = computed(() => {
    if (!workerFocusFilter.value) return workerBaseRows.value
    return workerBaseRows.value.filter((w) => {
        if (workerFocusFilter.value === 'attention') return isWorkerAttention(w)
        if (workerFocusFilter.value === 'no_services') return isWorkerNoServices(w)
        if (workerFocusFilter.value === 'missing_kyc') return isWorkerMissingKyc(w)
        if (workerFocusFilter.value === 'active_cycle') return isWorkerActiveCycle(w)
        return true
    })
})

function closeDropdownMenu(event) {
    const menu = event?.currentTarget?.closest('.dropdown-menu')
    const toggle = menu?.previousElementSibling
    if (toggle) window.bootstrap?.Dropdown?.getInstance(toggle)?.hide()
    menu?.classList.remove('show')
    toggle?.classList.remove('show')
    toggle?.setAttribute('aria-expanded', 'false')
}

function onToggleLoginProviders(checked) {
    showLoginProviders.value = Boolean(checked)
    if (!showLoginProviders.value) {
        if (workerTypeFilter.value === 'both') workerTypeFilter.value = ''
        if (parseRoleFilterKey(workerRoleFilter.value).kind === 'sys') workerRoleFilter.value = ''
    }
}

function pickWorkerFilter(kind, value, event) {
    if (kind === 'type') {
        workerTypeFilter.value = value
        if (value === 'both') showLoginProviders.value = true
        else if (value === 'provider_only') {
            showLoginProviders.value = false
            if (parseRoleFilterKey(workerRoleFilter.value).kind === 'sys') workerRoleFilter.value = ''
        }
    } else if (kind === 'role') {
        workerRoleFilter.value = value
        const parsed = parseRoleFilterKey(value)
        if (parsed.kind === 'sys') {
            showLoginProviders.value = true
            if (workerTypeFilter.value === 'provider_only') workerTypeFilter.value = ''
        } else if (parsed.kind === 'title' && !showLoginProviders.value) {
            const hasNoLoginMatch = workers.value.some((w) => !w.is_login && workerEffectiveTitle(w).toLowerCase() === parsed.titleLower)
            const hasLoginMatch = workers.value.some((w) => w.is_login && workerEffectiveTitle(w).toLowerCase() === parsed.titleLower)
            if (!hasNoLoginMatch && hasLoginMatch) {
                showLoginProviders.value = true
                if (workerTypeFilter.value === 'provider_only') workerTypeFilter.value = ''
            }
        }
    } else if (kind === 'status') {
        workerStatusFilter.value = value
    }
    closeDropdownMenu(event)
}

function clearWorkerFilters() {
    workerFocusFilter.value = ''
    workerSearch.value = ''
    workerTypeFilter.value = ''
    workerRoleFilter.value = ''
    workerStatusFilter.value = 'active'
}

function pickAllFilter(kind, value, event) {
    if (kind === 'focus') allFocusFilter.value = value
    else if (kind === 'type') allTypeFilter.value = value
    else if (kind === 'role') allRoleFilter.value = value
    else if (kind === 'status') allStatusFilter.value = value
    closeDropdownMenu(event)
}

function openDrawerFromMatrix(person, initialTab = 'history') {
    servicesDrawer.value?.open(person, { tab: initialTab })
}

function onDrawerUpdated() {
    getWorkers()
    commissionsTabRef.value?.reload()
}

function setTab(next) {
    if (next === 'commissions' && !canManageCommissions.value) {
        tab.value = 'all'
        router.replace({ query: {} })
        return
    }
    tab.value = VALID_TABS.includes(next) ? next : 'all'
    router.replace({ query: tab.value === 'all' ? {} : { tab: tab.value } })
}

function openUpgradeModal() {
    upgradeModal.value?.open()
}

async function getWorkers() {
    loadingWorkers.value = true
    try {
        const params = canManageCommissions.value ? { with_summary: 1 } : undefined
        const { data } = await ServiceWorkersAPI.list(params)
        workers.value = data.data || []
        if (!rosterTriage.value && data.meta?.roster_triage) rosterTriage.value = data.meta.roster_triage
        if (!rosterCycle.value && data.meta?.roster_cycle) rosterCycle.value = data.meta.roster_cycle
    } catch (error) {
        console.error('Error fetching service workers:', error)
        showError('Could Not Load Service Providers', error.response?.data?.message || 'Please try again.')
    } finally {
        loadingWorkers.value = false
    }
}

// ---- Lifecycle ----
watch(
    () => route.query.tab,
    (nextQueryTab) => {
        const next = String(nextQueryTab || 'all')
        if (next === 'commissions' && !canManageCommissions.value) {
            tab.value = 'all'
            return
        }
        if (VALID_TABS.includes(next) && tab.value !== next) {
            tab.value = next
        }
    },
)

onMounted(() => {
    if (VALID_TABS.includes(String(route.query.tab || ''))) {
        tab.value = String(route.query.tab)
    }
    const queryRole = String(route.query.role || '').toLowerCase()
    if (['owner', 'manager', 'cashier', 'waiter'].includes(queryRole)) {
        roleFilter.value = `sys:${queryRole}`
        allRoleFilter.value = `sys:${queryRole}`
    }
    if (route.query.added === '1') {
        const person = route.query.person ? String(route.query.person) : (tab.value === 'workers' ? 'Service provider' : 'Staff member')
        const pending = route.query.pending ? ` Note: ${String(route.query.pending)} can be finished in their profile.` : ''
        showToast('Added to team', `${person} was saved successfully.${pending}`)
        router.replace({ query: tab.value === 'all' ? {} : { tab: tab.value } })
    }
    getBranches()
    getAllMembers()
    getStaff()
    getWorkers()
})
onBeforeUnmount(() => clearTimeout(searchTimer))
</script>

<style scoped>
.flat-card {
    box-shadow: none !important;
    border: 1px solid #e2e8f0;
}

.staff-hdr-btn {
    height: 38px;
    padding: 0 14px;
    font-size: 13px;
    font-weight: 500;
    line-height: 1;
}

.seat-pill-btn,
.seat-pill-static {
    border: 1px solid #cbd5e1;
    background: #fff;
    color: #334155;
}
.seat-pill-static {
    cursor: default;
}
.seat-pill-btn {
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.seat-pill-btn.is-full {
    background: #fef3c7;
    color: #92400e;
    border-color: #f59e0b;
}
.seat-pill-btn.is-ok:hover {
    background: #eff6ff;
    border-color: #93c5fd;
    color: #1d4ed8;
}

.worker-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
}
.worker-tag.is-worker {
    background: #ecfdf5;
    color: #047857;
    border: 1px solid #6ee7b7;
}
.worker-tag.is-login {
    background: #eff6ff;
    color: #1d4ed8;
    border: 1px solid #93c5fd;
}
.worker-tag.is-active {
    background: #ecfdf5;
    color: #047857;
    border: 1px solid #6ee7b7;
}
.worker-tag.is-inactive {
    background: #fef2f2;
    color: #b91c1c;
    border: 1px solid #fecaca;
}

.svc-chip {
    display: inline-flex;
    align-items: center;
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 11px;
    background: #f8fafc;
    color: #334155;
    border: 1px solid #cbd5e1;
}

.roster-live-dot {
    position: absolute;
    right: -1px;
    bottom: -1px;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #16a34a;
    border: 2px solid #ffffff;
}

.live-inline-dot {
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #16a34a;
    flex-shrink: 0;
}

.roster-flag-btn {
    line-height: 1;
}

.roster-flag-btn:hover .badge {
    filter: brightness(0.95);
}
</style>
