<template>
  <div>
    <!-- Page Title & Breadcrumb -->
    <div class="row">
      <div class="col-12">
        <div class="page-title-box d-flex align-items-center justify-content-between gap-2 flex-wrap pb-3">
          <div class="min-w-0">
            <h4 class="mb-0 font-size-18 fw-bold text-dark text-truncate">Supplier Prices</h4>
            <ol class="breadcrumb m-0 mt-1 font-size-12 flex-nowrap">
              <li class="breadcrumb-item d-none d-sm-block"><router-link to="/">Home</router-link></li>
              <li class="breadcrumb-item">Products &amp; stock</li>
              <li class="breadcrumb-item active text-truncate">Supplier Prices</li>
            </ol>
          </div>

          <div class="d-flex align-items-center flex-wrap gap-2 flex-shrink-0">
            <router-link
              to="/suppliers"
              class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap"
            >
              <Icon icon="ri:truck-line" class="fs-5 text-primary d-flex" />
              <span class="d-none d-sm-inline">All Suppliers</span>
            </router-link>
            <button
              type="button"
              class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap"
              title="How Supplier Prices protects your margins"
              aria-label="PaySol Tip: How Supplier Prices protects your margins"
              @click="openPricesTip"
            >
              <Icon icon="ri:lightbulb-flash-line" class="fs-5 text-warning d-flex" />
              <span class="d-none d-sm-inline">PaySol Tip</span>
            </button>
            <router-link
              to="/stock/receive"
              class="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap fw-semibold text-white"
            >
              <Icon icon="ri:inbox-archive-line" class="fs-5 d-flex" />
              <span class="d-none d-sm-inline">Receive Goods</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <div class="d-flex flex-column gap-3">
      <!-- Overview-style page tabs navigation (matching Tabs.List.vue) with sliding ink bar -->
      <nav v-tab-ink class="page-tabs" role="tablist" aria-label="Supplier price views">
        <button
          type="button"
          class="page-tab"
          :class="{ active: activeTab === 'compare' }"
          role="tab"
          :aria-selected="activeTab === 'compare'"
          @click="switchTab('compare')"
        >
          <Icon :icon="activeTab === 'compare' ? 'ri:scales-3-fill' : 'ri:scales-3-line'" class="fs-5" />
          <span>Compare by Product</span>
          <span class="count" :class="{ 'is-zero': products.length === 0 }">{{ products.length }}</span>
        </button>

        <button
          type="button"
          class="page-tab"
          :class="{ active: activeTab === 'vendor' }"
          role="tab"
          :aria-selected="activeTab === 'vendor'"
          @click="switchTab('vendor')"
        >
          <Icon :icon="activeTab === 'vendor' ? 'ri:truck-fill' : 'ri:truck-line'" class="fs-5" />
          <span>By Supplier</span>
          <span class="count" :class="{ 'is-zero': vendorSheets.length === 0 }">{{ vendorSheets.length }}</span>
        </button>
      </nav>

      <!-- Top KPI Strip (matches Suppliers.List.vue flat-card pattern) -->
      <div class="row g-3">
      <div class="col-6 col-md-3">
        <div class="card flat-card mb-0 h-100">
          <div class="card-body py-3 px-3">
            <div class="sp-k">Products Priced</div>
            <div class="font-size-20 fw-bold text-dark sp-num mt-1">
              {{ summary.products_tracked }}
            </div>
            <div class="font-size-11 text-muted mt-1">
              With recorded supplier costs
            </div>
          </div>
        </div>
      </div>

      <div class="col-6 col-md-3">
        <div class="card flat-card mb-0 h-100">
          <div class="card-body py-3 px-3">
            <div class="sp-k">Active Vendors Priced</div>
            <div class="font-size-20 fw-bold text-dark sp-num mt-1">
              {{ summary.suppliers_with_prices }}
            </div>
            <div class="font-size-11 text-muted mt-1">
              Suppliers with delivery rates
            </div>
          </div>
        </div>
      </div>

      <div class="col-6 col-md-3">
        <div class="card flat-card mb-0 h-100">
          <div class="card-body py-3 px-3">
            <div class="sp-k">Comparable Items</div>
            <div class="font-size-20 fw-bold text-primary sp-num mt-1">
              {{ summary.comparable_products }}
            </div>
            <div class="font-size-11 text-muted mt-1">
              Supplied by 2+ vendors
            </div>
          </div>
        </div>
      </div>

      <div class="col-6 col-md-3">
        <div class="card flat-card mb-0 h-100">
          <div class="card-body py-3 px-3">
            <div class="sp-k">Savings Opportunities</div>
            <div class="font-size-20 fw-bold text-success sp-num mt-1">
              {{ summary.potential_savings_items }}
            </div>
            <div class="font-size-11 text-muted mt-1">
              Items with a cheaper vendor
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Card -->
    <div class="card flat-card mb-0">
      <!-- Toolbar: Refresh + Search + Supplier Filter + Multi-supplier Toggle -->
      <div class="card-body border-bottom py-3">
        <div class="d-flex align-items-center flex-wrap gap-2">
          <button
            type="button"
            class="btn btn-white btn-sm d-inline-flex align-items-center justify-content-center"
            style="width: 34px; height: 34px;"
            title="Refresh supplier prices"
            :disabled="loading"
            @click="fetchPrices"
          >
            <Icon icon="ri:refresh-line" class="fs-5" :class="{ 'sp-spin': loading }" />
          </button>

          <div class="position-relative flex-grow-1" style="min-width: 220px;">
            <Icon
              icon="ri:search-line"
              class="position-absolute text-muted"
              style="left: 11px; top: 50%; transform: translateY(-50%); pointer-events: none;"
            />
            <input
              v-model="searchQuery"
              type="text"
              class="form-control form-control-sm ps-4"
              style="height: 34px;"
              placeholder="Search product, SKU, or supplier…"
              @input="debouncedFetch"
            />
          </div>

          <select
            v-model="selectedSupplierId"
            class="form-select form-select-sm w-auto"
            style="min-width: 200px; height: 34px;"
            @change="onSupplierSelectChange"
          >
            <option value="">All Suppliers</option>
            <option v-for="v in vendorOptions" :key="v.id" :value="v.id">
              {{ v.name }}
            </option>
          </select>

          <button
            v-if="activeTab === 'compare'"
            type="button"
            class="btn btn-sm d-inline-flex align-items-center gap-1"
            style="height: 34px;"
            :class="onlyMultiSupplier ? 'btn-soft-primary border border-primary-subtle fw-semibold' : 'btn-white'"
            @click="toggleMultiSupplier"
          >
            <Icon icon="ri:scales-3-line" class="font-size-14" />
            <span>2+ Suppliers Only</span>
          </button>

          <button
            v-if="hasActiveFilters"
            type="button"
            class="btn btn-sm btn-link text-danger text-decoration-none px-2"
            @click="clearFilters"
          >
            Clear
          </button>
        </div>
      </div>

      <!-- Content Body -->
      <div class="card-body p-3 p-md-4 bg-white">
        <!-- Loading Skeleton -->
        <div v-if="loading && !products.length" class="d-flex flex-column gap-3" aria-busy="true">
          <div v-for="n in 3" :key="`sk-p-${n}`" class="rounded-3 p-3 sp-section-border">
            <div class="d-flex align-items-center gap-3 mb-3">
              <SkeletonLoader type="rectangle" width="34px" height="34px" custom-radius="6px" />
              <div class="flex-grow-1">
                <SkeletonLoader type="text" width="38%" height="14px" class="mb-1" />
                <SkeletonLoader type="text" width="22%" height="11px" />
              </div>
            </div>
            <div v-for="r in 2" :key="`sk-r-${r}`" class="d-flex justify-content-between py-2 border-top">
              <SkeletonLoader type="text" width="35%" height="12px" />
              <SkeletonLoader type="text" width="20%" height="12px" />
            </div>
          </div>
        </div>

        <!-- Error -->
        <div
          v-else-if="errorMessage"
          class="alert alert-danger d-flex align-items-center justify-content-between gap-2 mb-0"
        >
          <div class="d-flex align-items-center gap-2 font-size-13">
            <Icon icon="ri:error-warning-line" class="fs-5 flex-shrink-0" />
            <span>{{ errorMessage }}</span>
          </div>
          <button type="button" class="btn btn-sm btn-white" @click="fetchPrices">Retry</button>
        </div>

        <!-- Empty State -->
        <div v-else-if="!products.length && hasActiveFilters" class="rounded-3 sp-section-border p-5 text-center">
          <Icon icon="ri:price-tag-3-line" class="text-muted opacity-50 mb-2" style="font-size: 44px;" />
          <div class="fw-semibold text-dark font-size-15 mb-1">
            No supplier prices match your filters
          </div>
          <div class="font-size-13 text-muted mb-3">
            Try clearing your search or turning off the 2+ suppliers filter.
          </div>
          <button
            type="button"
            class="btn btn-sm btn-soft-primary border border-primary-subtle"
            @click="clearFilters"
          >
            Clear Filters
          </button>
        </div>

        <!-- True Empty State: PaySol Playbook guidance card (matches Suppliers.List.vue) -->
        <PaySolTipCard
          v-else-if="!products.length"
          :title="pricesTip.title"
          :title-muted="pricesTip.titleMuted"
          :description="pricesTip.description"
          :benefits="pricesTip.benefits"
          cta-label="Record Your First Delivery"
          cta-icon="ri:inbox-archive-line"
          cta-note="Prices appear automatically whenever you receive stock with unit costs"
          @action="goToReceiveStock"
        />

        <!-- Tabbed Content with smooth directional slide transition -->
        <Transition v-else :name="tabTransitionName" mode="out-in">
          <!-- TAB 1: Compare by Product -->
          <div v-if="activeTab === 'compare'" key="tab-compare" class="d-flex flex-column gap-3">
          <div
            v-for="prod in products"
            :key="prod.product_id"
            class="rounded-3 sp-section-border overflow-hidden"
          >
            <!-- Product Header -->
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 bg-light">
              <div class="d-flex align-items-center gap-2 min-w-0">
                <span
                  class="sp-thumb"
                  :style="showPhoto(prod) ? null : { backgroundColor: itemTint(prod.product_name).bg, color: itemTint(prod.product_name).fg, borderColor: 'transparent' }"
                >
                  <img
                    v-if="showPhoto(prod)"
                    :src="prod.image_url"
                    alt=""
                    loading="lazy"
                    @error="failedPhotos[prod.product_id] = true"
                  />
                  <Icon v-else :icon="itemTint(prod.product_name).icon" class="font-size-16" />
                </span>
                <div class="min-w-0">
                  <div class="fw-semibold text-dark font-size-14 text-truncate">
                    {{ prod.product_name }}
                  </div>
                  <div class="font-size-11 text-muted">
                    <template v-if="prod.sku">{{ prod.sku }} · </template>
                    <template v-if="prod.selling_price != null">Sell KES {{ formatMoney(prod.selling_price) }} · </template>
                    {{ prod.suppliers_count }} supplier{{ prod.suppliers_count === 1 ? "" : "s" }}
                  </div>
                </div>
              </div>

              <div class="d-flex align-items-center gap-2 flex-shrink-0">
                <span v-if="prod.savings_per_unit > 0" class="sp-best-pill">
                  Save KES {{ formatMoney(prod.savings_per_unit) }} / {{ prod.unit || "unit" }}
                </span>
                <span v-else class="font-size-12 text-muted">
                  Best: <strong class="text-dark sp-num">KES {{ formatMoney(prod.best_effective_cost) }}</strong>
                </span>
              </div>
            </div>

            <!-- Ranked Suppliers for this Product -->
            <div class="px-3">
              <div
                v-for="(sup, idx) in prod.suppliers"
                :key="`${prod.product_id}-${sup.supplier_id || sup.supplier_name}`"
                class="d-flex align-items-center justify-content-between flex-wrap gap-2 py-2 sp-line"
                :class="{ 'is-last': idx === prod.suppliers.length - 1 }"
              >
                <div class="min-w-0 flex-grow-1">
                  <div class="d-flex align-items-center flex-wrap gap-2">
                    <span class="fw-semibold text-dark font-size-13">{{ sup.supplier_name }}</span>
                    <span v-if="sup.is_best && prod.suppliers_count > 1" class="sp-best-pill">
                      Best price
                    </span>
                    <span
                      v-else-if="sup.vs_best_kes > 0"
                      class="badge bg-light text-muted border font-size-10 fw-normal sp-num"
                    >
                      +KES {{ formatMoney(sup.vs_best_kes) }} vs best
                    </span>
                    <span
                      v-if="sup.payment_terms"
                      class="badge bg-light text-secondary border font-size-10 fw-normal"
                    >
                      {{ sup.payment_terms }}
                    </span>
                    <span v-if="sup.last_bonus_quantity > 0" class="sp-bonus-pill">
                      +{{ formatQty(sup.last_bonus_quantity) }} bonus
                    </span>
                  </div>

                  <div class="font-size-11 text-muted mt-1">
                    {{ sup.deliveries_count }} deliver{{ sup.deliveries_count === 1 ? "y" : "ies" }}
                    <template v-if="sup.last_delivered_at"> · Last {{ smartDate(sup.last_delivered_at) }}</template>
                    <template v-if="sup.last_invoice_number"> · Inv <span class="font-monospace">{{ sup.last_invoice_number }}</span></template>
                    <template v-if="sup.min_effective_cost !== sup.max_effective_cost">
                      · Range KES {{ formatMoney(sup.min_effective_cost) }}–{{ formatMoney(sup.max_effective_cost) }}
                    </template>
                  </div>
                </div>

                <div class="d-flex align-items-center gap-3 flex-shrink-0">
                  <div class="text-end sp-num">
                    <div class="fw-bold text-dark font-size-13">
                      KES {{ formatMoney(sup.last_effective_cost) }}
                      <span class="font-size-11 fw-normal text-muted">/ {{ prod.unit || "unit" }}</span>
                    </div>
                    <div class="font-size-11 text-muted d-flex align-items-center justify-content-end gap-2">
                      <span v-if="sup.last_unit_cost !== sup.last_effective_cost">
                        Inv: {{ formatMoney(sup.last_unit_cost) }}
                      </span>
                      <span
                        v-if="sup.price_change_pct != null && sup.price_change_pct !== 0"
                        :class="sup.price_change_pct > 0 ? 'text-danger fw-semibold' : 'text-success fw-semibold'"
                      >
                        {{ sup.price_change_pct > 0 ? "↑" : "↓" }} {{ Math.abs(sup.price_change_pct) }}%
                      </span>
                      <span v-else-if="prod.selling_price != null && sup.last_effective_cost > 0" class="text-muted">
                        Margin {{ marginPct(prod.selling_price, sup.last_effective_cost) }}%
                      </span>
                    </div>
                  </div>

                  <button
                    v-if="sup.supplier_id"
                    type="button"
                    class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                    title="Receive stock from this supplier"
                    @click="openReceive(sup)"
                  >
                    <Icon icon="ri:inbox-archive-line" class="font-size-14 text-primary" />
                    <span class="d-none d-md-inline">Receive</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: By Supplier Price Sheet -->
        <div v-else key="tab-vendor" class="d-flex flex-column gap-3">
          <div v-if="!vendorSheets.length" class="rounded-3 sp-section-border p-4 text-center text-muted font-size-13">
            No supplier price sheets available for the current filter.
          </div>

          <div
            v-for="sheet in vendorSheets"
            :key="sheet.key"
            class="rounded-3 sp-section-border overflow-hidden"
          >
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 bg-light">
              <div class="d-flex align-items-center gap-2 min-w-0">
                <span class="sp-thumb" style="background-color: #eef4ff; color: #2164f3; border-color: transparent;">
                  <Icon icon="ri:truck-line" class="font-size-16" />
                </span>
                <div class="min-w-0">
                  <div class="fw-semibold text-dark font-size-14 text-truncate">{{ sheet.supplier_name }}</div>
                  <div class="font-size-11 text-muted">
                    {{ sheet.items.length }} product{{ sheet.items.length === 1 ? "" : "s" }}
                    <template v-if="sheet.payment_terms"> · {{ sheet.payment_terms }}</template>
                  </div>
                </div>
              </div>

              <button
                v-if="sheet.supplier_id"
                type="button"
                class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1"
                @click="openReceive(sheet)"
              >
                <Icon icon="ri:inbox-archive-line" class="font-size-14" />
                <span>Receive Goods</span>
              </button>
            </div>

            <div class="px-3">
              <div
                v-for="(item, idx) in sheet.items"
                :key="`${sheet.key}-${item.product_id}`"
                class="d-flex align-items-center justify-content-between flex-wrap gap-2 py-2 sp-line"
                :class="{ 'is-last': idx === sheet.items.length - 1 }"
              >
                <div class="min-w-0 flex-grow-1">
                  <div class="d-flex align-items-center flex-wrap gap-2">
                    <span class="fw-medium text-dark font-size-13">{{ item.product_name }}</span>
                    <span v-if="item.is_best && item.suppliers_count > 1" class="sp-best-pill">
                      Best price
                    </span>
                    <span
                      v-else-if="item.vs_best_kes > 0"
                      class="badge bg-warning-subtle text-warning border border-warning-subtle font-size-10 fw-semibold sp-num"
                    >
                      +KES {{ formatMoney(item.vs_best_kes) }} above best
                    </span>
                    <span v-if="item.last_bonus_quantity > 0" class="sp-bonus-pill">
                      +{{ formatQty(item.last_bonus_quantity) }} bonus
                    </span>
                  </div>
                  <div class="font-size-11 text-muted">
                    {{ item.deliveries_count }} deliver{{ item.deliveries_count === 1 ? "y" : "ies" }}
                    <template v-if="item.last_delivered_at"> · Last {{ smartDate(item.last_delivered_at) }}</template>
                    <template v-if="item.min_effective_cost !== item.max_effective_cost">
                      · Range KES {{ formatMoney(item.min_effective_cost) }}–{{ formatMoney(item.max_effective_cost) }}
                    </template>
                  </div>
                </div>

                <div class="text-end sp-num flex-shrink-0">
                  <div class="fw-bold text-dark font-size-13">
                    KES {{ formatMoney(item.last_effective_cost) }}
                    <span class="font-size-11 fw-normal text-muted">/ {{ item.unit || "unit" }}</span>
                  </div>
                  <div class="font-size-11 text-muted">
                    <span v-if="item.last_unit_cost !== item.last_effective_cost" class="me-2">
                      Inv: {{ formatMoney(item.last_unit_cost) }}
                    </span>
                    <span
                      v-if="item.price_change_pct != null && item.price_change_pct !== 0"
                      :class="item.price_change_pct > 0 ? 'text-danger fw-semibold' : 'text-success fw-semibold'"
                    >
                      {{ item.price_change_pct > 0 ? "↑" : "↓" }} {{ Math.abs(item.price_change_pct) }}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </Transition>
      </div>
    </div>
    </div>

    <!-- PaySol Tip Modal (viewable anytime from the page header) -->
    <div
      class="modal fade"
      id="supplierPricesTipModal"
      ref="tipModalEl"
      tabindex="-1"
      aria-labelledby="supplierPricesTipModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content border-0 bg-transparent shadow-none">
          <PaySolTipCard
            :title="pricesTip.title"
            :title-muted="pricesTip.titleMuted"
            :description="pricesTip.description"
            :benefits="pricesTip.benefits"
            cta-label="Record a Stock Delivery"
            cta-icon="ri:inbox-archive-line"
            cta-note="Prices update automatically whenever you receive stock with unit costs"
            :dismissible="true"
            :elevated="true"
            @action="receiveFromTip"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Icon } from "@iconify/vue";
