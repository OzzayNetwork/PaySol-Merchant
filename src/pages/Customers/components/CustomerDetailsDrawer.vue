<template>
    <div
        id="customerDetailsDrawer"
        ref="drawerEl"
        class="offcanvas offcanvas-end ps-customer-drawer border-0 shadow"
        tabindex="-1"
        aria-labelledby="customerDetailsDrawerLabel"
    >
        <!-- Header -->
        <div class="offcanvas-header bg-white border-bottom py-3 px-4 align-items-start gap-2">
            <div class="d-flex align-items-center gap-3 min-w-0">
                <div class="avatar-sm flex-shrink-0">
                    <span class="avatar-title rounded-circle bg-soft-primary text-primary fw-semibold font-size-13">
                        {{ initialsOf(active?.name || '') }}
                    </span>
                </div>
                <div class="min-w-0">
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <h5
                            id="customerDetailsDrawerLabel"
                            class="offcanvas-title font-size-16 fw-bold mb-0 text-dark text-truncate"
                            style="max-width: 260px;"
                        >
                            {{ active?.name || 'Customer profile' }}
                        </h5>
                        <span
                            class="badge font-size-10 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                            :style="riskBadgeStyle"
                        >
                            <Icon :icon="risk.icon" />{{ risk.label }}
                        </span>
                    </div>
                    <div class="font-size-12 text-muted mt-1 text-truncate">{{ subtitleText }}</div>
                </div>
            </div>
            <div class="d-flex align-items-center gap-1 flex-shrink-0">
                <button
                    v-if="active?.id"
                    type="button"
                    class="btn btn-sm btn-white d-inline-flex align-items-center gap-1 fw-semibold"
                    title="Edit details"
                    @click="onEdit"
                >
                    <Icon icon="ri:edit-line" /><span class="d-none d-sm-inline">Edit</span>
                </button>
                <button type="button" class="btn-close shadow-none ms-1" data-bs-dismiss="offcanvas" aria-label="Close"></button>
            </div>
        </div>

        <!-- Body -->
        <div class="offcanvas-body p-0 bg-white">
            <div v-if="loading && !detail" class="p-4">
                <div class="row g-2 mb-3">
                    <div v-for="n in 3" :key="`cdsk-${n}`" class="col-4">
                        <SkeletonLoader width="100%" height="64px" custom-radius="8px" />
                    </div>
                </div>
                <SkeletonLoader type="text" :lines="5" height="14px" />
            </div>

            <div v-else-if="loadError" class="p-4 text-center">
                <Icon icon="ri:error-warning-fill" class="text-danger fs-1 mb-2" />
                <p class="text-muted mb-3">{{ loadError }}</p>
                <button type="button" class="btn btn-sm btn-white" @click="loadDetail">Retry</button>
            </div>

            <template v-else-if="active">
                <!-- 3-box KPI strip -->
                <div class="p-3 p-md-4 pb-2">
                    <div class="row g-2">
                        <div class="col-4">
                            <div class="rounded-2 p-2 p-md-3 ps-drawer-stat h-100 d-flex align-items-center justify-content-between gap-2">
                                <div class="min-w-0">
                                    <small class="text-muted d-block text-truncate">Loyalty pts</small>
                                    <div class="fs-5 fw-bold text-dark ledger-day-num">{{ Number(active.loyalty_points ?? 0).toLocaleString('en-KE') }}</div>
                                </div>
                                <span class="avatar-xs flex-shrink-0 d-none d-sm-inline-flex">
                                    <span class="avatar-title rounded-circle tone-chip font-size-15" style="--tone: #8b5cf6;">
                                        <Icon icon="ri:gift-fill" />
                                    </span>
                                </span>
                            </div>
                        </div>
                        <div class="col-4">
                            <div
                                class="rounded-2 p-2 p-md-3 h-100 d-flex align-items-center justify-content-between gap-2"
                                :class="owed > 0 ? 'ps-drawer-stat-danger' : 'ps-drawer-stat'"
                            >
                                <div class="min-w-0">
                                    <small class="d-block text-truncate" :class="owed > 0 ? 'text-danger fw-medium' : 'text-muted'">Owed to you</small>
                                    <div class="fs-6 fs-md-5 fw-bold ledger-day-num text-truncate" :class="owed > 0 ? 'text-danger' : 'text-dark'">
                                        {{ formatKES(owed, { decimals: 0 }) }}
                                    </div>
                                </div>
                                <span class="avatar-xs flex-shrink-0 d-none d-sm-inline-flex">
                                    <span class="avatar-title rounded-circle tone-chip font-size-15" :style="{ '--tone': owed > 0 ? '#ef4444' : '#64748b' }">
                                        <Icon icon="ri:wallet-3-fill" />
                                    </span>
                                </span>
                            </div>
                        </div>
                        <div class="col-4">
                            <div class="rounded-2 p-2 p-md-3 ps-drawer-stat h-100 d-flex align-items-center justify-content-between gap-2">
                                <div class="min-w-0">
                                    <small class="text-muted d-block text-truncate">Open tabs</small>
                                    <div class="fs-5 fw-bold ledger-day-num" :class="(active.overdue_tabs_count ?? 0) > 0 ? 'text-warning' : 'text-dark'">
                                        {{ active.open_tabs_count ?? 0 }}
                                    </div>
                                </div>
                                <span class="avatar-xs flex-shrink-0 d-none d-sm-inline-flex">
                                    <span class="avatar-title rounded-circle tone-chip font-size-15" style="--tone: #f59e0b;">
                                        <Icon icon="ri:bill-fill" />
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div
                        v-if="(active.overdue_tabs_count ?? 0) > 0"
                        class="mt-2 px-3 py-2 rounded-2 bg-warning-subtle text-warning-emphasis font-size-12 d-flex align-items-center gap-2"
                    >
                        <Icon icon="ri:time-fill" class="flex-shrink-0" />
                        <span>{{ active.overdue_tabs_count }} overdue {{ active.overdue_tabs_count === 1 ? 'tab' : 'tabs' }} past the payment window.</span>
                    </div>
                </div>

                <!-- Tabs -->
                <div class="border-bottom px-3 px-md-4 pt-1 bg-white">
                    <nav v-tab-ink class="page-tabs" role="tablist" aria-label="Customer profile tabs">
                        <button
                            type="button"
                            class="page-tab"
                            :class="{ active: activeTab === 'overview' }"
                            role="tab"
                            :aria-selected="activeTab === 'overview'"
                            @click="activeTab = 'overview'"
                        >
                            <Icon icon="ri:profile-fill" class="fs-5" />
                            <span>Overview</span>
                        </button>
                        <button
                            type="button"
                            class="page-tab"
                            :class="{ active: activeTab === 'habits' }"
                            role="tab"
                            :aria-selected="activeTab === 'habits'"
                            @click="activeTab = 'habits'"
                        >
                            <Icon icon="ri:heart-pulse-fill" class="fs-5" />
                            <span>Habits</span>
                        </button>
                        <button
                            type="button"
                            class="page-tab"
                            :class="{ active: activeTab === 'orders' }"
                            role="tab"
                            :aria-selected="activeTab === 'orders'"
                            @click="activeTab = 'orders'"
                        >
                            <Icon :icon="activeTab === 'orders' ? 'ri:receipt-fill' : 'ri:receipt-fill'" class="fs-5" />
                            <span>Recent orders</span>
                            <span class="badge rounded-pill bg-light text-dark font-size-11 ms-1">{{ orders.length }}</span>
                        </button>
                    </nav>
                </div>

                <!-- Tab 1: Overview -->
                <div v-if="activeTab === 'overview'" class="p-3 p-md-4 d-flex flex-column gap-3">
                    <!-- Open items: unpaid credit sales and quotations waiting for a reply -->
                    <div v-if="active.unpaid_sales_count || active.pending_quotes_count" class="border rounded-2 p-3 open-items">
                        <div class="d-flex align-items-center gap-2 fw-semibold font-size-13 text-dark mb-2">
                            <Icon icon="ri:alarm-warning-fill" class="text-danger" />Needs attention
                        </div>
                        <div v-if="active.unpaid_sales_count" class="d-flex align-items-center justify-content-between gap-2 py-1">
                            <span class="font-size-13 text-dark">
                                {{ active.unpaid_sales_count }} unpaid credit {{ active.unpaid_sales_count === 1 ? 'sale' : 'sales' }}
                            </span>
                            <span class="fw-bold text-danger ledger-day-num">{{ formatKES(active.unpaid_sales_balance, { decimals: 0 }) }}</span>
                        </div>
                        <div v-if="active.pending_quotes_count" class="d-flex align-items-center justify-content-between gap-2 py-1">
                            <span class="font-size-13 text-dark">
                                {{ active.pending_quotes_count }} {{ active.pending_quotes_count === 1 ? 'quotation' : 'quotations' }} waiting for a reply
                                <small v-if="active.pending_quote_soonest_expiry" class="text-muted d-block">Soonest expires {{ formatDate(active.pending_quote_soonest_expiry) }}</small>
                            </span>
                            <router-link
                                :to="{ path: '/sell/quotations', query: { customer: active.id, customer_name: active.name, status: 'sent' } }"
                                class="btn btn-sm btn-white flex-shrink-0"
                                @click="close"
                            >{{ formatKES(active.pending_quotes_value, { decimals: 0 }) }} <Icon icon="ri:arrow-right-s-line" /></router-link>
                        </div>
                    </div>

                    <!-- Organisation details (business customers) -->
                    <div v-if="active.customer_type === 'business'" class="ps-info-card rounded-2 border">
                        <div class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:contacts-book-2-fill" class="me-1" />Contact person</span>
                            <span class="ps-info-val text-truncate">
                                <template v-if="active.contact_person_name">
                                    {{ active.contact_person_name }}<span v-if="active.contact_person_role" class="text-muted"> · {{ active.contact_person_role }}</span>
                                    <a v-if="active.contact_person_phone" :href="`tel:${active.contact_person_phone}`" class="d-block font-size-12 text-decoration-none">{{ active.contact_person_phone }}</a>
                                </template>
                                <span v-else class="text-muted">—</span>
                            </span>
                        </div>
                        <div class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:briefcase-4-fill" class="me-1" />Industry</span>
                            <span class="ps-info-val">{{ active.industry || '—' }}</span>
                        </div>
                        <div class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:calendar-todo-fill" class="me-1" />Payment terms</span>
                            <span class="ps-info-val">{{ paymentTermsLabel(active.payment_terms_days) }}</span>
                        </div>
                    </div>
                    <!-- Loyalty progress -->
                    <div class="border rounded-2 p-3">
                        <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <span class="d-flex align-items-center gap-2 fw-semibold font-size-13 text-dark">
                                <Icon icon="ri:gift-fill" class="text-primary" />Loyalty
                            </span>
                            <span
                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                                :style="{ backgroundColor: `color-mix(in srgb, ${loyalty.tier.tone} 16%, #fff)`, color: loyalty.tier.tone }"
                            >
                                <Icon :icon="loyalty.tier.icon" />{{ loyalty.tier.label }}
                            </span>
                        </div>

                        <div class="d-flex align-items-baseline gap-1 mb-2">
                            <span class="fs-4 fw-bold text-dark ledger-day-num">{{ loyalty.points.toLocaleString('en-KE') }}</span>
                            <small class="text-muted">points</small>
                        </div>

                        <div class="ps-loyalty-track" :aria-label="`${loyalty.pct}% to next tier`">
                            <div class="ps-loyalty-fill" :style="{ width: loyalty.pct + '%', backgroundColor: loyalty.tier.tone }"></div>
                        </div>
                        <div class="d-flex align-items-center justify-content-between gap-2 mt-1">
                            <span class="font-size-11 text-muted d-inline-flex align-items-center gap-1">
                                <Icon :icon="loyalty.tier.icon" :style="{ color: loyalty.tier.tone }" />{{ loyalty.tier.label }}
                            </span>
                            <span v-if="loyalty.isMax" class="font-size-11 fw-semibold text-success">Top tier reached</span>
                            <span v-else class="font-size-11 fw-semibold text-dark">
                                {{ loyalty.toNext.toLocaleString('en-KE') }} pts to {{ loyalty.next.label }}
                            </span>
                            <span v-if="loyalty.next" class="font-size-11 text-muted d-inline-flex align-items-center gap-1">
                                {{ loyalty.next.label }}<Icon :icon="loyalty.next.icon" :style="{ color: loyalty.next.tone }" />
                            </span>
                        </div>
                    </div>

                    <!-- Contact -->
                    <div class="ps-info-card rounded-2 border">
                        <div class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:hashtag" class="me-1" />Customer no.</span>
                            <span class="ps-info-val font-monospace">{{ active.customer_number || '—' }}</span>
                        </div>
                        <div class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:phone-fill" class="me-1" />Phone</span>
                            <span class="ps-info-val">
                                <a v-if="active.phone" :href="`tel:${active.phone}`" class="text-decoration-none">{{ active.phone }}</a>
                                <span v-else class="text-muted">—</span>
                            </span>
                        </div>
                        <div class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:mail-fill" class="me-1" />Email</span>
                            <span class="ps-info-val text-truncate">
                                <a v-if="active.email" :href="`mailto:${active.email}`" class="text-decoration-none">{{ active.email }}</a>
                                <span v-else class="text-muted">—</span>
                            </span>
                        </div>
                        <div class="ps-info-row">
                            <span class="ps-info-key"><Icon :icon="type.icon" class="me-1" />Type</span>
                            <span class="ps-info-val">{{ active.customer_type === 'business' ? 'Organisation' : type.label }}</span>
                        </div>
                        <div v-if="active.customer_type !== 'business'" class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:user-heart-fill" class="me-1" />Gender</span>
                            <span class="ps-info-val" :class="{ 'text-muted': !active.gender }">{{ genderLabel(active.gender) }}</span>
                        </div>
                        <div v-if="active.tax_pin" class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:bank-card-fill" class="me-1" />KRA PIN</span>
                            <span class="ps-info-val font-monospace">{{ active.tax_pin }}</span>
                        </div>
                        <div v-if="birthdayLabel" class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:cake-2-fill" class="me-1" />Birthday</span>
                            <span class="ps-info-val">
                                {{ birthdayLabel }}
                                <span v-if="birthdayIsToday" class="badge bg-soft-success text-success font-size-10 ms-1">Today 🎉</span>
                            </span>
                        </div>
                        <div class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:wallet-fill" class="me-1" />Credit limit</span>
                            <span class="ps-info-val ledger-day-num">{{ formatKES(active.credit_limit || 0, { decimals: 0 }) }}</span>
                        </div>
                        <div class="ps-info-row">
                            <span class="ps-info-key"><Icon icon="ri:calendar-check-fill" class="me-1" />Last visit</span>
                            <span class="ps-info-val">{{ active.last_visit_at ? formatDateTime(active.last_visit_at) : '—' }}</span>
                        </div>
                    </div>

                    <!-- Standing & reliability -->
                    <div class="border rounded-2 p-3">
                        <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <span class="d-flex align-items-center gap-2 fw-semibold font-size-13 text-dark">
                                <Icon icon="ri:shield-star-fill" class="text-primary" />Standing
                            </span>
                            <span
                                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                                :style="riskBadgeStyle"
                            >
                                <Icon :icon="risk.icon" />{{ risk.label }}
                            </span>
                        </div>

                        <template v-if="promptRate !== null">
                            <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
                                <span class="font-size-12 text-muted">Paid on time</span>
                                <span
                                    class="font-size-12 fw-semibold"
                                    :class="promptRate >= 80 ? 'text-success' : (promptRate >= 50 ? 'text-warning' : 'text-danger')"
                                >{{ promptRate }}%</span>
                            </div>
                            <div class="ps-loyalty-track">
                                <div
                                    class="ps-loyalty-fill"
                                    :style="{ width: promptRate + '%', backgroundColor: promptRate >= 80 ? '#10b981' : (promptRate >= 50 ? '#f59e0b' : '#ef4444') }"
                                ></div>
                            </div>
                            <div class="d-flex flex-wrap gap-2 font-size-12 mt-2">
                                <span class="badge bg-light text-dark border rounded-1 px-2 py-1">{{ active.bills_issued_count }} tabs issued</span>
                                <span class="badge bg-success-subtle text-success rounded-1 px-2 py-1">{{ active.bills_paid_promptly ?? 0 }} on time</span>
                                <span v-if="active.overdue_tabs_count" class="badge bg-danger-subtle text-danger rounded-1 px-2 py-1">{{ active.overdue_tabs_count }} overdue</span>
                            </div>
                        </template>
                        <p v-else class="font-size-12 text-muted mb-0">New customer — not enough tab history to rate yet.</p>
                    </div>

                    <!-- Address -->
                    <div v-if="defaultAddress" class="border rounded-2 p-3">
                        <div class="d-flex align-items-center gap-2 fw-semibold font-size-13 text-dark mb-2">
                            <Icon icon="ri:map-pin-2-fill" class="text-primary" />Delivery address
                        </div>
                        <p class="font-size-13 text-muted mb-0">{{ addressLines }}</p>
                        <p v-if="defaultAddress.additional_directions" class="font-size-12 text-muted mt-1 mb-2 fst-italic">
                            {{ defaultAddress.additional_directions }}
                        </p>

                        <EsriMapPreview
                            v-if="defaultAddress.latitude && defaultAddress.longitude"
                            :latitude="defaultAddress.latitude"
                            :longitude="defaultAddress.longitude"
                            :label="defaultAddress.estate_area || defaultAddress.town_city || ''"
                            height="170px"
                        />
                        <p v-else class="font-size-11 text-muted mt-2 mb-0 d-flex align-items-center gap-1">
                            <Icon icon="ri:map-pin-fill" />No pinned location for this address.
                        </p>
                    </div>

                    <!-- Notes -->
                    <div v-if="active.notes" class="px-3 py-2 rounded-2 bg-light font-size-13 text-muted">
                        <Icon icon="ri:sticky-note-fill" class="me-1" />{{ active.notes }}
                    </div>
                </div>

                <!-- Tab: Habits -->
                <div v-else-if="activeTab === 'habits'" class="p-3 p-md-4 d-flex flex-column gap-3">
                    <template v-if="insights && insights.total_orders > 0">
                        <!-- Summary -->
                        <div class="row g-2">
                            <div class="col-4">
                                <div class="rounded-2 p-2 p-md-3 ps-drawer-stat h-100">
                                    <small class="text-muted d-block text-truncate">Orders</small>
                                    <div class="fs-5 fw-bold text-dark ledger-day-num">{{ insights.total_orders }}</div>
                                </div>
                            </div>
                            <div class="col-4">
                                <div class="rounded-2 p-2 p-md-3 ps-drawer-stat h-100">
                                    <small class="text-muted d-block text-truncate">Avg order</small>
                                    <div class="fs-6 fw-bold text-dark ledger-day-num text-truncate">{{ formatKES(insights.avg_order_value || 0, { decimals: 0 }) }}</div>
                                </div>
                            </div>
                            <div class="col-4">
                                <div class="rounded-2 p-2 p-md-3 ps-drawer-stat h-100">
                                    <small class="text-muted d-block text-truncate">Total spend</small>
                                    <div class="fs-6 fw-bold text-success ledger-day-num text-truncate">{{ formatKES(insights.total_spend || 0, { decimals: 0 }) }}</div>
                                </div>
                            </div>
                        </div>

                        <!-- Usuals -->
                        <div class="border rounded-2 p-3">
                            <div class="d-flex align-items-center gap-2 fw-semibold font-size-13 text-dark mb-2">
                                <Icon icon="ri:shopping-bag-3-fill" class="text-primary" />Usuals
                            </div>
                            <div v-if="insights.top_products && insights.top_products.length" class="d-flex flex-column gap-3">
                                <div v-for="p in insights.top_products.slice(0, 5)" :key="p.product_id">
                                    <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
                                        <span class="font-size-14 fw-semibold text-dark text-truncate">{{ p.name }}</span>
                                        <span class="text-nowrap font-size-13 flex-shrink-0">
                                            <span class="fw-bold text-dark">&times;{{ p.orders_count }}</span>
                                            <span class="text-muted">({{ sharePct(p) }}%)</span>
                                        </span>
                                    </div>
                                    <div class="ps-share-track">
                                        <div class="ps-share-fill" :style="{ width: sharePct(p) + '%' }"></div>
                                    </div>
                                </div>
                            </div>
                            <p v-else class="text-muted font-size-12 mb-0">No item history yet.</p>
                        </div>

                        <!-- Visit pattern -->
                        <div class="border rounded-2 p-3">
                            <div class="d-flex align-items-center gap-2 fw-semibold font-size-13 text-dark mb-2">
                                <Icon icon="ri:calendar-2-fill" class="text-primary" />When they come in
                            </div>
                            <p v-if="favouriteSummary" class="font-size-12 text-muted mb-2">{{ favouriteSummary }}</p>
                            <div class="ps-heat">
                                <div class="ps-heat-row">
                                    <span class="ps-heat-daylabel"></span>
                                    <span v-for="s in SLOT_LABELS" :key="s" class="ps-heat-slotlabel">{{ s }}</span>
                                </div>
                                <div v-for="d in DOW_ORDER" :key="d" class="ps-heat-row">
                                    <span class="ps-heat-daylabel">{{ DOW_LABELS[d] }}</span>
                                    <span
                                        v-for="(slot, si) in (insights.visit_buckets[d] || [0,0,0,0])"
                                        :key="si"
                                        class="ps-heat-cell"
                                        :style="{ backgroundColor: heatColor(slot) }"
                                        :title="`${DOW_LABELS[d]} ${SLOT_LABELS[si]}: ${slot} visit${slot === 1 ? '' : 's'}`"
                                    ></span>
                                </div>
                            </div>
                        </div>

                        <p v-if="insights.computed_at" class="font-size-11 text-muted text-center mb-0">
                            Updated {{ formatDateTime(insights.computed_at) }}
                        </p>
                    </template>

                    <div v-else class="border rounded-2 p-4 text-center text-muted">
                        <Icon icon="ri:heart-pulse-line" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                        <div class="fw-semibold text-dark mb-1">No habits yet</div>
                        <p class="small mb-0">Once this customer has a few visits, their usual items and the days &amp; times they show up will appear here.</p>
                    </div>
                </div>

                <!-- Tab 2: Recent orders -->
                <div v-else-if="activeTab === 'orders'" class="p-3 p-md-4">
                    <div v-if="loading" class="py-2"><SkeletonLoader type="text" :lines="4" height="14px" /></div>

                    <div v-else-if="!orders.length" class="border rounded-2 p-4 text-center text-muted">
                        <Icon icon="ri:receipt-fill" class="fs-1 opacity-25 d-block mx-auto mb-2" />
                        <div class="fw-semibold text-dark mb-1">No orders yet</div>
                        <p class="small mb-0">When this customer is attached to a sale at the counter, their last 10 orders show here.</p>
                    </div>

                    <div v-else class="activity-day-box">
                        <div v-for="o in orders" :key="o.id" class="ledger-day-row">
                            <span class="ledger-day-icon"><Icon icon="ri:shopping-bag-3-fill" /></span>
                            <span class="min-w-0 d-flex flex-column gap-1">
                                <span class="d-flex align-items-baseline gap-2 min-w-0">
                                    <router-link
                                        v-if="o.order_number"
                                        :to="{ path: '/sell/receipts', query: { search: o.order_number } }"
                                        class="fw-semibold text-primary text-decoration-none font-monospace font-size-12 flex-shrink-0"
                                        @click="close"
                                    >{{ o.order_number }}</router-link>
                                    <span v-else class="fw-medium text-dark font-size-13">Order</span>
                                </span>
                                <span class="text-muted font-size-11">{{ o.created_at ? formatDateTime(o.created_at) : '—' }}</span>
                            </span>
                            <span class="ledger-col-share text-end text-nowrap">
                                <span class="badge font-size-11 rounded-1" :class="orderStatusMeta(o.payment_status || o.order_status).cls">
                                    {{ orderStatusMeta(o.payment_status || o.order_status).label }}
                                </span>
                            </span>
                            <span class="ledger-col-sales text-end text-nowrap">
                                <span class="d-block text-dark font-size-13 ledger-day-num fw-semibold">{{ formatKES(o.total_amount || 0, { decimals: 0 }) }}</span>
                            </span>
                        </div>
                    </div>
                </div>
            </template>
        </div>

        <!-- Footer -->
        <div class="offcanvas-footer bg-white border-top px-4 py-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <a
                v-if="active?.phone"
                :href="`tel:${active.phone}`"
                class="btn btn-white d-inline-flex align-items-center gap-1"
            >
                <Icon icon="ri:phone-fill" /><span>Call</span>
            </a>
            <span v-else></span>
            <button type="button" class="btn btn-primary" @click="close">Done</button>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// CustomerDetailsDrawer — 560px right-side offcanvas for inspecting a
