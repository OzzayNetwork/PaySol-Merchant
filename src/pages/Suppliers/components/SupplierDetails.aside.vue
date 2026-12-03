<template>
  <div
    class="offcanvas offcanvas-end sup-aside border-0 shadow"
    tabindex="-1"
    id="supplierDetailsAside"
    ref="asideEl"
    aria-labelledby="supplierDetailsAsideLabel"
  >
    <!-- Header (matches ReceiptDetailsModal.vue) -->
    <div class="offcanvas-header bg-white sup-divider py-3 px-4 align-items-start gap-2">
      <div class="d-flex align-items-center gap-3 min-w-0">
        <div
          class="d-flex align-items-center justify-content-center rounded-2 bg-primary-subtle text-primary border border-primary-subtle flex-shrink-0 fw-bold font-size-14"
          style="width: 40px; height: 40px;"
        >
          <span v-if="supplier">{{ initialsOf(supplier.name) }}</span>
          <Icon v-else icon="ri:truck-line" class="fs-5" />
        </div>
        <div class="min-w-0">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <h5
              class="offcanvas-title font-size-16 fw-bold mb-0 text-dark text-truncate"
              id="supplierDetailsAsideLabel"
              style="max-width: 360px;"
            >
              {{ supplier?.name || "Supplier Profile" }}
            </h5>
            <span
              v-if="supplier"
              class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
              :class="supplier.is_active
                ? 'bg-success-subtle text-success border border-success-subtle'
                : 'bg-secondary-subtle text-muted border border-secondary-subtle'"
            >
              <Icon
                :icon="supplier.is_active ? 'ri:checkbox-circle-line' : 'ri:pause-circle-line'"
                class="font-size-12"
              />
              <span>{{ supplier.is_active ? "Active" : "Inactive" }}</span>
            </span>
            <span
              v-if="supplier?.payment_terms"
              class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
              style="background-color: #eef4ff; color: #2164f3; border: 1px solid #d4e3ff;"
            >
              <Icon icon="ri:time-line" class="font-size-12" />
              <span>{{ supplier.payment_terms }}</span>
            </span>
          </div>

          <!-- One-line summary: contact · KRA PIN · added date -->
          <div class="font-size-12 text-muted mt-1 text-truncate">
            <template v-if="supplier">
              <span v-if="headerMetaParts.length">{{ headerMetaParts.join(" · ") }}</span>
              <span v-else>Vendor details &amp; delivery ledger</span>
            </template>
            <span v-else>Loading supplier profile…</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        class="btn-close shadow-none mt-1 flex-shrink-0"
        data-bs-dismiss="offcanvas"
        aria-label="Close"
      ></button>
    </div>

    <!-- Underline Tab Switcher (matches ReceiptDetailsModal.vue) -->
    <div class="bg-white sup-divider px-4 d-flex align-items-center justify-content-between flex-wrap gap-2">
      <div v-tab-ink class="d-flex align-items-center gap-1 overflow-x-auto flex-nowrap">
        <button
          type="button"
          class="sup-nav-tab text-nowrap"
          :class="{ 'is-active': activeTab === 'overview' }"
          @click="activeTab = 'overview'"
        >
          <Icon icon="ri:file-list-3-line" class="font-size-14" />
          <span>Details</span>
        </button>

        <button
          type="button"
          class="sup-nav-tab text-nowrap"
          :class="{ 'is-active': activeTab === 'deliveries' }"
          @click="activeTab = 'deliveries'"
        >
          <Icon icon="ri:truck-line" class="font-size-14" />
          <span>Deliveries</span>
          <span
            v-if="supplier && (supplier.deliveries_count || 0) > 0"
            class="badge rounded-pill font-size-10 ms-1"
            :class="activeTab === 'deliveries' ? 'bg-primary-subtle text-primary' : 'bg-light text-muted'"
          >
            {{ supplier.deliveries_count }}
          </span>
        </button>

        <button
          type="button"
          class="sup-nav-tab text-nowrap"
          :class="{ 'is-active': activeTab === 'contacts' }"
          @click="activeTab = 'contacts'"
        >
          <Icon icon="ri:contacts-book-2-line" class="font-size-14" />
          <span>Contacts &amp; Links</span>
          <span
            v-if="supplier && totalReachCount > 0"
            class="badge rounded-pill font-size-10 ms-1"
            :class="activeTab === 'contacts' ? 'bg-primary-subtle text-primary' : 'bg-light text-muted'"
          >
            {{ totalReachCount }}
          </span>
        </button>

        <button
          type="button"
          class="sup-nav-tab text-nowrap"
          :class="{ 'is-active': activeTab === 'history' }"
          @click="activeTab = 'history'"
        >
          <Icon icon="ri:history-line" class="font-size-14" />
          <span>History</span>
          <span
            v-if="supplier && timelineEvents.length > 0"
            class="badge rounded-pill font-size-10 ms-1"
            :class="activeTab === 'history' ? 'bg-primary-subtle text-primary' : 'bg-light text-muted'"
          >
            {{ timelineEvents.length }}
          </span>
        </button>
      </div>
    </div>

    <!-- Scrollable White Body -->
    <div class="offcanvas-body p-4 bg-white">
      <!-- Loading Skeleton (matches ReceiptDetailsModal.vue) -->
      <div v-if="loading && !supplier" class="d-flex flex-column gap-3" aria-busy="true">
        <div class="row g-2">
          <div v-for="n in 3" :key="`sk-kpi-${n}`" class="col-4">
            <div class="bg-white rounded-3 p-3 sup-section-border">
              <SkeletonLoader type="text" width="55%" height="11px" class="mb-2" />
              <SkeletonLoader type="text" width="75%" height="20px" />
            </div>
          </div>
        </div>
        <div class="bg-white rounded-3 p-3 sup-section-border">
          <SkeletonLoader type="text" width="35%" height="14px" class="mb-3" />
          <div
            v-for="n in 4"
            :key="`sk-row-${n}`"
            class="d-flex align-items-center justify-content-between gap-3 py-2 border-top"
          >
            <div class="d-flex align-items-center gap-3 flex-grow-1">
              <SkeletonLoader type="rectangle" width="34px" height="34px" custom-radius="6px" />
              <div class="flex-grow-1">
                <SkeletonLoader type="text" width="55%" height="13px" class="mb-1" />
                <SkeletonLoader type="text" width="35%" height="11px" />
              </div>
            </div>
            <SkeletonLoader type="text" width="70px" height="14px" />
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div
        v-else-if="errorMessage"
        class="alert alert-danger d-flex align-items-center justify-content-between gap-2 mb-0"
      >
        <div class="d-flex align-items-center gap-2 font-size-13">
          <Icon icon="ri:error-warning-line" class="fs-5 flex-shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>
        <button type="button" class="btn btn-sm btn-white" @click="retryLoad">Retry</button>
      </div>

      <!-- TAB 1: Details / Overview -->
      <div v-else-if="supplier && activeTab === 'overview'" class="d-flex flex-column gap-3">
        <!-- Top 3-Box Summary Strip -->
        <div class="row g-2">
          <div class="col-sm-4">
            <div class="bg-white rounded-3 p-3 sup-section-border h-100">
              <div class="sup-k">Total Supplied</div>
              <div class="font-size-18 fw-bold text-dark sup-num mt-1">
                KES {{ formatMoney(supplier.total_supplied_kes) }}
              </div>
              <div class="font-size-11 text-muted mt-1">
                <template v-if="averageDeliveryValue > 0">
                  Avg KES {{ formatMoney(averageDeliveryValue) }} / delivery
                </template>
                <template v-else>
                  No purchases yet
                </template>
              </div>
            </div>
          </div>

          <div class="col-sm-4">
            <div class="bg-white rounded-3 p-3 sup-section-border h-100">
              <div class="sup-k">Deliveries</div>
              <div class="font-size-18 fw-bold text-primary sup-num mt-1">
                {{ Number(supplier.deliveries_count ?? 0).toLocaleString("en-KE") }}
              </div>
              <div class="font-size-11 text-muted mt-1 text-truncate">
                <template v-if="lastDeliveryDate">
                  Last: {{ lastDeliveryDate }}
                </template>
                <template v-else>
                  No deliveries recorded
                </template>
              </div>
            </div>
          </div>

          <div class="col-sm-4">
            <div class="bg-white rounded-3 p-3 sup-section-border h-100">
              <div class="sup-k">Primary Contact</div>
              <div class="font-size-14 fw-bold text-dark mt-1 text-truncate">
                {{ supplier.contact_person || supplier.name }}
              </div>
              <div class="font-size-11 text-muted mt-1 text-truncate">
                {{ supplier.phone || supplier.email || "No phone or email" }}
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Reach Highlight Strip (modeled on ReceiptDetailsModal's loyalty strip) -->
        <div
          v-if="supplier.phone || supplier.email"
          class="sup-highlight-strip d-flex align-items-center justify-content-between gap-3 flex-wrap rounded-3 px-3 py-2"
        >
          <div class="d-flex align-items-center gap-3 min-w-0">
            <span class="sup-highlight-icon">
              <Icon icon="ri:customer-service-2-line" class="fs-5" />
            </span>
            <div class="min-w-0">
              <div class="fw-semibold text-dark font-size-13 text-truncate">
                Quick reach{{ supplier.contact_person ? ` · ${supplier.contact_person}` : "" }}
              </div>
              <div class="font-size-12 text-muted text-truncate">
                {{ [supplier.phone, supplier.email].filter(Boolean).join(" · ") }}
              </div>
            </div>
          </div>
          <div class="d-flex align-items-center gap-2 flex-shrink-0">
            <a
              v-if="supplier.phone"
              :href="`tel:${supplier.phone}`"
              class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1"
            >
              <Icon icon="ri:phone-line" class="font-size-14" />
              <span>Call</span>
            </a>
            <a
              v-if="supplier.email"
              :href="`mailto:${supplier.email}`"
              class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
            >
              <Icon icon="ri:mail-line" class="font-size-14 text-secondary" />
              <span>Email</span>
            </a>
          </div>
        </div>

        <!-- Vendor Profile Details Card -->
        <div class="rounded-3 sup-section-border overflow-hidden">
          <div class="d-flex justify-content-between align-items-center px-3 py-2 bg-light">
            <span class="sup-k">Vendor Profile</span>
            <span v-if="supplier.tax_pin" class="font-size-11 text-muted font-monospace">
              PIN {{ supplier.tax_pin }}
            </span>
          </div>

          <div class="p-3 d-flex flex-column gap-2 font-size-12">
            <div v-if="supplier.contact_person" class="d-flex justify-content-between gap-3">
              <span class="text-muted">Contact Person</span>
              <span class="text-dark fw-medium text-end">{{ supplier.contact_person }}</span>
            </div>
            <div v-if="supplier.phone" class="d-flex justify-content-between gap-3">
              <span class="text-muted">Phone</span>
              <a :href="`tel:${supplier.phone}`" class="text-dark fw-medium text-decoration-none sup-num">
                {{ supplier.phone }}
              </a>
            </div>
            <div v-if="supplier.email" class="d-flex justify-content-between gap-3">
              <span class="text-muted">Email</span>
              <a :href="`mailto:${supplier.email}`" class="text-primary text-decoration-none text-truncate text-end">
                {{ supplier.email }}
              </a>
            </div>
            <div v-if="supplier.payment_terms" class="d-flex justify-content-between gap-3">
              <span class="text-muted">Payment Terms</span>
              <span class="text-dark fw-medium text-end">{{ supplier.payment_terms }}</span>
            </div>
            <div v-if="supplier.tax_pin" class="d-flex justify-content-between gap-3">
              <span class="text-muted">KRA Tax PIN</span>
              <span class="font-monospace fw-semibold text-dark text-end">{{ supplier.tax_pin }}</span>
            </div>
            <div
              v-if="supplier.address || hasCoordinates"
              class="d-flex justify-content-between gap-3"
            >
              <span class="text-muted flex-shrink-0">Location</span>
              <div class="text-end" style="max-width: 68%;">
                <div v-if="supplier.address" class="text-dark fw-medium">{{ supplier.address }}</div>
                <a
                  :href="googleMapsHref"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="font-size-11 text-primary text-decoration-none d-inline-flex align-items-center gap-1 mt-1"
                >
                  <Icon icon="ri:map-pin-2-fill" class="text-danger" />
                  <span>View on Google Maps</span>
                </a>
              </div>
            </div>
            <div v-if="supplier.website" class="d-flex justify-content-between gap-3">
              <span class="text-muted">Website</span>
              <a
                :href="supplier.website"
                target="_blank"
                rel="noopener noreferrer"
                class="text-primary text-decoration-none text-truncate text-end"
                style="max-width: 68%;"
              >
                {{ supplier.website.replace(/^https?:\/\//i, "") }}
              </a>
            </div>
            <div v-if="supplier.created_at" class="d-flex justify-content-between gap-3">
              <span class="text-muted">Added</span>
              <span class="text-dark text-end">{{ smartDate(supplier.created_at) }}</span>
            </div>

            <div v-if="supplier.notes" class="pt-2 mt-1 sup-dashed-top">
              <div class="font-size-11 text-muted mb-1">Notes</div>
              <div class="font-size-12 text-dark">{{ supplier.notes }}</div>
            </div>
          </div>
        </div>

        <!-- Location & Embedded Map Card -->
        <div v-if="hasLocation" class="rounded-3 sup-section-border overflow-hidden">
          <div class="d-flex justify-content-between align-items-center px-3 py-2 bg-light gap-2">
            <span class="sup-k">Location &amp; Map</span>
            <a
              :href="googleMapsHref"
              target="_blank"
              rel="noopener noreferrer"
              class="font-size-12 text-primary text-decoration-none fw-semibold d-inline-flex align-items-center gap-1"
            >
              <span>View on Google Maps</span>
              <Icon icon="ri:external-link-line" class="font-size-13" />
            </a>
          </div>

          <div class="position-relative bg-light" style="height: 210px;">
            <div ref="mapEl" style="width: 100%; height: 100%;"></div>

            <div
              v-if="loadingMap"
              class="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-white bg-opacity-75"
            >
              <span class="spinner-border spinner-border-sm text-primary mb-2" role="status"></span>
              <span class="font-size-12 text-muted">Loading map…</span>
            </div>

            <div
              v-else-if="mapError"
              class="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center text-center p-3 bg-light"
            >
              <Icon icon="ri:map-pin-off-line" class="text-muted opacity-50 mb-1" style="font-size: 32px;" />
              <div class="fw-semibold text-dark font-size-12 mb-1">{{ mapError }}</div>
              <a
                :href="googleMapsHref"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1 mt-1"
              >
                <Icon icon="ri:external-link-line" />
                <span>View on Google Maps</span>
              </a>
            </div>
          </div>

          <div class="px-3 py-2 bg-white sup-footer-divider d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div class="min-w-0">
              <div v-if="supplier.address" class="font-size-12 fw-medium text-dark text-truncate" style="max-width: 300px;">
                {{ supplier.address }}
              </div>
              <div v-if="hasCoordinates" class="font-size-11 text-muted font-monospace">
                {{ Number(supplier.latitude).toFixed(5) }}, {{ Number(supplier.longitude).toFixed(5) }}
              </div>
            </div>
            <div class="d-flex align-items-center gap-2 flex-shrink-0">
              <a
                :href="googleMapsHref"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
              >
                <Icon icon="ri:map-pin-2-fill" class="text-danger font-size-14" />
                <span>Google Maps</span>
              </a>
              <a
                :href="googleMapsDirectionsHref"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1"
              >
                <Icon icon="ri:direction-line" class="font-size-14" />
                <span>Directions</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Latest Deliveries Preview Card (Receipt Items style) -->
        <div class="rounded-3 sup-section-border overflow-hidden">
          <div class="d-flex justify-content-between align-items-center px-3 py-2 bg-light">
            <span class="sup-k">Recent Deliveries</span>
            <button
              v-if="recentDeliveries.length > 0"
              type="button"
              class="btn btn-link btn-sm p-0 font-size-12 text-decoration-none fw-semibold"
              @click="activeTab = 'deliveries'"
            >
              View all ({{ supplier.deliveries_count ?? recentDeliveries.length }})
            </button>
          </div>

          <div v-if="recentDeliveries.length > 0" class="px-3">
            <div
              v-for="(d, idx) in previewDeliveries"
              :key="d.id || idx"
              class="d-flex align-items-center gap-2 py-2 sup-line"
              :class="{ 'is-last': idx === previewDeliveries.length - 1 }"
            >
              <span
                class="sup-thumb"
                :style="{ backgroundColor: itemTint(d.product_name).bg, color: itemTint(d.product_name).fg }"
              >
                <Icon :icon="itemTint(d.product_name).icon" class="font-size-16" />
              </span>

              <div class="flex-grow-1 min-w-0">
                <div class="d-flex align-items-center gap-2 flex-wrap">
                  <span class="fw-medium text-dark font-size-13 text-truncate">
                    {{ d.product_name || "Stock Delivery" }}
                  </span>
                  <span v-if="Number(d.bonus_quantity) > 0" class="sup-bonus-tag">
                    +{{ formatQty(d.bonus_quantity) }} bonus
                  </span>
                </div>
                <div class="font-size-12 text-muted text-truncate">
                  +{{ formatQty(d.quantity_received) }} units · {{ d.branch_name || "Main Branch" }}
                  <template v-if="d.invoice_number"> · Inv {{ d.invoice_number }}</template>
                </div>
                <div class="font-size-11 text-muted">
                  Received by {{ d.user || "Staff" }} · {{ smartDate(d.created_at) }}
                </div>
              </div>

              <div class="text-end flex-shrink-0 sup-num">
                <div class="fw-semibold text-dark font-size-13">
                  KES {{ formatMoney(d.total_cost) }}
                </div>
                <div v-if="d.unit_cost != null" class="font-size-11 text-muted">
                  @ {{ formatMoney(d.unit_cost) }}
                </div>
              </div>
            </div>
          </div>

          <div v-else class="p-4 text-center">
            <Icon icon="ri:inbox-line" class="fs-2 text-muted opacity-50 d-block mx-auto mb-1" />
            <div class="font-size-13 text-muted mb-2">No deliveries recorded from this supplier yet.</div>
            <button
              type="button"
              class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1"
              @click="emitReceive"
            >
              <Icon icon="ri:inbox-archive-line" />
              <span>Receive First Delivery</span>
            </button>
          </div>
        </div>
      </div>

      <!-- TAB 2: Full Deliveries Ledger -->
      <div v-else-if="supplier && activeTab === 'deliveries'" class="d-flex flex-column gap-3">
        <div class="rounded-3 sup-section-border overflow-hidden">
          <div class="d-flex justify-content-between align-items-center px-3 py-2 bg-light">
            <span class="sup-k">Delivery Ledger</span>
            <span class="font-size-12 text-muted">
              Showing {{ recentDeliveries.length }} of {{ supplier.deliveries_count ?? recentDeliveries.length }}
            </span>
          </div>

          <div v-if="recentDeliveries.length > 0" class="px-3">
            <div
              v-for="(d, idx) in recentDeliveries"
              :key="d.id || idx"
              class="d-flex align-items-center gap-2 py-2 sup-line"
              :class="{ 'is-last': idx === recentDeliveries.length - 1 }"
            >
              <span
                class="sup-thumb"
                :style="{ backgroundColor: itemTint(d.product_name).bg, color: itemTint(d.product_name).fg }"
              >
                <Icon :icon="itemTint(d.product_name).icon" class="font-size-16" />
              </span>

              <div class="flex-grow-1 min-w-0">
                <div class="d-flex align-items-center gap-2 flex-wrap">
                  <span class="fw-medium text-dark font-size-13 text-truncate">
                    {{ d.product_name || "Stock Delivery" }}
                  </span>
                  <span v-if="Number(d.bonus_quantity) > 0" class="sup-bonus-tag">
                    +{{ formatQty(d.bonus_quantity) }} bonus
                  </span>
                </div>
                <div class="font-size-12 text-muted sup-num text-truncate">
                  +{{ formatQty(d.quantity_received) }} units
                  <template v-if="d.unit_cost != null"> × KES {{ formatMoney(d.unit_cost) }}</template>
                  · {{ d.branch_name || "Main Branch" }}
                </div>
                <div class="font-size-11 text-muted text-truncate">
                  <template v-if="d.invoice_number">
                    <span class="font-monospace text-dark">{{ d.invoice_number }}</span> ·
                  </template>
                  Received by {{ d.user || "Staff" }} · {{ smartDate(d.created_at) }}
                </div>
              </div>

              <div class="text-end flex-shrink-0 sup-num">
                <div class="fw-semibold text-dark font-size-13">
                  KES {{ formatMoney(d.total_cost) }}
                </div>
              </div>
            </div>
          </div>

          <div v-else class="p-4 text-center text-muted font-size-13">
            <Icon icon="ri:inbox-line" class="fs-2 opacity-50 d-block mx-auto mb-1" />
            <p class="mb-2">No deliveries recorded from this supplier yet.</p>
            <button
              type="button"
              class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1"
              @click="emitReceive"
            >
              <Icon icon="ri:inbox-archive-line" />
              <span>Receive Goods</span>
            </button>
          </div>

          <!-- Dashed-top Summary Footer (matches ReceiptDetailsModal items footer) -->
          <div v-if="recentDeliveries.length > 0" class="mx-3 py-2 d-flex flex-column gap-1 sup-dashed-top font-size-13">
            <div class="d-flex justify-content-between text-muted font-size-12">
              <span>Units received (latest {{ recentDeliveries.length }})</span>
              <span class="sup-num">
                {{ formatQty(shownUnitsTotal) }}
                <template v-if="shownBonusTotal > 0">
                  (+{{ formatQty(shownBonusTotal) }} bonus)
                </template>
              </span>
            </div>
            <div class="d-flex justify-content-between text-muted font-size-12">
              <span>Latest {{ recentDeliveries.length }} value</span>
              <span class="sup-num">KES {{ formatMoney(shownDeliveriesTotal) }}</span>
            </div>
            <div class="d-flex justify-content-between fw-semibold text-dark pt-1" style="font-size: 14px;">
              <span>All-Time Supplied</span>
              <span class="sup-num">KES {{ formatMoney(supplier.total_supplied_kes) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 3: Contacts & Links -->
      <div v-else-if="supplier && activeTab === 'contacts'" class="d-flex flex-column gap-3">
        <!-- Primary Contact Card -->
        <div class="rounded-3 sup-section-border overflow-hidden">
          <div class="d-flex justify-content-between align-items-center px-3 py-2 bg-light">
            <span class="sup-k">Primary Contact</span>
            <span class="font-size-11 text-muted">Main account</span>
          </div>
          <div class="p-3 d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <div class="d-flex align-items-center gap-3 min-w-0">
              <span class="sup-thumb" style="background-color: #eef4ff; color: #2164f3;">
                <Icon icon="ri:user-3-line" class="font-size-16" />
              </span>
              <div class="min-w-0">
                <div class="fw-semibold text-dark font-size-13 text-truncate">
                  {{ supplier.contact_person || supplier.name }}
                </div>
                <div class="font-size-12 text-muted text-truncate">
                  {{ [supplier.phone, supplier.email].filter(Boolean).join(" · ") || "No phone or email saved" }}
                </div>
              </div>
            </div>
            <div class="d-flex align-items-center gap-2 flex-shrink-0">
              <a
                v-if="supplier.phone"
                :href="`tel:${supplier.phone}`"
                class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1"
              >
                <Icon icon="ri:phone-line" class="font-size-14" />
                <span>Call</span>
              </a>
              <a
                v-if="supplier.email"
                :href="`mailto:${supplier.email}`"
                class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
              >
                <Icon icon="ri:mail-line" class="font-size-14 text-secondary" />
                <span>Email</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Additional Contacts Card -->
        <div class="rounded-3 sup-section-border overflow-hidden">
          <div class="d-flex justify-content-between align-items-center px-3 py-2 bg-light">
            <span class="sup-k">Additional Contacts</span>
            <span class="font-size-11 text-muted">
              {{ (supplier.additional_contacts || []).length }} saved
            </span>
          </div>

          <div v-if="supplier.additional_contacts?.length" class="px-3">
            <div
              v-for="(c, i) in supplier.additional_contacts"
              :key="`ac-${i}`"
              class="d-flex align-items-center justify-content-between gap-2 py-2 sup-line"
              :class="{ 'is-last': i === supplier.additional_contacts.length - 1 }"
            >
              <div class="d-flex align-items-center gap-2 min-w-0">
                <span class="sup-thumb" style="background-color: #f1f5f9; color: #475569;">
                  <Icon icon="ri:user-line" class="font-size-16" />
                </span>
                <div class="min-w-0">
                  <div class="fw-medium text-dark font-size-13 text-truncate">
                    {{ c.name || c.role || c.phone || c.email || "Additional Contact" }}
                    <span v-if="c.name && c.role" class="text-muted fw-normal font-size-12"> · {{ c.role }}</span>
                  </div>
                  <div class="text-muted font-size-12 text-truncate">
                    {{ [c.phone, c.email].filter(Boolean).join(" · ") || "No phone or email" }}
                  </div>
                </div>
              </div>
              <div class="d-inline-flex gap-1 flex-shrink-0">
                <a v-if="c.phone" :href="`tel:${c.phone}`" class="btn btn-sm btn-white px-2 py-1" title="Call">
                  <Icon icon="ri:phone-line" class="font-size-14 text-primary" />
                </a>
                <a v-if="c.email" :href="`mailto:${c.email}`" class="btn btn-sm btn-white px-2 py-1" title="Email">
                  <Icon icon="ri:mail-line" class="font-size-14 text-secondary" />
                </a>
              </div>
            </div>
          </div>
          <div v-else class="p-3 text-center text-muted font-size-12">
            No additional contacts added yet.
          </div>
        </div>

        <!-- Online Presence & Location Card -->
        <div class="rounded-3 sup-section-border overflow-hidden">
          <div class="d-flex justify-content-between align-items-center px-3 py-2 bg-light">
            <span class="sup-k">Online &amp; Location</span>
          </div>

          <div class="p-3 d-flex flex-column gap-3 font-size-12">
            <div v-if="hasLocation" class="d-flex align-items-start justify-content-between gap-2">
              <div class="min-w-0">
                <div class="font-size-11 text-muted mb-1">Physical Address</div>
                <div class="text-dark fw-medium">{{ supplier.address || "Pinned coordinates on map" }}</div>
              </div>
              <a
                :href="googleMapsHref"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-sm btn-white flex-shrink-0 d-inline-flex align-items-center gap-1"
              >
                <Icon icon="ri:map-pin-2-fill" class="text-danger" />
                <span>Google Maps</span>
              </a>
            </div>

            <div v-if="supplier.website" class="d-flex align-items-center justify-content-between gap-2">
              <div class="min-w-0">
                <div class="font-size-11 text-muted mb-1">Website</div>
                <a
                  :href="supplier.website"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-primary fw-medium text-decoration-none text-truncate d-block"
                >
                  {{ supplier.website.replace(/^https?:\/\//i, "") }}
                </a>
              </div>
              <a
                :href="supplier.website"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-sm btn-white flex-shrink-0"
                title="Open website"
              >
                <Icon icon="ri:external-link-line" class="font-size-14" />
              </a>
            </div>

            <div v-if="supplier.social_links?.length">
              <div class="font-size-11 text-muted mb-2">Social &amp; Catalogue Links</div>
              <div class="d-flex flex-wrap gap-2">
                <a
                  v-for="(link, i) in supplier.social_links"
                  :key="`sl-${i}`"
                  :href="formatSocialHref(link)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-sm btn-white d-inline-flex align-items-center gap-1 font-size-12"
                >
                  <Icon :icon="socialIcon(link.platform)" class="fs-6 text-primary" />
                  <span class="text-capitalize">{{ link.label || link.platform }}</span>
                </a>
              </div>
            </div>

            <div
              v-if="!supplier.address && !hasCoordinates && !supplier.website && !supplier.social_links?.length"
              class="text-center text-muted py-2"
            >
              No address, website, or social links saved yet.
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 4: History Timeline (matches ReceiptDetailsModal.vue History tab) -->
      <div v-else-if="supplier && activeTab === 'history'" class="d-flex flex-column gap-3">
        <div class="rounded-3 sup-section-border overflow-hidden bg-white">
          <div class="d-flex justify-content-between align-items-center px-3 py-2 bg-light gap-2">
            <span class="sup-k">Activity Timeline</span>
            <span class="font-size-12 text-muted">
              Showing {{ visibleTimelineEvents.length }} of {{ timelineEvents.length }}
            </span>
          </div>

          <div class="p-3">
            <!-- Initial activity fetch indicator (non-blocking) -->
            <div v-if="activityLoading && !timelineEvents.length" class="py-3 text-center text-muted font-size-12">
              <span class="spinner-border spinner-border-sm text-primary me-2" role="status"></span>
              Loading supplier timeline…
            </div>

            <div v-else-if="visibleTimelineEvents.length" class="d-flex flex-column">
              <div
                v-for="(ev, idx) in visibleTimelineEvents"
                :key="ev.id"
                class="d-flex gap-3"
              >
                <div class="d-flex flex-column align-items-center flex-shrink-0" style="width: 30px;">
                  <span
                    class="sup-hist-dot"
                    :style="{ backgroundColor: ev.meta.tint, color: ev.meta.color }"
                  >
                    <Icon :icon="ev.meta.icon" class="font-size-14" />
                  </span>
                  <span v-if="idx < visibleTimelineEvents.length - 1" class="sup-hist-line"></span>
                </div>

                <div class="flex-grow-1 min-w-0" :class="idx < visibleTimelineEvents.length - 1 ? 'pb-3' : 'pb-1'">
                  <div class="d-flex justify-content-between align-items-start gap-2">
                    <span class="fw-semibold text-dark font-size-13">
                      {{ ev.what }}
                      <span v-if="ev.badge" class="sup-bonus-tag ms-1">{{ ev.badge }}</span>
                    </span>
                    <span class="font-size-11 text-muted text-nowrap">{{ smartDate(ev.at) }}</span>
                  </div>
                  <div v-if="ev.who" class="font-size-12 text-muted">{{ ev.who }}</div>
                  <div v-if="ev.note" class="mt-1 bg-light rounded-2 px-2 py-1 font-size-12 text-dark">
                    <span :class="ev.mono ? 'font-monospace' : ''">{{ ev.note }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="text-center text-muted font-size-12 py-4">
              <Icon icon="ri:history-line" class="fs-3 d-block mx-auto mb-2 opacity-50" />
              No activity recorded for this supplier yet.
            </div>
          </div>

          <!-- View More / Full History Footer -->
          <div
            v-if="hasMoreTimelineToReveal || hasMoreActivityPages || hasMoreDeliveriesInSystem || canOpenActivityLog"
            class="px-3 py-2 bg-light sup-footer-divider d-flex align-items-center justify-content-between flex-wrap gap-2"
          >
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <button
                v-if="hasMoreTimelineToReveal"
                type="button"
                class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1"
                @click="showMoreTimeline"
              >
                <Icon icon="ri:arrow-down-s-line" class="font-size-15" />
                <span>View more ({{ remainingTimelineCount }})</span>
              </button>

              <button
                v-else-if="hasMoreActivityPages"
                type="button"
                class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1"
                :disabled="activityLoadingMore"
                @click="loadMoreActivity"
              >
                <span v-if="activityLoadingMore" class="spinner-border spinner-border-sm" role="status"></span>
                <Icon v-else icon="ri:history-line" class="font-size-14" />
                <span>{{ activityLoadingMore ? "Loading…" : "Load older activity" }}</span>
              </button>

              <button
                v-if="timelineLimit > INITIAL_TIMELINE_LIMIT && timelineEvents.length > INITIAL_TIMELINE_LIMIT"
                type="button"
                class="btn btn-sm btn-white"
                @click="timelineLimit = INITIAL_TIMELINE_LIMIT"
              >
                Show less
              </button>
            </div>

            <div class="d-flex align-items-center gap-2 ms-auto flex-wrap">
              <button
                v-if="hasMoreDeliveriesInSystem"
                type="button"
                class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                @click="openAllDeliveries"
              >
                <Icon icon="ri:truck-line" class="font-size-14 text-primary" />
                <span>All deliveries ({{ supplier.deliveries_count }})</span>
              </button>
              <button
                v-if="canOpenActivityLog"
                type="button"
                class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                @click="openActivityLog"
              >
                <Icon icon="ri:external-link-line" class="font-size-14 text-primary" />
                <span>Full Activity Log</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Sticky Footer Actions (matches ReceiptDetailsModal.vue) -->
    <div class="bg-white sup-footer-divider py-3 px-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
      <button
        type="button"
        class="btn btn-white"
        data-bs-dismiss="offcanvas"
      >
        Close
      </button>

      <div v-if="supplier" class="d-flex align-items-center gap-2 ms-auto flex-wrap">
        <button
          type="button"
          class="btn btn-white d-inline-flex align-items-center gap-1"
          @click="emitEdit"
        >
          <Icon icon="ri:edit-2-line" class="font-size-15" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          class="btn btn-white d-inline-flex align-items-center gap-1"
          @click="emitPrices"
        >
          <Icon icon="ri:price-tag-3-line" class="font-size-15 text-success" />
          <span>Prices</span>
        </button>
        <button
          type="button"
          class="btn btn-white d-inline-flex align-items-center gap-1"
          @click="emitStatement"
        >
          <Icon icon="ri:file-download-line" class="font-size-15 text-primary" />
          <span>Statement</span>
        </button>
        <button
          type="button"
          class="btn btn-primary d-inline-flex align-items-center gap-1 fw-semibold"
          @click="emitReceive"
        >
          <Icon icon="ri:inbox-archive-line" class="font-size-15" />
          <span>Receive Goods</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { Icon } from "@iconify/vue";
import SuppliersAPI from "@/api/suppliers";
import activityApi from "@/api/activity";
import SkeletonLoader from "@/components/Loaders/SkeletonLoader.vue";
import { smartDate } from "@/utils/dates";
import { loadGoogleMaps } from "@/utils/googleMaps.js";

const emit = defineEmits(["edit", "receive", "statement", "prices"]);
const router = useRouter();

const INITIAL_TIMELINE_LIMIT = 6;
const TIMELINE_STEP = 10;

const asideEl = ref(null);
const mapEl = ref(null);
const loading = ref(false);
const loadingMap = ref(false);
const mapError = ref("");
const errorMessage = ref("");
const supplier = ref(null);
const activeTab = ref("overview");
const lastSupplierId = ref(null);
let mapRenderToken = 0;

// Timeline / Activity state
const activityItems = ref([]);
const activityLoading = ref(false);
const activityLoadingMore = ref(false);
const activityMeta = ref({ current_page: 1, last_page: 1, total: 0 });
const canOpenActivityLog = ref(true);
const timelineLimit = ref(INITIAL_TIMELINE_LIMIT);

const recentDeliveries = computed(() => supplier.value?.recent_deliveries || []);
const previewDeliveries = computed(() => recentDeliveries.value.slice(0, 3));

const hasCoordinates = computed(
  () => supplier.value?.latitude != null && supplier.value?.longitude != null
);

const hasLocation = computed(
  () => hasCoordinates.value || Boolean(String(supplier.value?.address || "").trim())
);

const googleMapsHref = computed(() => {
  if (hasCoordinates.value) {
    return `https://www.google.com/maps/search/?api=1&query=${supplier.value.latitude},${supplier.value.longitude}`;
  }
  const q = encodeURIComponent(supplier.value?.address || supplier.value?.name || "");
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
});

const googleMapsDirectionsHref = computed(() => {
  if (hasCoordinates.value) {
    return `https://www.google.com/maps/dir/?api=1&destination=${supplier.value.latitude},${supplier.value.longitude}`;
  }
  const dest = encodeURIComponent(supplier.value?.address || supplier.value?.name || "");
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
});

const headerMetaParts = computed(() => {
  const s = supplier.value;
  if (!s) return [];
  const parts = [];
  if (s.contact_person) parts.push(`Contact: ${s.contact_person}`);
  if (s.tax_pin) parts.push(`PIN ${s.tax_pin}`);
  if (s.created_at) parts.push(`Added ${smartDate(s.created_at)}`);
  return parts;
});

const lastDeliveryDate = computed(() => {
  const first = recentDeliveries.value[0];
  return first?.created_at ? smartDate(first.created_at) : "";
});

const averageDeliveryValue = computed(() => {
  const count = Number(supplier.value?.deliveries_count || 0);
  const total = Number(supplier.value?.total_supplied_kes || 0);
  if (count <= 0 || total <= 0) return 0;
  return total / count;
});

const shownUnitsTotal = computed(() =>
  recentDeliveries.value.reduce((sum, d) => sum + Number(d.quantity_received || 0), 0)
);

const shownBonusTotal = computed(() =>
  recentDeliveries.value.reduce((sum, d) => sum + Number(d.bonus_quantity || 0), 0)
);

const shownDeliveriesTotal = computed(() =>
  recentDeliveries.value.reduce((sum, d) => sum + Number(d.total_cost || 0), 0)
);

const totalReachCount = computed(() => {
  const s = supplier.value;
  if (!s) return 0;
  const primary = s.phone || s.email ? 1 : 0;
  const extra = (s.additional_contacts || []).length;
  const links = (s.social_links || []).length + (s.website ? 1 : 0);
  return primary + extra + links;
});

function initialsOf(name) {
  if (!name) return "??";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

function itemTint(name) {
  const n = String(name || "").toLowerCase();
  if (/\b(coca|cola|fanta|sprite|soda|water|juice|tonic|energy|red bull|monster|krest|stoney)\b/.test(n)) {
    return { bg: "#eaf4ff", fg: "#1d6fe2", icon: "ri:cup-line" };
  }
  if (/\b(tusker|whitecap|guinness|heineken|pilsner|baloz|beer|lager|cider|savanna|snapp|kingfisher)\b/.test(n)) {
    return { bg: "#fff5e6", fg: "#c76a00", icon: "ri:goblet-line" };
  }
  if (/\b(whisky|whiskey|vodka|gin|rum|brandy|tequila|wine|hennessy|jameson|johnnie|gilbeys|chrome|kibao|smirnoff|baileys|martell)\b/.test(n)) {
    return { bg: "#f4ecff", fg: "#6f42c1", icon: "ri:wine-line" };
  }
  if (/\b(nyama|chicken|fries|chips|burger|pizza|meat|beef|pork|fish|ugali|rice|food|snack)\b/.test(n)) {
    return { bg: "#e8f5ee", fg: "#198754", icon: "ri:restaurant-line" };
  }
  return { bg: "#f1f5f9", fg: "#475569", icon: "ri:box-3-line" };
}

function socialIcon(platform) {
  const map = {
    whatsapp: "ri:whatsapp-line",
    facebook: "ri:facebook-circle-line",
    instagram: "ri:instagram-line",
    linkedin: "ri:linkedin-box-line",
    twitter: "ri:twitter-x-line",
    tiktok: "ri:tiktok-line",
    catalogue: "ri:book-open-line",
    other: "ri:links-line",
  };
  return map[platform] || "ri:links-line";
}

function formatSocialHref(link) {
  const raw = String(link?.url || "").trim();
  if (!raw) return "#";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (link?.platform === "whatsapp") {
    const digits = raw.replace(/\D/g, "");
    if (digits) return `https://wa.me/${digits.startsWith("0") ? "254" + digits.slice(1) : digits}`;
  }
  return `https://${raw}`;
}

function formatMoney(amount) {
  if (amount == null || Number.isNaN(Number(amount))) return "0.00";
  return Number(amount).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatQty(qty) {
  const n = Number(qty || 0);
  if (Number.isInteger(n)) return n.toLocaleString("en-KE");
  return n.toLocaleString("en-KE", { maximumFractionDigits: 2 });
}

function closeAside() {
  if (window.bootstrap?.Offcanvas && asideEl.value) {
    const aside = window.bootstrap.Offcanvas.getInstance(asideEl.value);
    aside?.hide();
  }
}

function emitEdit() {
  const current = supplier.value;
  closeAside();
  emit("edit", current);
}

function emitReceive() {
  const current = supplier.value;
  closeAside();
  emit("receive", current);
}

function emitStatement() {
  const current = supplier.value;
  closeAside();
  emit("statement", current);
}

function emitPrices() {
  const current = supplier.value;
  closeAside();
  emit("prices", current);
}

const HISTORY_KINDS = {
  delivery: { icon: "ri:truck-line", color: "#2164f3", tint: "#eef4ff" },
  registered: { icon: "ri:user-add-line", color: "#198754", tint: "#e8f5ee" },
  updated: { icon: "ri:edit-2-line", color: "#b7791f", tint: "#fff6da" },
  deleted: { icon: "ri:delete-bin-line", color: "#dc3545", tint: "#fcebec" },
  activity: { icon: "ri:history-line", color: "#495057", tint: "#f1f2f4" },
};

function mapActivityEvent(item) {
  const key = String(item?.key || "");
  if (key === "supplier.registered") {
    return {
      id: `act-${item.id || item.event_id}`,
      kind: "registered",
      meta: HISTORY_KINDS.registered,
      what: "Supplier registered",
      who: item.who ? `By ${item.who}` : "",
      note: item.reason || "",
      mono: false,
      at: item.at,
    };
  }
  if (key === "supplier.updated") {
    return {
      id: `act-${item.id || item.event_id}`,
      kind: "updated",
      meta: HISTORY_KINDS.updated,
      what: "Profile details updated",
      who: item.who ? `By ${item.who}` : "",
      note: item.reason || "",
      mono: false,
      at: item.at,
    };
  }
  if (key === "supplier.deleted") {
    return {
      id: `act-${item.id || item.event_id}`,
      kind: "deleted",
      meta: HISTORY_KINDS.deleted,
      what: "Supplier removed",
      who: item.who ? `By ${item.who}` : "",
      note: item.reason || "",
      mono: false,
      at: item.at,
    };
  }
  const verb = item?.verb ? item.verb.charAt(0).toUpperCase() + item.verb.slice(1) : "Activity recorded";
  return {
    id: `act-${item.id || item.event_id}`,
    kind: "activity",
    meta: HISTORY_KINDS.activity,
    what: verb,
    who: item.who ? `By ${item.who}` : "",
    note: item.what || item.reason || "",
    mono: false,
    at: item.at,
  };
}

const timelineEvents = computed(() => {
  const s = supplier.value;
  if (!s) return [];

  const events = [];

  // 1. Stock deliveries from this supplier
  for (const d of recentDeliveries.value) {
    const noteParts = [`KES ${formatMoney(d.total_cost)}`];
    if (d.unit_cost != null) noteParts.push(`@ KES ${formatMoney(d.unit_cost)}`);
    if (d.invoice_number) noteParts.push(`Inv ${d.invoice_number}`);

    events.push({
      id: `del-${d.id}`,
      kind: "delivery",
      meta: HISTORY_KINDS.delivery,
      what: `Received +${formatQty(d.quantity_received)} ${d.product_name || "Stock"}`,
      badge: Number(d.bonus_quantity) > 0 ? `+${formatQty(d.bonus_quantity)} bonus` : "",
      who: `${d.user || "Staff"} · ${d.branch_name || "Main Branch"}`,
      note: noteParts.join(" · "),
      mono: Boolean(d.invoice_number),
      at: d.created_at,
    });
  }

  // 2. Supplier audit activity events (registered / updated / removed)
  const supplierNameLower = String(s.name || "").trim().toLowerCase();
  let hasRegisteredActivity = false;
  for (const a of activityItems.value) {
    const key = String(a?.key || "");
    const whatLower = String(a?.what || "").trim().toLowerCase();
    const isSupplierEvent =
      key.startsWith("supplier.") &&
      (!supplierNameLower || whatLower === supplierNameLower || whatLower.includes(supplierNameLower));
    if (!isSupplierEvent) continue;
    if (key === "supplier.registered") hasRegisteredActivity = true;
    events.push(mapActivityEvent(a));
  }

  // 3. Fallback origin milestone if the activity log didn't include registration
  if (!hasRegisteredActivity && s.created_at) {
    events.push({
      id: `origin-${s.id}`,
      kind: "registered",
      meta: HISTORY_KINDS.registered,
      what: "Supplier added to PaySol",
      who: s.contact_person ? `Primary contact: ${s.contact_person}` : "",
      note: s.payment_terms ? `Terms: ${s.payment_terms}` : "",
      mono: false,
      at: s.created_at,
    });
  }

  return events.sort((a, b) => new Date(b.at || 0).getTime() - new Date(a.at || 0).getTime());
});

const visibleTimelineEvents = computed(() =>
  timelineEvents.value.slice(0, timelineLimit.value)
);

const remainingTimelineCount = computed(() =>
  Math.max(0, timelineEvents.value.length - timelineLimit.value)
);

const hasMoreTimelineToReveal = computed(() => remainingTimelineCount.value > 0);

const hasMoreActivityPages = computed(
  () => Number(activityMeta.value.current_page || 1) < Number(activityMeta.value.last_page || 1)
);

const hasMoreDeliveriesInSystem = computed(
  () => Number(supplier.value?.deliveries_count || 0) > recentDeliveries.value.length
);

async function fetchSupplierActivity(supplierName, page = 1, append = false) {
  if (!supplierName) return;
  if (append) {
    activityLoadingMore.value = true;
  } else {
    activityLoading.value = true;
    activityItems.value = [];
    activityMeta.value = { current_page: 1, last_page: 1, total: 0 };
  }

  try {
    const { data } = await activityApi.list({
      kind: "products",
      q: supplierName,
      page,
      per_page: 25,
    });
    const rows = Array.isArray(data?.data) ? data.data : [];
    activityItems.value = append ? [...activityItems.value, ...rows] : rows;
    activityMeta.value = {
      current_page: data?.meta?.current_page || page,
      last_page: data?.meta?.last_page || page,
      total: data?.meta?.total || activityItems.value.length,
    };
    canOpenActivityLog.value = true;
  } catch (err) {
    // Non-owner/manager roles get 403 on /tenant/activity; keep timeline working from deliveries + origin
    if (err?.response?.status === 403) {
      canOpenActivityLog.value = false;
    }
  } finally {
    activityLoading.value = false;
    activityLoadingMore.value = false;
  }
}

function showMoreTimeline() {
  timelineLimit.value += TIMELINE_STEP;
}

async function loadMoreActivity() {
  if (!supplier.value?.name || activityLoadingMore.value || !hasMoreActivityPages.value) return;
  const nextPage = Number(activityMeta.value.current_page || 1) + 1;
  await fetchSupplierActivity(supplier.value.name, nextPage, true);
  timelineLimit.value += TIMELINE_STEP;
}

function openActivityLog() {
  const name = supplier.value?.name || "";
  closeAside();
  router.push({
    path: "/activity-log",
    query: name ? { kind: "products", q: name } : { kind: "products" },
  });
}

function openAllDeliveries() {
  const s = supplier.value;
  closeAside();
  router.push({
    path: "/stock/receive",
    query: s?.name ? { supplier: s.name } : {},
  });
}

async function fetchSupplier(id) {
  loading.value = true;
  errorMessage.value = "";
  supplier.value = null;
  activityItems.value = [];
  timelineLimit.value = INITIAL_TIMELINE_LIMIT;

  try {
    const { data } = await SuppliersAPI.get(id);
    supplier.value = data.data;
    if (supplier.value?.name) {
      fetchSupplierActivity(supplier.value.name, 1, false);
    }
  } catch (err) {
    console.error("Error loading supplier details:", err);
    errorMessage.value = err?.response?.data?.message || "Could not load supplier details. Please try again.";
  } finally {
    loading.value = false;
  }
}

function retryLoad() {
  if (lastSupplierId.value) {
    fetchSupplier(lastSupplierId.value);
  }
}

async function open(id) {
  lastSupplierId.value = id;
  activeTab.value = "overview";

  if (window.bootstrap?.Offcanvas && asideEl.value) {
    const aside = window.bootstrap.Offcanvas.getOrCreateInstance(asideEl.value);
    aside.show();
  }

  await fetchSupplier(id);
}

async function renderMap() {
  if (activeTab.value !== "overview" || !supplier.value || !hasLocation.value) return;
  const token = ++mapRenderToken;
  await nextTick();
  if (!mapEl.value || token !== mapRenderToken) return;

  loadingMap.value = true;
  mapError.value = "";

  try {
    const google = await loadGoogleMaps();
    if (token !== mapRenderToken || !mapEl.value) return;

    let center = null;
    if (hasCoordinates.value) {
      center = {
        lat: Number(supplier.value.latitude),
        lng: Number(supplier.value.longitude),
      };
    } else if (supplier.value.address) {
      const geocoder = new google.maps.Geocoder();
      center = await new Promise((resolve) => {
        geocoder.geocode({ address: supplier.value.address }, (results, status) => {
          if (status === "OK" && results?.[0]?.geometry?.location) {
            const loc = results[0].geometry.location;
            resolve({ lat: loc.lat(), lng: loc.lng() });
          } else {
            resolve(null);
          }
        });
      });
    }

    if (token !== mapRenderToken || !mapEl.value) return;

    if (!center) {
      mapError.value = "Exact map pin not available for this address yet.";
      return;
    }

    const map = new google.maps.Map(mapEl.value, {
      center,
      zoom: 15,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      scrollwheel: false,
      gestureHandling: "none",
    });

    new google.maps.Marker({
      position: center,
      map,
      title: supplier.value.name || "Supplier Location",
    });
  } catch (err) {
    console.error("Failed to load supplier map:", err);
    if (token === mapRenderToken) {
      mapError.value = "Could not load Google Maps in this view.";
    }
  } finally {
    if (token === mapRenderToken) {
      loadingMap.value = false;
    }
  }
}

watch(
  () => [supplier.value?.id, activeTab.value],
  ([id, tab]) => {
    if (id && tab === "overview" && hasLocation.value) {
      renderMap();
    }
  }
);

function handleOffcanvasShown() {
  if (supplier.value && activeTab.value === "overview" && hasLocation.value) {
    renderMap();
  }
}

onMounted(() => {
  asideEl.value?.addEventListener("shown.bs.offcanvas", handleOffcanvasShown);
});

onBeforeUnmount(() => {
  asideEl.value?.removeEventListener("shown.bs.offcanvas", handleOffcanvasShown);
});

defineExpose({ open });
</script>

<style scoped>
.sup-aside {
  width: 660px;
  max-width: 100vw;
}

.sup-divider {
  border-bottom: 1px solid #edf0f5;
}

.sup-footer-divider {
  border-top: 1px solid #edf0f5;
}

.sup-section-border {
  border: 1px solid #edf0f5;
}

.sup-dashed-top {
  border-top: 1px dashed #d7dde8;
}

.sup-num {
  font-variant-numeric: tabular-nums;
}

.sup-k {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
  text-transform: uppercase;
  color: #74788d;
}

.sup-nav-tab {
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease;
  margin-bottom: -1px;
}

.sup-nav-tab:hover {
  color: #1e293b;
}

.sup-nav-tab.is-active {
  color: #2164f3;
  border-bottom-color: #2164f3;
}

.sup-line {
  border-bottom: 1px solid #eff2f7;
}

.sup-line.is-last {
  border-bottom: none;
}

.sup-thumb {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
}

.sup-bonus-tag {
  background-color: #e8f5ee;
  color: #198754;
  border-radius: 20px;
  padding: 0 8px;
  font-size: 11px;
  font-weight: 500;
}

.sup-highlight-strip {
  background-color: #f5f8ff;
  border: 1px solid #dce7ff;
}

.sup-highlight-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #fff;
  color: #2164f3;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* History timeline (matches ReceiptDetailsModal.vue): round icon per step joined by a thin line */
.sup-hist-dot {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sup-hist-line {
  flex: 1;
  width: 2px;
  min-height: 12px;
  background-color: #edf0f5;
}
</style>