import SuppliersAPI from "@/api/suppliers";
import PaySolTipCard from "@/components/Guidance/PaySolTipCard.vue";
import SkeletonLoader from "@/components/Loaders/SkeletonLoader.vue";
import { smartDate } from "@/utils/dates";

const route = useRoute();
const router = useRouter();

const tipModalEl = ref(null);
const pricesTip = {
  title: "Compare Buying Costs",
  titleMuted: "Buy Smarter Every Restock",
  description:
    "Every stock delivery you record builds your live supplier price book — so you can compare net landed costs, bonus stock, and price changes before you reorder.",
  benefits: [
    {
      icon: "ri:scales-3-fill",
      title: "Compare True Landed Cost",
      text: "See which vendor actually gives the lowest cost per unit once bonus crates and free units are factored in.",
    },
    {
      icon: "ri:line-chart-fill",
      title: "Catch Quiet Price Increases",
      text: "Spot percentage jumps against a supplier's previous invoice before higher buying costs shrink your margins.",
    },
    {
      icon: "ri:hand-coin-fill",
      title: "Negotiate With Proof",
      text: "Walk into every reorder knowing your lowest recorded rate, historical range, and better offers from other vendors.",
    },
  ],
};

function openPricesTip() {
  if (window.bootstrap?.Modal && tipModalEl.value) {
    window.bootstrap.Modal.getOrCreateInstance(tipModalEl.value).show();
  }
}