// POS customer: loyalty, debt and open tabs, contact + address, and
// their last orders. Read-only (the API offers list / show / create).
// ---------------------------------------------------------------
import { ref, computed, defineAsyncComponent } from 'vue'
import { Icon } from '@iconify/vue'

import CustomersAPI from '@/api/customers'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
// Leaflet-based map loaded on demand — keeps Leaflet (~150 KB) out of the main Customers bundle
const EsriMapPreview = defineAsyncComponent(() => import('@/components/EsriMapPreview.vue'))
import { formatKES } from '@/utils/currency'
import { formatDateTime, formatDate } from '@/utils/dates'
import { initialsOf, riskTierMeta, loyaltyStanding, customerTypeMeta, orderStatusMeta, genderLabel, paymentTermsLabel } from '../helpers/customerMeta'

// edit: open the edit form for this customer
const emit = defineEmits(['edit'])

const drawerEl = ref(null)
const summary = ref(null)
const detail = ref(null)
const orders = ref([])
const activeTab = ref('overview')
const loading = ref(false)
const loadError = ref('')

const active = computed(() => detail.value || summary.value)
const risk = computed(() => riskTierMeta(active.value?.effective_risk_tier || active.value?.risk_tier))
const riskBadgeStyle = computed(() => ({
    backgroundColor: `color-mix(in srgb, ${risk.value.tone} 14%, #fff)`,
    color: risk.value.tone,
}))
const loyalty = computed(() => loyaltyStanding(active.value?.loyalty_points))
const type = computed(() => customerTypeMeta(active.value?.customer_type))
const owed = computed(() => Number(active.value?.outstanding_balance || 0) + Number(active.value?.active_tab_balance || 0))
// Birthday (month + day, no year) for promotions, e.g. "14 March"
const BIRTH_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const birthdayLabel = computed(() => {
    const m = Number(active.value?.birth_month || 0)
    const d = Number(active.value?.birth_day || 0)
    return m && d ? `${d} ${BIRTH_MONTHS[m - 1]}` : ''
})
const birthdayIsToday = computed(() => {
    const now = new Date()
    return Number(active.value?.birth_month) === now.getMonth() + 1 && Number(active.value?.birth_day) === now.getDate()
})
const promptRate = computed(() => {
    const issued = Number(active.value?.bills_issued_count || 0)
    if (!issued) return null
    return Math.round((Number(active.value?.bills_paid_promptly || 0) / issued) * 100)
})

