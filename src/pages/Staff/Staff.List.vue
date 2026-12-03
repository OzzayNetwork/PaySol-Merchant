<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                    <h4 class="mb-sm-0 font-size-18 pb-2">Staff</h4>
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
                    <router-link :to="tab === 'workers' ? '/staff/add?mode=worker' : '/staff/add'"
                        class="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap text-white staff-hdr-btn">
                        <Icon icon="ri:user-add-line" class="fs-5 d-flex" />
                        <span class="d-none d-sm-inline">{{ tab === 'workers' ? 'Add Provider' : 'Add Staff' }}</span>
                    </router-link>
                </div>
            </div>
        </div>
    </div>

    <div class="row">
        <div class="col-12">
            <!-- Tabs: System logins vs login-less Service Providers -->
            <nav v-tab-ink class="page-tabs mb-3" role="tablist" aria-label="Team view">
                <button type="button" class="page-tab" :class="{ active: tab === 'staff' }"
                    role="tab" :aria-selected="tab === 'staff'" @click="setTab('staff')">
                    <Icon :icon="tab === 'staff' ? 'ri:shield-user-fill' : 'ri:shield-user-line'" class="fs-5" />
                    <span>System logins</span>
                    <span class="count" :class="{ 'is-zero': !total }">{{ total }}</span>
                </button>
                <button type="button" class="page-tab" :class="{ active: tab === 'workers' }"
                    role="tab" :aria-selected="tab === 'workers'" @click="setTab('workers')">
                    <Icon :icon="tab === 'workers' ? 'ri:tools-fill' : 'ri:tools-line'" class="fs-5" />
                    <span>Service providers</span>
                    <span class="count" :class="{ 'is-zero': !loginLessWorkersCount }">{{ loginLessWorkersCount }}</span>
                </button>
            </nav>

            <!-- Seat cap prompt banner when at plan login cap -->
            <div v-if="seatUsage?.at_limit && tab === 'staff'" class="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 py-2 px-3">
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
                    <router-link to="/staff/add?mode=worker" class="btn btn-sm btn-soft-secondary">Add provider (no login)</router-link>
                    <button type="button" class="btn btn-sm btn-primary" @click="openUpgradeModal">Upgrade plan</button>
                </div>
            </div>

            <div v-if="tab === 'staff'" class="card flat-card">
                <!-- Toolbar: refresh, search, role, status, columns -->
                <div class="card-body border-bottom">
                    <div class="d-flex gap-2 gap-md-3 align-items-center">
                        <!-- Refresh -->
                        <div>
                            <button @click="reload()" type="button"
                                class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle">
                                <span class="avatar-title bg-transparent text-reset">
                                    <Icon title="Refresh the staff list" icon="boxicons:refresh-ccw" class="fs-4" />
                                </span>
                            </button>
                        </div>

                        <!-- Search -->
                        <div class="flex-grow-1" style="min-width: 0;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form @submit.prevent="reload()" class="input-group bg-light rounded pb-0 flex-nowrap">
                                        <div class="flex-grow-1">
                                            <input style="border-radius: 0px; padding-right: 35px;" type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search by name, phone, email..." spellcheck="false"
                                                aria-label="Search staff" v-model="searchQuery" @input="onSearch">
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i v-if="searchQuery != ''" title="Clear search" style="right: 15px; left:unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="searchQuery = ''; reload();"></i>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <!-- Phones & tablets: both filters in one menu -->
                        <div class="position-relative d-flex d-lg-none">
                            <button type="button" title="Filter the staff list"
                                class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                                data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                                <span class="avatar-title bg-transparent text-reset"><i class="mdi mdi-filter-variant fs-4"></i></span>
                                <span v-if="roleFilter || statusFilter" class="filter-dot"></span>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 220px;">
                                <h6 class="dropdown-header">Role</h6>
                                <a v-for="r in roleOptions" :key="`m-r-${r.key}`" href="javascript:void(0);" class="dropdown-item"
                                    :class="{ active: roleFilter === r.key }" @click="setRole(r.key)">{{ r.label }}</a>
                                <div class="dropdown-divider"></div>
                                <h6 class="dropdown-header">Status</h6>
                                <a v-for="s in statusOptions" :key="`m-s-${s.key}`" href="javascript:void(0);" class="dropdown-item"
                                    :class="{ active: statusFilter === s.key }" @click="setStatus(s.key)">{{ s.label }}</a>
                            </div>
                        </div>

                        <!-- Role filter -->
                        <div class="position-relative d-none d-lg-flex">
                            <button class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2" type="button"
                                data-bs-toggle="dropdown" aria-expanded="false">
                                <Icon :icon="roleFilter ? (ROLE_META[roleFilter]?.iconActive) : 'ri:team-line'" class="fs-4" />
                                <span>{{ roleFilter ? roleLabel(roleFilter) : 'Role' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu p-2" style="min-width: 200px;">
                                <a v-for="r in roleOptions" :key="r.key" href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2" :class="{ active: roleFilter === r.key }" @click="setRole(r.key)">
                                    {{ r.label }}
                                    <span v-if="r.count != null" class="ms-auto text-muted small">{{ r.count }}</span>
                                </a>
                            </div>
                        </div>

                        <!-- Status filter -->
                        <div class="position-relative d-none d-lg-flex">
                            <button class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2" type="button"
                                data-bs-toggle="dropdown" aria-expanded="false">
                                <i class="mdi mdi-toggle-switch-outline fs-4"></i>
                                <span>{{ statusFilter ? statusMeta(statusFilter).label : 'Status' }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu p-2" style="min-width: 180px;">
                                <a v-for="s in statusOptions" :key="s.key" href="javascript:void(0);"
                                    class="dropdown-item d-flex align-items-center gap-2" :class="{ active: statusFilter === s.key }" @click="setStatus(s.key)">
                                    {{ s.label }}
                                    <span v-if="s.count != null" class="ms-auto text-muted small">{{ s.count }}</span>
                                </a>
                            </div>
                        </div>

                        <!-- Columns -->
                        <div class="position-relative d-none d-lg-flex">
                            <button title="Choose the columns to show" class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2"
                                type="button" data-bs-toggle="dropdown" aria-expanded="false">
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

                <!-- "Showing X of Y" and the filters in use -->
                <div class="card-body py-2 border-bottom d-flex flex-wrap align-items-center gap-2 font-size-13">
                    <div v-if="loading && !staff.length"><SkeletonLoader type="text" :lines="1" height="10px" width="150px" /></div>
                    <span v-else class="text-muted">Showing <span class="fw-bold text-black">{{ staff.length }}</span> of <span class="fw-bold text-black">{{ total }}</span> {{ total === 1 ? 'person' : 'people' }}</span>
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
                    <!-- Empty state -->
                    <div v-if="!loading && !staff.length" class="text-center p-5">
                        <Icon icon="ri:team-line" class="text-black opacity-25" style="font-size: 120px;" />
                        <h4 class="fw-bold text-dark mb-2">{{ hasFilters ? 'Nobody matches' : 'Just you so far' }}</h4>
                        <p class="text-muted mb-3">{{ hasFilters ? 'Nobody matches your search or filters.' : 'Add your managers, cashiers and waiters so each sale is recorded against the person who made it.' }}</p>
                        <router-link v-if="!hasFilters" to="/staff/add" class="btn btn-primary">Add Staff</router-link>
                    </div>

                    <template v-else>
                        <!-- Tablets and up: the table -->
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
                                        <th></th>
                                    </tr>
                                </thead>

                                <!-- Rows -->
                                <tbody v-if="!(loading && page === 1)">
                                    <tr v-for="p in staff" :key="p.id" class="staff-row" @click="openPerson(p)">
                                        <td>
                                            <div class="d-flex gap-2 align-items-center">
                                                <div class="avatar-xs flex-shrink-0">
                                                    <img v-if="p.profile_photo_url" :src="p.profile_photo_url" :alt="p.name" class="rounded-circle object-fit-cover w-100 h-100" />
                                                    <span v-else class="avatar-title rounded-circle fw-semibold font-size-11" :class="ROLE_META[p.role]?.tint || 'bg-light text-muted'">{{ initialsOf(p.name) }}</span>
                                                </div>
                                                <div class="min-w-0">
                                                    <span class="d-block fw-bold text-dark text-truncate">{{ p.name }} <small v-if="isMe(p)" class="text-muted fw-normal">(you)</small></span>
                                                    <span class="text-muted font-size-12 text-truncate d-block">{{ p.email || '—' }}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td v-if="col('role')" class="text-nowrap">
                                            <Icon :icon="ROLE_META[p.role]?.icon" class="me-1 align-middle" /> {{ p.role_label || roleLabel(p.role) }}
                                        </td>
                                        <td v-if="col('branches')" class="text-truncate" style="max-width: 200px;" :title="branchNames(p.branch_scope, branches)">{{ branchNames(p.branch_scope, branches) }}</td>
                                        <td v-if="col('phone')" class="text-nowrap">{{ p.phone }}</td>
                                        <td v-if="col('signin')" class="text-nowrap">
                                            <span v-if="p.can_use_pin"><Icon icon="ri:lock-password-line" class="me-1 align-middle" />PIN</span>
                                            <span v-else-if="p.role === 'owner' || p.role === 'manager'"><Icon icon="ri:key-2-line" class="me-1 align-middle" />Password</span>
                                            <span v-else class="text-muted">No PIN yet</span>
                                        </td>
                                        <td v-if="col('status')">
                                            <span class="badge rounded-pill font-size-12 px-2" :class="statusMeta(p.membership_status).cls">{{ p.membership_status_label || statusMeta(p.membership_status).label }}</span>
                                        </td>
                                        <td v-if="col('joined')" class="text-nowrap" :title="p.joined_at ? formatDateTime(p.joined_at) : ''">{{ p.joined_at ? smartDate(p.joined_at) : '—' }}</td>
                                        <td v-if="col('lastSeen')" class="text-nowrap" :title="p.last_seen_at ? formatDateTime(p.last_seen_at) : ''">{{ p.last_seen_at ? smartDate(p.last_seen_at) : 'Never' }}</td>
                                        <!-- Actions -->
                                        <td @click.stop>
                                            <div class="dropdown">
                                                <a href="javascript:void(0);" title="More actions" class="text-decoration-none text-black waves-effect px-2 rounded font-size-20"
                                                    data-bs-toggle="dropdown"><i class="bx bx-dots-horizontal-rounded"></i></a>
                                                <ul class="dropdown-menu dropdown-menu-end p-2">
                                                    <li><router-link class="dropdown-item d-flex py-2" :to="`/staff/${p.id}`"><Icon icon="ri:information-line" class="me-2 fs-5" /> View details</router-link></li>
                                                    <template v-if="canManage(p)">
                                                        <li><router-link class="dropdown-item d-flex py-2" :to="{ path: `/staff/${p.id}`, query: { tab: 'access' } }"><Icon icon="ri:edit-line" class="me-2 fs-5" /> Edit role &amp; access</router-link></li>
                                                        <li v-if="p.membership_status !== 'suspended'"><a class="dropdown-item d-flex py-2 text-danger" href="javascript:void(0);" @click="ask(p, 'suspend')"><Icon icon="ri:user-forbid-line" class="me-2 fs-5" /> Suspend</a></li>
                                                        <li v-else><a class="dropdown-item d-flex py-2" href="javascript:void(0);" @click="ask(p, 'reactivate')"><Icon icon="ri:user-follow-line" class="me-2 fs-5" /> Reactivate</a></li>
                                                        <li><hr class="dropdown-divider"></li>
                                                        <li><a class="dropdown-item d-flex py-2 text-danger" href="javascript:void(0);" @click="ask(p, 'remove')"><Icon icon="ri:delete-bin-line" class="me-2 fs-5" /> Remove from business</a></li>
                                                    </template>
                                                </ul>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>

                                <!-- Skeleton rows -->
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

                        <!-- Phones: cards -->
                        <div class="d-md-none">
                            <template v-if="loading && page === 1">
                                <div v-for="n in 4" :key="`skc-${n}`" class="p-3 border-bottom"><SkeletonLoader type="text" :lines="2" height="12px" /></div>
                            </template>
                            <div v-for="p in staff" :key="`c-${p.id}`" class="staff-card" @click="openPerson(p)">
                                <div class="avatar-sm flex-shrink-0">
                                    <img v-if="p.profile_photo_url" :src="p.profile_photo_url" :alt="p.name" class="rounded-circle object-fit-cover w-100 h-100" />
                                    <span v-else class="avatar-title rounded-circle fw-semibold" :class="ROLE_META[p.role]?.tint || 'bg-light text-muted'">{{ initialsOf(p.name) }}</span>
                                </div>
                                <div class="flex-grow-1 min-w-0">
                                    <div class="d-flex align-items-center gap-2">
                                        <span class="fw-bold text-dark text-truncate">{{ p.name }}</span>
                                        <span class="badge rounded-pill font-size-11 px-2 ms-auto flex-shrink-0" :class="statusMeta(p.membership_status).cls">{{ statusMeta(p.membership_status).label }}</span>
                                    </div>
                                    <small class="d-block text-muted text-truncate">{{ p.role_label || roleLabel(p.role) }} · {{ branchNames(p.branch_scope, branches) }}</small>
                                    <small class="d-block text-muted">{{ p.phone }} · {{ p.last_seen_at ? `seen ${smartDate(p.last_seen_at)}` : 'never signed in' }}</small>
                                </div>
                            </div>
                        </div>

                        <!-- Load more / the end -->
                        <div class="p-3 text-center">
                            <button v-if="hasMore" class="btn btn-primary" :disabled="loading" @click="loadMore">Load more</button>
                            <p v-else-if="staff.length" class="text-muted mb-0 small"><i class="bx bx-check-circle text-success me-1"></i>Showing all {{ total }} {{ total === 1 ? 'person' : 'people' }}</p>
                        </div>
                    </template>
                </div>
            </div>

            <!-- ================= Service Providers (no-login workers + optional providers with logins) ================= -->
            <div v-else class="card flat-card">
                <div class="card-body border-bottom">
                    <div class="d-flex flex-wrap gap-2 gap-md-3 align-items-center">
                        <button @click="getWorkers()" type="button" title="Refresh service providers"
                            class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0">
                            <span class="avatar-title bg-transparent text-reset">
                                <Icon icon="boxicons:refresh-ccw" class="fs-4" />
                            </span>
                        </button>

                        <div class="flex-grow-1" style="min-width: 180px;">
                            <div class="search-box mb-0 me-0">
                                <div class="position-relative">
                                    <form @submit.prevent="getWorkers()" class="input-group bg-light rounded pb-0 flex-nowrap">
                                        <div class="flex-grow-1">
                                            <input style="border-radius: 0px; padding-right: 35px;" type="text"
                                                class="form-control bg-light rounded flex-grow-1"
                                                placeholder="Search providers by name, phone, role..." spellcheck="false"
                                                aria-label="Search service providers" v-model="workerSearch">
                                            <i class="bx bx-search-alt search-icon fs-4"></i>
                                            <i v-if="workerSearch" title="Clear search" style="right: 15px; left:unset;"
                                                class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                                @click="workerSearch = ''"></i>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <div class="position-relative">
                            <button class="d-flex align-items-center fw-bold btn btn-light gap-2" type="button"
                                data-bs-toggle="dropdown" aria-expanded="false">
                                <Icon icon="ri:checkbox-circle-line" class="fs-5" />
                                <span>{{ workerStatusFilter === 'active' ? 'Active' : (workerStatusFilter === 'inactive' ? 'Inactive' : 'All statuses') }}</span>
                                <i class="mdi mdi-chevron-down fs-4"></i>
                            </button>
                            <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 170px;">
                                <a href="javascript:void(0);" class="dropdown-item" :class="{ active: workerStatusFilter === 'active' }" @click="workerStatusFilter = 'active'">Active</a>
                                <a href="javascript:void(0);" class="dropdown-item" :class="{ active: workerStatusFilter === 'all' }" @click="workerStatusFilter = 'all'">All statuses</a>
                                <a href="javascript:void(0);" class="dropdown-item" :class="{ active: workerStatusFilter === 'inactive' }" @click="workerStatusFilter = 'inactive'">Inactive</a>
                            </div>
                        </div>

                        <div class="form-check form-switch mb-0 ms-auto ms-md-0">
                            <input id="showLoginProviders" v-model="showLoginProviders" class="form-check-input" type="checkbox" role="switch">
                            <label class="form-check-label font-size-12 text-muted" for="showLoginProviders">Also show login staff</label>
                        </div>
                    </div>
                </div>

                <div class="card-body p-0">
                    <div class="px-3 py-2 border-bottom worker-subbar d-flex flex-wrap align-items-center justify-content-between gap-2 font-size-12">
                        <span>
                            <strong>{{ filteredWorkers.length }}</strong>
                            {{ filteredWorkers.length === 1 ? 'service provider' : 'service providers' }}
                            <template v-if="!showLoginProviders"> · no-login workers are unlimited on every plan</template>
                        </span>
                        <router-link to="/staff/add?mode=worker" class="fw-semibold text-primary text-decoration-none">
                            + Add service provider (no login)
                        </router-link>
                    </div>

                    <!-- Desktop table -->
                    <div class="d-none d-md-block table-responsive">
                        <table class="table table-hover align-middle mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th>Provider</th>
                                    <th>Phone</th>
                                    <th>Home branch</th>
                                    <th>Services &amp; cuts</th>
                                    <th>Status</th>
                                    <th class="text-end">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template v-if="loadingWorkers">
                                    <tr v-for="n in 4" :key="`wsk-${n}`">
                                        <td v-for="c in 6" :key="c"><SkeletonLoader type="text" :lines="1" height="10px" width="80px" /></td>
                                    </tr>
                                </template>
                                <tr v-else-if="!filteredWorkers.length">
                                    <td colspan="6" class="text-center py-5">
                                        <div class="text-muted mb-2">
                                            {{ workers.length ? 'No service providers match your search or filter.' : 'No service providers added yet.' }}
                                        </div>
                                        <router-link to="/staff/add?mode=worker" class="btn btn-sm btn-primary">
                                            <Icon icon="ri:add-line" class="me-1" /> Add service provider (no login)
                                        </router-link>
                                    </td>
                                </tr>
                                <tr v-else v-for="w in filteredWorkers" :key="w.id">
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <div class="avatar-xs flex-shrink-0">
                                                <img v-if="w.profile_photo_url" :src="w.profile_photo_url" :alt="w.name" class="rounded-circle object-fit-cover w-100 h-100" />
                                                <span v-else class="avatar-title rounded-circle bg-soft-secondary text-secondary font-size-12 fw-semibold">
                                                    {{ initialsOf(w.name) }}
                                                </span>
                                            </div>
                                            <div class="min-w-0">
                                                <div class="fw-semibold text-dark text-truncate">{{ w.name }}</div>
                                                <div class="d-flex flex-wrap align-items-center gap-1 mt-1">
                                                    <span v-if="w.job_title" class="font-size-12 text-muted">{{ w.job_title }}</span>
                                                    <span class="worker-tag" :class="w.is_login ? 'is-login' : 'is-worker'">
                                                        <Icon :icon="w.is_login ? 'ri:login-circle-line' : 'ri:tools-line'" />
                                                        <span>{{ w.is_login ? 'Has login' : 'No login' }}</span>
                                                    </span>
                                                </div>
                                            </div>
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
                                            {{ w.is_active ? 'Active' : 'Inactive' }}
                                        </span>
                                    </td>
                                    <td class="text-end text-nowrap">
                                        <button
                                            type="button"
                                            class="btn btn-sm"
                                            :class="w.is_active ? 'btn-soft-danger' : 'btn-soft-success'"
                                            :disabled="togglingWorkerId === w.id"
                                            @click="toggleWorkerActive(w)"
                                        >
                                            <span v-if="togglingWorkerId === w.id" class="spinner-border spinner-border-sm me-1"></span>
                                            {{ w.is_active ? 'Deactivate' : 'Reactivate' }}
                                        </button>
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
                        <div v-else v-for="w in filteredWorkers" :key="`wm-${w.id}`" class="p-3 border-bottom">
                            <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
                                <div class="d-flex align-items-center gap-2 min-w-0">
                                    <div class="avatar-xs flex-shrink-0">
                                        <img v-if="w.profile_photo_url" :src="w.profile_photo_url" :alt="w.name" class="rounded-circle object-fit-cover w-100 h-100" />
                                        <span v-else class="avatar-title rounded-circle bg-soft-secondary text-secondary font-size-12 fw-semibold">
                                            {{ initialsOf(w.name) }}
                                        </span>
                                    </div>
                                    <div class="min-w-0">
                                        <div class="fw-semibold text-dark text-truncate">{{ w.name }}</div>
                                        <small class="text-muted">{{ w.job_title || 'Service provider' }}</small>
                                    </div>
                                </div>
                                <span class="worker-tag" :class="w.is_active ? 'is-active' : 'is-inactive'">
                                    {{ w.is_active ? 'Active' : 'Inactive' }}
                                </span>
                            </div>
                            <div class="d-flex flex-wrap gap-2 font-size-12 text-muted mb-2">
                                <span v-if="w.phone"><Icon icon="ri:phone-line" class="me-1" />{{ w.phone }}</span>
                                <span><Icon icon="ri:store-2-line" class="me-1" />{{ w.branch?.name || 'Any branch' }}</span>
                                <span class="worker-tag" :class="w.is_login ? 'is-login' : 'is-worker'">
                                    {{ w.is_login ? 'Has login' : 'No login' }}
                                </span>
                            </div>
                            <div v-if="w.services?.length" class="d-flex flex-wrap gap-1 mb-2">
                                <span v-for="s in w.services.slice(0, 3)" :key="s.product_id" class="svc-chip">{{ s.name }}</span>
                            </div>
                            <div class="text-end">
                                <button
                                    type="button"
                                    class="btn btn-sm"
                                    :class="w.is_active ? 'btn-soft-danger' : 'btn-soft-success'"
                                    :disabled="togglingWorkerId === w.id"
                                    @click="toggleWorkerActive(w)"
                                >
                                    <span v-if="togglingWorkerId === w.id" class="spinner-border spinner-border-sm me-1"></span>
                                    {{ w.is_active ? 'Deactivate' : 'Reactivate' }}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Suspend / reactivate / remove -->
    <StaffActionModal ref="actionModal" @done="onActionDone" />

    <!-- Tier upgrade comparison modal -->
    <StaffPlanUpgradeModal
        ref="upgradeModal"
        :seat-usage="seatUsage"
        @copied="(msg) => showToast('Upgrade details copied', msg)"
    />

    <ImageToast :status="toastStatus" :title="toastTitle" :message="toastMessage" :image="toastImage"
        :imageHeight="70" @hide="toastStatus = null" />
</template>

<script setup>
// ---------------------------------------------------------------
// Staff.List — everyone who works at this business (owner and manager only).
// Modelled on the console's Team.List.
//
// API: GET /tenant/staff (search, role, status, sort_by, sort_order, page;
// meta.counts feeds the filter counts), GET /tenant/branches (branch names
// for "Works at"). Row actions go through StaffAction.modal (suspend,
// reactivate, remove). The owner and your own row have no actions.
// A row opens Staff.Details (/staff/:id); "Edit" opens it with ?do=edit.
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'

// API
import StaffAPI from '@/api/staff'
import ServiceWorkersAPI from '@/api/serviceWorkers'
import BranchesAPI from '@/api/branches'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ImageToast from '@/components/ImageToast.vue'
import StaffActionModal from './components/StaffAction.modal.vue'
import StaffPlanUpgradeModal from './components/StaffPlanUpgradeModal.vue'

// Utils
import { formatDateTime, smartDate } from '@/utils/dates'
import { ROLE_META, roleLabel, statusMeta, initialsOf, branchNames, planIcon } from './helpers/staffMeta'
import { useAuthStore } from '@/stores/auth'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

// Tabs & seat usage
const tab = ref('staff')
const seatUsage = ref(null)
const upgradeModal = ref(null)

// Data
const staff = ref([])
const workers = ref([])
const branches = ref([])
const counts = ref(null)
const loading = ref(false)
const loadingWorkers = ref(false)
const workerSearch = ref('')
const workerStatusFilter = ref('active')
const showLoginProviders = ref(false)
const togglingWorkerId = ref(null)

// Paging
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const hasMore = computed(() => page.value < lastPage.value)

// Filters and sort
const searchQuery = ref('')
const roleFilter = ref('')
const statusFilter = ref('')
const sortBy = ref('name')
const sortOrder = ref('asc')
const sortIcon = computed(() => (sortOrder.value === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down'))
const hasFilters = computed(() => !!(searchQuery.value.trim() || roleFilter.value || statusFilter.value))

// Columns the person can hide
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

// Modal
const actionModal = ref(null)

// Toast
const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
const toastImage = ref(null)

// ---- Filter options, with counts from meta.counts ----
const roleOptions = computed(() => [
    { key: '', label: 'All roles', count: counts.value?.total ?? null },
    ...['owner', 'manager', 'cashier', 'waiter'].map((k) => ({ key: k, label: ROLE_META[k].label, count: counts.value?.by_role?.[k] ?? null })),
])
const statusOptions = computed(() => [
    { key: '', label: 'Any status', count: null },
    ...['active', 'invited', 'suspended'].map((k) => ({ key: k, label: statusMeta(k).label, count: counts.value?.[k] ?? null })),
])

// "Filters in use"
const chips = computed(() => {
    const out = []
    if (roleFilter.value) out.push({ key: 'role', label: roleLabel(roleFilter.value), clear: () => setRole('') })
    if (statusFilter.value) out.push({ key: 'status', label: statusMeta(statusFilter.value).label, clear: () => setStatus('') })
    if (searchQuery.value.trim()) out.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = ''; reload() } })
    return out
})

// ---- Who may act on whom ----
const isMe = (p) => p.user_id === authStore.user?.id
// Nobody acts on the owner or on themselves here (the API refuses the owner anyway)
const canManage = (p) => p.role !== 'owner' && !isMe(p)

// ---- Fetch ----
async function getStaff(more = false) {
    loading.value = true
    try {
        const params = { page: page.value, per_page: 25, sort_by: sortBy.value, sort_order: sortOrder.value }
        if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
        if (roleFilter.value) params.role = roleFilter.value
        if (statusFilter.value) params.status = statusFilter.value
        const { data } = await StaffAPI.list(params)
        staff.value = more ? [...staff.value, ...(data.data || [])] : (data.data || [])
        lastPage.value = data.meta?.last_page || 1
        total.value = data.meta?.total ?? staff.value.length
        counts.value = data.meta?.counts || counts.value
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
        // Names fall back to "N branches"; the list still works
        console.error('Error fetching branches:', error)
    }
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

// Search waits for typing to pause
let searchTimer = null
function onSearch() {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(reload, 400)
}

function setRole(key) { roleFilter.value = key; reload() }
function setStatus(key) { statusFilter.value = key; reload() }
function clearAll() { roleFilter.value = ''; statusFilter.value = ''; searchQuery.value = ''; reload() }

// Sorting asks the API again (only one page is loaded)
function sort(field) {
    if (sortBy.value === field) sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    else { sortBy.value = field; sortOrder.value = field === 'name' || field === 'role' ? 'asc' : 'desc' }
    reload()
}

function openPerson(p) {
    router.push(`/staff/${p.id}`)
}

// ---- Suspend / reactivate / remove ----
function ask(p, action) {
    actionModal.value?.open(p, action)
}

function onActionDone({ person, action, data }) {
    if (action === 'remove') {
        staff.value = staff.value.filter((x) => x.id !== person.id)
        total.value = Math.max(0, total.value - 1)
        showToast('Removed', `${person.name} no longer works at this business.`)
    } else {
        const i = staff.value.findIndex((x) => x.id === person.id)
        if (i !== -1 && data) staff.value[i] = data
        showToast(action === 'suspend' ? 'Suspended' : 'Reactivated',
            action === 'suspend' ? `${person.name} can't sign in here until reactivated.` : `${person.name} can sign in again.`)
    }
    // The filter counts changed (and the row may now fall outside a status filter)
    reload()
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

const filteredWorkers = computed(() => {
    const q = workerSearch.value.trim().toLowerCase()
    return workers.value.filter((w) => {
        if (!showLoginProviders.value && w.is_login) return false
        if (workerStatusFilter.value === 'active' && !w.is_active) return false
        if (workerStatusFilter.value === 'inactive' && w.is_active) return false
        if (!q) return true
        return [w.name, w.phone, w.job_title, w.branch?.name].some((v) => String(v || '').toLowerCase().includes(q))
    })
})

function setTab(next) {
    tab.value = next
    router.replace({ query: next === 'workers' ? { tab: 'workers' } : {} })
}

function openUpgradeModal() {
    upgradeModal.value?.open()
}

async function getWorkers() {
    loadingWorkers.value = true
    try {
        const { data } = await ServiceWorkersAPI.list()
        workers.value = data.data || []
    } catch (error) {
        console.error('Error fetching service workers:', error)
        showError('Could Not Load Service Providers', error.response?.data?.message || 'Please try again.')
    } finally {
        loadingWorkers.value = false
    }
}

async function toggleWorkerActive(w) {
    togglingWorkerId.value = w.id
    try {
        if (w.is_active) {
            await ServiceWorkersAPI.remove(w.id)
            w.is_active = false
            showToast('Provider deactivated', `${w.name} can no longer be assigned to new services.`)
        } else {
            await ServiceWorkersAPI.update(w.id, { is_active: true })
            w.is_active = true
            showToast('Provider reactivated', `${w.name} is active again.`)
        }
    } catch (error) {
        console.error('Error toggling worker status:', error)
        showError('Could Not Update Provider', error.response?.data?.message || 'Please try again.')
    } finally {
        togglingWorkerId.value = null
    }
}

// ---- Lifecycle ----
onMounted(() => {
    if (route.query.tab === 'workers') tab.value = 'workers'
    if (route.query.added === '1') {
        const person = route.query.person ? String(route.query.person) : (tab.value === 'workers' ? 'Service provider' : 'Staff member')
        const pending = route.query.pending ? ` Note: ${String(route.query.pending)} can be finished in their profile.` : ''
        showToast('Added to team', `${person} was saved successfully.${pending}`)
        router.replace({ query: tab.value === 'workers' ? { tab: 'workers' } : {} })
    }
    getBranches()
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
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #cbd5e1;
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

.worker-subbar {
    background: #f8fafc;
    color: #475569;
}
</style>