function goToReceiveStock() {
  router.push("/stock/receive");
}

function receiveFromTip() {
  if (window.bootstrap?.Modal && tipModalEl.value) {
    window.bootstrap.Modal.getInstance(tipModalEl.value)?.hide();
  }
  goToReceiveStock();
}

const activeTab = ref("compare");
const tabDirection = ref("forward");
const tabTransitionName = computed(() =>
  tabDirection.value === "forward" ? "sp-tab-slide-left" : "sp-tab-slide-right"
);
const loading = ref(false);
const errorMessage = ref("");
const products = ref([]);
const suppliersList = ref([]);
const summary = ref({
  products_tracked: 0,
  suppliers_with_prices: 0,
  comparable_products: 0,
  potential_savings_items: 0,
});

const searchQuery = ref("");
const selectedSupplierId = ref("");
const onlyMultiSupplier = ref(false);
const failedPhotos = reactive({});
let searchTimer = null;

const hasActiveFilters = computed(
  () => Boolean(searchQuery.value.trim() || selectedSupplierId.value || onlyMultiSupplier.value)
);

const vendorOptions = computed(() => {
  const map = new Map();
  for (const s of suppliersList.value) {
    if (s?.id) map.set(s.id, { id: s.id, name: s.name });
  }
  for (const p of products.value) {
    for (const s of p.suppliers || []) {
      if (s?.supplier_id && !map.has(s.supplier_id)) {
        map.set(s.supplier_id, { id: s.supplier_id, name: s.supplier_name });
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
});

const vendorSheets = computed(() => {
  const map = new Map();
  for (const p of products.value) {
    for (const s of p.suppliers || []) {
      if (selectedSupplierId.value && s.supplier_id !== selectedSupplierId.value) continue;
      const key = s.supplier_id || `name:${s.supplier_name}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          supplier_id: s.supplier_id,
          supplier_name: s.supplier_name,
          payment_terms: s.payment_terms,
          items: [],
        });
      }
      map.get(key).items.push({
        ...s,
        product_id: p.product_id,
        product_name: p.product_name,
        unit: p.unit,
        suppliers_count: p.suppliers_count,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.supplier_name.localeCompare(b.supplier_name));
});

function showPhoto(prod) {
  return Boolean(prod?.image_url && !failedPhotos[prod.product_id]);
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

function marginPct(sell, cost) {
  const s = Number(sell || 0);
  const c = Number(cost || 0);
  if (s <= 0) return "0";
  return Math.round(((s - c) / s) * 100);
}

async function fetchSuppliersDirectory() {
  try {
    const { data } = await SuppliersAPI.list({ status: "all", per_page: 100 });
    suppliersList.value = Array.isArray(data?.data) ? data.data : [];
  } catch {
    // Non-blocking: vendorOptions still populates from prices response
  }
}

async function fetchPrices() {
  loading.value = true;
  errorMessage.value = "";
  try {
    const params = {};
    if (searchQuery.value.trim()) params.search = searchQuery.value.trim();
    if (selectedSupplierId.value) params.supplier_id = selectedSupplierId.value;
    if (onlyMultiSupplier.value && activeTab.value === "compare") params.only_multi_supplier = 1;

    const { data } = await SuppliersAPI.prices(params);
    products.value = Array.isArray(data?.data) ? data.data : [];
    summary.value = data?.meta?.summary || {
      products_tracked: products.value.length,
      suppliers_with_prices: 0,
      comparable_products: 0,
      potential_savings_items: 0,
    };
  } catch (err) {
    console.error("Failed to load supplier prices:", err);
    errorMessage.value = err?.response?.data?.message || "Could not load supplier prices. Please try again.";
  } finally {
    loading.value = false;
  }
}

function switchTab(tab) {
  if (tab === activeTab.value) return;
  const order = ["compare", "vendor"];
  tabDirection.value = order.indexOf(tab) >= order.indexOf(activeTab.value) ? "forward" : "backward";
  activeTab.value = tab;
  if (tab === "vendor" && onlyMultiSupplier.value) {
    onlyMultiSupplier.value = false;
    fetchPrices();
  }
}

function debouncedFetch() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(fetchPrices, 260);
}

function onSupplierSelectChange() {
  const query = { ...route.query };
  if (selectedSupplierId.value) {
    query.supplier_id = selectedSupplierId.value;
  } else {
    delete query.supplier_id;
  }
  router.replace({ query });
  fetchPrices();
}

function toggleMultiSupplier() {
  onlyMultiSupplier.value = !onlyMultiSupplier.value;
  fetchPrices();
}

function clearFilters() {
  searchQuery.value = "";
  selectedSupplierId.value = "";
  onlyMultiSupplier.value = false;
  if (route.query.supplier_id) {
    const query = { ...route.query };
    delete query.supplier_id;
    router.replace({ query });
  }
  fetchPrices();
}

function openReceive(sup) {
  router.push({
    path: "/stock",
    query: {
      action: "receive",
      supplier_id: sup.supplier_id,
      supplier_name: sup.supplier_name,
    },
  });
}

function syncFromRoute() {
  const qSupplier = String(route.query.supplier_id || "").trim();
  if (qSupplier) {
    selectedSupplierId.value = qSupplier;
    activeTab.value = "vendor";
  }
}

watch(
  () => route.query.supplier_id,
  (val) => {
    const next = String(val || "").trim();
    if (next !== selectedSupplierId.value) {
      selectedSupplierId.value = next;
      if (next) activeTab.value = "vendor";
      fetchPrices();
    }
  }
);

onMounted(() => {
  syncFromRoute();
  fetchSuppliersDirectory();
  fetchPrices();
});
</script>

<style scoped>
.sp-divider {
  border-bottom: 1px solid #edf0f5;
}

.sp-section-border {
  border: 1px solid #edf0f5;
}

.sp-num {
  font-variant-numeric: tabular-nums;
}

.sp-k {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
  text-transform: uppercase;
  color: #74788d;
}

.sp-line {
  border-bottom: 1px solid #eff2f7;
}

.sp-line.is-last {
  border-bottom: none;
}

.sp-thumb {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: #fff;
  border: 1px solid #eff2f7;
}

.sp-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.sp-best-pill {
  background-color: #e8f5ee;
  color: #198754;
  border-radius: 20px;
  padding: 1px 8px;
  font-size: 11px;
  font-weight: 600;
}

.sp-bonus-pill {
  background-color: #eef4ff;
  color: #2164f3;
  border-radius: 20px;
  padding: 1px 8px;
  font-size: 11px;
  font-weight: 500;
}

.sp-spin {
  animation: sp-rotate 0.8s linear infinite;
}

/* Smooth directional panel transition when switching tabs */
.sp-tab-slide-left-enter-active,
.sp-tab-slide-left-leave-active,
.sp-tab-slide-right-enter-active,
.sp-tab-slide-right-leave-active {
  transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity, transform;
}

.sp-tab-slide-left-enter-from {
  opacity: 0;
  transform: translateX(12px);
}

.sp-tab-slide-left-leave-to {
  opacity: 0;
  transform: translateX(-12px);
}

.sp-tab-slide-right-enter-from {
  opacity: 0;
  transform: translateX(-12px);
}

.sp-tab-slide-right-leave-to {
  opacity: 0;
  transform: translateX(12px);
}

@media (prefers-reduced-motion: reduce) {
  .sp-tab-slide-left-enter-active,
  .sp-tab-slide-left-leave-active,
  .sp-tab-slide-right-enter-active,
  .sp-tab-slide-right-leave-active {
    transition: none !important;
  }
}

@keyframes sp-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