// --- Habits tab (customer insights) ---
const SLOT_LABELS = ['Morning', 'Afternoon', 'Evening', 'Late']
const DOW_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DOW_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const DOW_ORDER = [1, 2, 3, 4, 5, 6, 0] // Monday-first for the heatmap

const insights = computed(() => detail.value?.insights || null)

const maxBucket = computed(() => {
    let m = 0
    ;(insights.value?.visit_buckets || []).forEach((row) => (row || []).forEach((v) => { if (v > m) m = v }))
    return m
})

const favouriteSummary = computed(() => {
    const it = insights.value
    if (!it || it.favourite_day === null || it.favourite_day === undefined) return ''
    const day = DOW_FULL[it.favourite_day] || ''
    const slot = (SLOT_LABELS[it.favourite_slot] || '').toLowerCase()
    return day && slot ? `Usually comes in on ${day}s, ${slot}.` : ''
})

function sharePct(p) {
    const total = Number(insights.value?.total_orders || 0)
    if (!total) return 0
    return Math.min(100, Math.round((Number(p.orders_count || 0) / total) * 100))
}

function heatColor(count) {
    if (!count) return '#eef2f7'
    const t = Math.min(1, count / (maxBucket.value || 1))
    return `rgba(33,100,243,${(0.18 + 0.72 * t).toFixed(2)})`
}

const defaultAddress = computed(() => {
    const list = active.value?.addresses || []
    return list.find((a) => a.is_default) || list[0] || null
})

const addressLines = computed(() => {
    const a = defaultAddress.value
    if (!a) return ''
    return [a.building, a.street, a.estate_area, a.town_city, a.county].filter(Boolean).join(', ')
})

const subtitleText = computed(() => {
    const c = active.value
    if (!c) return ''
    const parts = [c.customer_number || 'No number']
    if (c.phone) parts.push(c.phone)
    return parts.join(' · ')
})

function instance() {
    return drawerEl.value ? window.bootstrap?.Offcanvas?.getOrCreateInstance(drawerEl.value) : null
}

async function loadDetail() {
    if (!summary.value?.id) return
    loading.value = true
    loadError.value = ''
    try {
        const { data } = await CustomersAPI.get(summary.value.id)
        detail.value = data?.customer || null
        orders.value = Array.isArray(detail.value?.recent_orders) ? detail.value.recent_orders : []
    } catch (err) {
        console.error('Failed to load customer detail:', err)
        loadError.value = err.response?.data?.message || 'Could not load customer details.'
    } finally {
        loading.value = false
    }
}

function open(customerObj, options = {}) {
    summary.value = { ...customerObj }
    detail.value = null
    orders.value = []
    activeTab.value = options.tab === 'orders' ? 'orders' : 'overview'
    instance()?.show()
    loadDetail()
}

function close() {
    instance()?.hide()
}

// Hand the full record to the edit form, and close so the modal isn't behind the drawer
function onEdit() {
    emit('edit', { ...(active.value || {}) })
    close()
}

defineExpose({ open, close, reload: loadDetail })
</script>

<style scoped>
.ps-customer-drawer {
    width: 560px;
    max-width: 100vw;
}
.ps-info-card {
    overflow: hidden;
}
.ps-info-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px;
    font-size: 13px;
}
.ps-info-row + .ps-info-row {
    border-top: 1px solid #eef2f7;
}
.ps-info-key {
    color: #74788d;
    font-weight: 500;
    flex-shrink: 0;
}
.ps-info-val {
    color: #212529;
    font-weight: 600;
    text-align: right;
    min-width: 0;
}
.tone-chip {
    background-color: color-mix(in srgb, var(--tone) 14%, #fff);
    color: var(--tone);
}
.ps-drawer-stat {
    background-color: #f8fafc;
    border: 1px solid #eef2f7;
}
.ps-drawer-stat-danger {
    background-color: #fef2f2;
    border: 1px solid #fee2e2;
}
.ps-loyalty-track {
    height: 8px;
    border-radius: 999px;
    background-color: #eef2f7;
    overflow: hidden;
}
.ps-loyalty-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.6s cubic-bezier(0.23, 1, 0.32, 1);
    min-width: 6px;
}

/* Make the card outlines + row dividers clearly visible in the drawer */
.border {
    border: 1px solid #c3cbd8 !important;
}
.ps-info-card {
    border: 1px solid #c3cbd8 !important;
}
.ps-info-row + .ps-info-row {
    border-top: 1px solid #e4e8ef;
}

/* Habits tab — Usuals share bars (label · count/% · % inside the bar) */
.ps-share-track {
    height: 8px;
    border-radius: 0;
    background: #eef2f7;
    overflow: hidden;
}
.ps-share-fill {
    height: 100%;
    border-radius: 0;
    background: #2164f3;
    min-width: 3px;
    transition: width 0.6s cubic-bezier(0.23, 1, 0.32, 1);
}
.ps-heat {
    display: flex;
    flex-direction: column;
    gap: 4px;
}
.ps-heat-row {
    display: grid;
    grid-template-columns: 40px repeat(4, 1fr);
    gap: 4px;
    align-items: center;
}
.ps-heat-daylabel {
    font-size: 11px;
    color: #74788d;
}
.ps-heat-slotlabel {
    font-size: 10px;
    color: #a0a6b1;
    text-align: center;
}
.ps-heat-cell {
    height: 22px;
    border-radius: 4px;
    background: #eef2f7;
}
</style>
