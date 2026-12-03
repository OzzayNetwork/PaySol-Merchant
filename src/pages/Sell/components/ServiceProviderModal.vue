<template>
  <div
    v-if="visible && product"
    class="modal fade show d-block"
    tabindex="-1"
    style="background-color: rgba(15, 23, 42, 0.55); z-index: 1065;"
    @click.self="handleClose"
  >
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" style="max-width: 540px;">
      <div class="modal-content border rounded-3 bg-white">
        <!-- Header -->
        <div class="modal-header bg-white border-bottom py-3 px-4">
          <div class="d-flex align-items-center gap-2 min-w-0">
            <div
              class="d-flex align-items-center justify-content-center rounded-2 bg-primary-subtle text-primary border border-primary-subtle flex-shrink-0"
              style="width: 36px; height: 36px;"
            >
              <Icon icon="ri:user-star-line" class="fs-5" />
            </div>
            <div class="min-w-0">
              <h5 class="modal-title font-size-15 fw-bold mb-0 text-dark">
                {{ editingItem ? 'Assign or Update Service Provider' : 'Who Performed This Service?' }}
              </h5>
              <small class="text-muted font-size-12 text-truncate d-block">
                {{ productName }} · {{ formatMoney(unitPrice) }} each
              </small>
            </div>
          </div>
          <button
            type="button"
            class="btn-close shadow-none"
            :disabled="submitting || addingProvider"
            @click="handleClose"
          ></button>
        </div>

        <!-- Body -->
        <div class="modal-body p-4 d-flex flex-column gap-3">
          <!-- Selected Service Card (matching ItemDiscountModal / PaymentModal summary box) -->
          <div class="rounded-3 overflow-hidden service-details-box flex-shrink-0">
            <div
              class="d-flex align-items-center justify-content-between gap-3 px-3 py-2 bg-white"
              :class="{ 'service-detail-row': mode === 'allocate' && allocatedEntries.length > 0 }"
            >
              <div class="d-flex align-items-center gap-2 min-w-0">
                <div
                  class="rounded-2 bg-light border d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0"
                  style="width: 38px; height: 38px;"
                >
                  <img
                    v-if="productImage"
                    :src="productImage"
                    :alt="productName"
                    class="w-100 h-100 object-fit-contain p-1"
                  />
                  <Icon v-else icon="ri:scissors-cut-line" class="text-primary fs-5" />
                </div>
                <div class="min-w-0">
                  <div class="fw-bold font-size-14 text-dark text-truncate">{{ productName }}</div>
                  <div class="font-size-12 text-muted">
                    {{ formatMoney(unitPrice) }} each
                    <template v-if="productDuration"> · {{ productDuration }} min</template>
                  </div>
                </div>
              </div>
              <div class="text-end flex-shrink-0">
                <div class="font-size-11 text-muted text-uppercase fw-semibold">
                  {{ mode === 'split' ? 'Split 1 Service' : `${totalAllocatedQty} Assigned` }}
                </div>
                <div class="fw-bold font-size-15 text-success">
                  {{ formatMoney(mode === 'split' ? unitPrice : totalAllocatedQty * unitPrice) }}
                </div>
              </div>
            </div>
            <div
              v-if="mode === 'allocate' && allocatedEntries.length > 0"
              class="d-flex flex-wrap gap-1 align-items-center px-3 py-2"
            >
              <span class="font-size-11 fw-semibold text-dark me-1">Selected:</span>
              <span
                v-for="entry in allocatedEntries"
                :key="entry.key"
                class="badge d-inline-flex align-items-center gap-1 py-1 px-2 rounded-pill font-size-11 fw-semibold"
                :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
              >
                <img
                  v-if="entry.worker.profile_photo_url"
                  :src="entry.worker.profile_photo_url"
                  :alt="entry.worker.name"
                  class="rounded-circle object-fit-cover flex-shrink-0"
                  style="width: 16px; height: 16px;"
                />
                <span
                  v-else
                  class="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0 text-white bg-primary"
                  style="width: 16px; height: 16px; font-size: 9px;"
                >
                  {{ initials(entry.worker.name) }}
                </span>
                <span>{{ entry.worker.name }} × {{ entry.quantity }}</span>
                <button
                  type="button"
                  class="btn btn-link p-0 lh-1 text-decoration-none d-inline-flex align-items-center"
                  :style="{ color: PRODUCT_TAG_TONES.blue.color }"
                  title="Clear"
                  @click="setWorkerQty(entry.worker, 0)"
                >
                  <Icon icon="ri:close-line" class="font-size-13" />
                </button>
              </span>
            </div>
          </div>

          <!-- ReferenceAlert Tip (exact match to ItemDiscountModal.vue) -->
          <ReferenceAlert
            class="flex-shrink-0"
            tone="info"
            bordered
            icon="ri:lightbulb-line"
            title="Tip"
          >
            <span v-if="mode === 'allocate'">
              Tap a provider to assign 1 service, or use <strong>+ / −</strong> when multiple people use the same or different providers on one bill.
            </span>
            <span v-else>
              Select 2 or more providers who worked together on <strong>1 × {{ productName }}</strong>. Shares must total 100%.
            </span>
          </ReferenceAlert>

          <!-- Mode Tabs + Quick Add -->
          <div class="d-flex align-items-end justify-content-between gap-2 flex-wrap border-bottom flex-shrink-0">
            <nav v-tab-ink class="page-tabs border-bottom-0 mb-0" role="tablist" aria-label="Assignment mode">
              <button
                type="button"
                class="page-tab"
                :class="{ active: mode === 'allocate' }"
                role="tab"
                :aria-selected="mode === 'allocate'"
                @click="mode = 'allocate'"
              >
                <Icon :icon="mode === 'allocate' ? 'ri:group-fill' : 'ri:group-line'" class="fs-5" />
                <span>By Person (1 or Group)</span>
              </button>
              <button
                type="button"
                class="page-tab"
                :class="{ active: mode === 'split' }"
                role="tab"
                :aria-selected="mode === 'split'"
                @click="switchToSplitMode"
              >
                <Icon :icon="mode === 'split' ? 'ri:pie-chart-2-fill' : 'ri:pie-chart-2-line'" class="fs-5" />
                <span>Split 1 Service</span>
              </button>
            </nav>

            <button
              v-if="canManageProviders"
              type="button"
              class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1 mb-2"
              @click="toggleQuickAdd"
            >
              <Icon :icon="showQuickAdd ? 'ri:close-line' : 'ri:user-add-line'" />
              <span>{{ showQuickAdd ? 'Cancel' : 'Quick Add Provider' }}</span>
            </button>
          </div>

          <!-- Inline Quick Add Provider (Owner / Manager only) -->
          <div v-if="showQuickAdd && canManageProviders" class="border rounded-3 p-3 bg-light flex-shrink-0">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="fw-semibold font-size-13 text-dark">New Service Provider</span>
              <span class="font-size-11 text-muted">Saved to your team immediately</span>
            </div>
            <div class="row g-2">
              <div class="col-12 col-sm-6">
                <label class="form-label font-size-12 mb-1">Full Name <span class="text-danger">*</span></label>
                <input
                  v-model="quickAdd.name"
                  type="text"
                  class="form-control form-control-sm"
                  placeholder="e.g. Brian Ochieng"
                  maxlength="120"
                  @keyup.enter="submitQuickAdd"
                />
              </div>
              <div class="col-12 col-sm-6">
                <label class="form-label font-size-12 mb-1">Specialty / Title</label>
                <input
                  v-model="quickAdd.job_title"
                  type="text"
                  class="form-control form-control-sm"
                  placeholder="e.g. Barber, Stylist"
                  maxlength="80"
                  @keyup.enter="submitQuickAdd"
                />
              </div>
              <div class="col-12 col-sm-7">
                <label class="form-label font-size-12 mb-1">Phone (optional)</label>
                <input
                  v-model="quickAdd.phone"
                  type="text"
                  class="form-control form-control-sm"
                  placeholder="0712345678"
                  maxlength="30"
                  @keyup.enter="submitQuickAdd"
                />
              </div>
              <div class="col-12 col-sm-5 d-flex align-items-end">
                <button
                  type="button"
                  class="btn btn-primary btn-sm w-100"
                  :disabled="addingProvider || !quickAdd.name.trim()"
                  @click="submitQuickAdd"
                >
                  <span v-if="addingProvider" class="spinner-border spinner-border-sm me-1"></span>
                  Save & Select
                </button>
              </div>
            </div>
            <div v-if="quickAddError" class="text-danger font-size-12 mt-2">
              {{ quickAddError }}
            </div>
          </div>

          <!-- Search Input (PaySol standard search-box) -->
          <div class="search-box mb-0 me-0 flex-shrink-0">
            <div class="position-relative">
              <form @submit.prevent class="input-group bg-light rounded pb-0 flex-nowrap">
                <div class="flex-grow-1">
                  <input
                    ref="searchInputRef"
                    v-model="searchQuery"
                    type="text"
                    class="form-control bg-light rounded flex-grow-1"
                    style="border-radius: 0px; padding-right: 35px;"
                    placeholder="Search provider by name, specialty, or phone..."
                    spellcheck="false"
                    aria-label="Search service providers"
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

          <!-- Split Equality Controls (Split mode) -->
          <div
            v-if="mode === 'split' && splitSelected.length >= 2"
            class="d-flex align-items-center justify-content-between gap-2 border rounded px-3 py-2 bg-light font-size-12 flex-shrink-0"
          >
            <div class="form-check form-switch mb-0">
              <input
                id="splitEqualSwitch"
                v-model="splitEqually"
                class="form-check-input"
                type="checkbox"
                @change="rebalanceSplitShares"
              />
              <label class="form-check-label text-dark fw-medium" for="splitEqualSwitch">
                Split commission equally ({{ Math.round((100 / splitSelected.length) * 10) / 10 }}% each)
              </label>
            </div>
            <span
              class="fw-bold"
              :class="Math.abs(totalSplitPercent - 100) <= 0.1 ? 'text-success' : 'text-danger'"
            >
              {{ totalSplitPercent.toFixed(0) }}% / 100%
            </span>
          </div>

          <!-- Provider List -->
          <div v-if="loading" class="d-flex flex-column gap-2 py-2">
            <div v-for="n in 4" :key="n" class="border rounded-3 p-3 bg-light">
              <div class="placeholder-glow d-flex align-items-center justify-content-between">
                <span class="placeholder col-5 rounded"></span>
                <span class="placeholder col-2 rounded"></span>
              </div>
            </div>
          </div>

          <ReferenceAlert
            v-else-if="loadError"
            tone="danger"
            bordered
            icon="ri:error-warning-line"
            title="Could not load providers"
            :message="loadError"
          />

          <div
            v-else-if="filteredWorkers.length === 0"
            class="text-center py-4 px-3 border rounded-3 bg-light"
          >
            <Icon icon="ri:user-search-line" class="fs-2 text-muted mb-2" />
            <div class="fw-semibold font-size-13 text-dark mb-1">
              {{ searchQuery ? 'No matching providers found' : 'No active service providers yet' }}
            </div>
            <p class="font-size-12 text-muted mb-2">
              {{
                canManageProviders
                  ? 'Use Quick Add Provider above to add someone right now.'
                  : 'Ask an owner or manager to add service providers in Staff.'
              }}
            </p>
          </div>

          <div v-else class="provider-list d-flex flex-column gap-2">
            <div
              v-for="worker in filteredWorkers"
              :key="workerKey(worker)"
              class="border rounded-3 px-3 py-2 d-flex align-items-center justify-content-between gap-2 transition-all"
              :class="rowClasses(worker)"
              @click="handleRowClick(worker)"
            >
              <!-- Left: Avatar (Photo or Abbreviations) + Details -->
              <div class="d-flex align-items-center gap-2 min-w-0 flex-grow-1">
                <div class="avatar-xs flex-shrink-0">
                  <img
                    v-if="worker.profile_photo_url"
                    :src="worker.profile_photo_url"
                    :alt="worker.name"
                    class="rounded-circle object-fit-cover w-100 h-100 border"
                  />
                  <span
                    v-else
                    class="avatar-title rounded-circle fw-semibold font-size-11 border"
                    :class="isWorkerSelected(worker) ? 'bg-primary text-white border-primary' : 'bg-light text-dark border-secondary-subtle'"
                  >
                    {{ initials(worker.name) }}
                  </span>
                </div>
                <div class="min-w-0">
                  <div class="d-flex align-items-center gap-1 flex-wrap">
                    <span class="fw-semibold font-size-13 text-dark text-truncate">{{ worker.name }}</span>
                    <span
                      v-if="worker.source === 'staff' && !worker.worker_id"
                      class="badge bg-light text-muted border font-size-10"
                      title="Login staff member — must be enabled as a service provider in Staff first"
                    >
                      Staff
                    </span>
                  </div>
                  <div class="font-size-11 text-muted text-truncate d-flex align-items-center gap-2">
                    <span v-if="worker.job_title">{{ worker.job_title }}</span>
                    <span v-else-if="worker.role">{{ worker.role }}</span>
                    <span v-if="worker.branch?.name">· {{ worker.branch.name }}</span>
                  </div>
                  <div
                    v-if="worker.source === 'staff' && !worker.worker_id"
                    class="font-size-11 text-warning mt-1"
                  >
                    Ask owner/manager to enable this staff member as a provider
                  </div>
                </div>
              </div>

              <!-- Right Controls: Allocate Qty Stepper -->
              <div v-if="mode === 'allocate'" class="d-flex align-items-center gap-1 flex-shrink-0" @click.stop>
                <button
                  type="button"
                  class="btn btn-sm btn-white border px-2 lh-1"
                  style="min-width: 30px; height: 30px;"
                  :disabled="getWorkerQty(worker) <= 0 || isUnlinkableStaff(worker)"
                  @click="adjustWorkerQty(worker, -1)"
                >
                  <Icon icon="ri:subtract-line" />
                </button>
                <span
                  class="fw-bold font-size-13 text-center"
                  :class="getWorkerQty(worker) > 0 ? 'text-primary' : 'text-muted'"
                  style="min-width: 24px;"
                >
                  {{ getWorkerQty(worker) }}
                </span>
                <button
                  type="button"
                  class="btn btn-sm btn-white border px-2 lh-1"
                  style="min-width: 30px; height: 30px;"
                  :disabled="isUnlinkableStaff(worker)"
                  @click="adjustWorkerQty(worker, 1)"
                >
                  <Icon icon="ri:add-line" />
                </button>
              </div>

              <!-- Right Controls: Split Checkbox + Share % -->
              <div v-else class="d-flex align-items-center gap-2 flex-shrink-0" @click.stop>
                <div v-if="isInSplit(worker) && !splitEqually" class="input-group input-group-sm" style="width: 86px;">
                  <input
                    type="number"
                    min="1"
                    max="99"
                    class="form-control text-end px-1"
                    :value="getSplitPercent(worker)"
                    @input="setSplitPercent(worker, $event.target.value)"
                  />
                  <span class="input-group-text px-1 font-size-11">%</span>
                </div>
                <span v-else-if="isInSplit(worker)" class="badge bg-primary-subtle text-primary border border-primary-subtle font-size-11">
                  {{ getSplitPercent(worker) }}%
                </span>
                <button
                  type="button"
                  class="btn btn-sm border d-flex align-items-center justify-content-center"
                  :class="isInSplit(worker) ? 'btn-primary' : 'btn-white text-muted'"
                  style="width: 30px; height: 30px;"
                  :disabled="isUnlinkableStaff(worker)"
                  @click="toggleSplitWorker(worker)"
                >
                  <Icon :icon="isInSplit(worker) ? 'ri:check-line' : 'ri:add-line'" />
                </button>
              </div>
            </div>
          </div>

          <div v-if="submitError" class="alert alert-danger border font-size-12 py-2 mb-0">
            {{ submitError }}
          </div>
        </div>

        <!-- Footer -->
        <div class="modal-footer bg-white border-top px-4 py-3 d-flex align-items-center justify-content-between gap-2">
          <button
            type="button"
            class="btn btn-white border"
            :disabled="submitting"
            @click="handleClose"
          >
            Cancel
          </button>

          <button
            type="button"
            class="btn btn-primary fw-semibold d-inline-flex align-items-center gap-2"
            :disabled="!canConfirm || submitting"
            @click="confirmSelection"
          >
            <span v-if="submitting" class="spinner-border spinner-border-sm"></span>
            <Icon v-else icon="ri:check-line" class="fs-5" />
            <span>{{ confirmButtonLabel }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { Icon } from '@iconify/vue';
import ReferenceAlert from '@/components/ReferenceAlert.vue';
import serviceWorkersApi from '@/api/serviceWorkers';
import { useAuthStore } from '@/stores/auth';
import { PRODUCT_TAG_TONES, productTagStyle } from '@/pages/Products/helpers/productMeta';

const props = defineProps({
  visible: { type: Boolean, default: false },
  product: { type: Object, default: null },
  editingItem: { type: Object, default: null },
  branchId: { type: [Number, String], default: null },
});

const emit = defineEmits(['close', 'confirm']);

const authStore = useAuthStore();

function formatMoney(val) {
  const currency = authStore.tenant?.currency || 'KES';
  return Number(val || 0).toLocaleString('en-US', { style: 'currency', currency });
}

const canManageProviders = computed(() =>
  ['owner', 'manager'].includes(String(authStore.role || authStore.membership?.role || '').toLowerCase())
);

const productName = computed(() =>
  props.product?.name || props.product?.productname || props.editingItem?.product?.name || 'Service'
);

const productImage = computed(() =>
  props.product?.image_url || props.product?.image || props.editingItem?.product?.image_url || null
);

const productDuration = computed(() =>
  props.product?.service_duration_min || props.editingItem?.product?.service_duration_min || null
);

const unitPrice = computed(() =>
  Number(
    props.editingItem?.unit_price ??
      props.product?.selling_price ??
      props.product?.price ??
      0
  )
);

const searchInputRef = ref(null);
const loading = ref(false);
const loadError = ref('');
const submitError = ref('');
const submitting = ref(false);
const workers = ref([]);
const searchQuery = ref('');

const mode = ref('allocate'); // 'allocate' | 'split'
const qtyMap = ref({}); // { [workerKey]: number }

const splitEqually = ref(true);
const splitSelected = ref([]); // [{ key, worker, percent }]

const showQuickAdd = ref(false);
const addingProvider = ref(false);
const quickAddError = ref('');
const quickAdd = ref({ name: '', job_title: '', phone: '' });

function workerKey(worker) {
  if (!worker) return '';
  return worker.worker_id ? `w:${worker.worker_id}` : `u:${worker.user_id}`;
}

function initials(name) {
  const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function isUnlinkableStaff(worker) {
  return worker.source === 'staff' && !worker.worker_id;
}

const filteredWorkers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return workers.value;
  return workers.value.filter((w) =>
    [w.name, w.job_title, w.role, w.phone, w.branch?.name]
      .filter(Boolean)
      .some((field) => String(field).toLowerCase().includes(q))
  );
});

const allocatedEntries = computed(() => {
  const entries = [];
  for (const w of workers.value) {
    const key = workerKey(w);
    const qty = Number(qtyMap.value[key] || 0);
    if (qty > 0) {
      entries.push({ key, worker: w, quantity: qty });
    }
  }
  return entries;
});

const totalAllocatedQty = computed(() =>
  allocatedEntries.value.reduce((sum, e) => sum + e.quantity, 0)
);

const totalSplitPercent = computed(() =>
  splitSelected.value.reduce((sum, item) => sum + (Number(item.percent) || 0), 0)
);

const canConfirm = computed(() => {
  if (mode.value === 'allocate') {
    return totalAllocatedQty.value > 0;
  }
  return (
    splitSelected.value.length >= 2 &&
    Math.abs(totalSplitPercent.value - 100) <= 0.1 &&
    splitSelected.value.every((item) => Number(item.percent) > 0)
  );
});

const confirmButtonLabel = computed(() => {
  if (submitting.value) return 'Saving...';
  if (mode.value === 'split') {
    if (splitSelected.value.length < 2) return 'Pick 2+ Providers';
    return props.editingItem
      ? `Save Split (${splitSelected.value.length})`
      : `Add Split Service · ${formatMoney(unitPrice.value)}`;
  }
  const qty = totalAllocatedQty.value;
  if (qty <= 0) return props.editingItem ? 'Select Provider' : 'Add to Cart';
  const total = formatMoney(qty * unitPrice.value);
  if (props.editingItem) {
    return allocatedEntries.value.length > 1
      ? `Update (${qty} across ${allocatedEntries.value.length})`
      : `Assign Provider (${qty})`;
  }
  return `Add ${qty} to Cart · ${total}`;
});

function getWorkerQty(worker) {
  return Number(qtyMap.value[workerKey(worker)] || 0);
}

function setWorkerQty(worker, qty) {
  if (isUnlinkableStaff(worker)) return;
  const key = workerKey(worker);
  const next = Math.max(0, Math.round(Number(qty) || 0));
  qtyMap.value = { ...qtyMap.value, [key]: next };
  submitError.value = '';
}

function adjustWorkerQty(worker, delta) {
  setWorkerQty(worker, getWorkerQty(worker) + delta);
}

function isInSplit(worker) {
  const key = workerKey(worker);
  return splitSelected.value.some((s) => s.key === key);
}

function getSplitPercent(worker) {
  const key = workerKey(worker);
  const found = splitSelected.value.find((s) => s.key === key);
  return found ? found.percent : 0;
}

function rebalanceSplitShares() {
  const count = splitSelected.value.length;
  if (count === 0) return;
  const base = Math.floor((100 / count) * 100) / 100;
  let remainder = Math.round((100 - base * count) * 100) / 100;
  splitSelected.value = splitSelected.value.map((entry, idx) => ({
    ...entry,
    percent: idx === 0 ? Math.round((base + remainder) * 100) / 100 : base,
  }));
}

function toggleSplitWorker(worker) {
  if (isUnlinkableStaff(worker)) return;
  const key = workerKey(worker);
  const exists = splitSelected.value.some((s) => s.key === key);
  if (exists) {
    splitSelected.value = splitSelected.value.filter((s) => s.key !== key);
  } else {
    splitSelected.value = [...splitSelected.value, { key, worker, percent: 0 }];
  }
  if (splitEqually.value) {
    rebalanceSplitShares();
  }
  submitError.value = '';
}

function setSplitPercent(worker, rawVal) {
  const key = workerKey(worker);
  const num = Math.max(0, Math.min(100, Number(rawVal) || 0));
  splitSelected.value = splitSelected.value.map((s) =>
    s.key === key ? { ...s, percent: num } : s
  );
}

function switchToSplitMode() {
  mode.value = 'split';
  if (splitSelected.value.length === 0 && allocatedEntries.value.length > 0) {
    splitSelected.value = allocatedEntries.value.map((e) => ({
      key: e.key,
      worker: e.worker,
      percent: 0,
    }));
    rebalanceSplitShares();
  }
}

function isWorkerSelected(worker) {
  return mode.value === 'allocate' ? getWorkerQty(worker) > 0 : isInSplit(worker);
}

function rowClasses(worker) {
  if (isUnlinkableStaff(worker)) return 'bg-light text-muted opacity-75';
  if (isWorkerSelected(worker)) return 'border-primary bg-primary-subtle cursor-pointer';
  return 'bg-white border cursor-pointer hover-row';
}

function handleRowClick(worker) {
  if (isUnlinkableStaff(worker)) return;
  if (mode.value === 'split') {
    toggleSplitWorker(worker);
    return;
  }
  const current = getWorkerQty(worker);
  if (current === 0) {
    setWorkerQty(worker, props.editingItem && allocatedEntries.value.length === 0 ? Math.max(1, Number(props.editingItem.quantity || 1)) : 1);
  } else if (allocatedEntries.value.length === 1 && props.editingItem) {
    // Keep selection when tapping already-selected single provider in edit mode
    return;
  } else {
    adjustWorkerQty(worker, 1);
  }
}

function seedFromEditingItem() {
  qtyMap.value = {};
  splitSelected.value = [];
  mode.value = 'allocate';
  if (!props.editingItem) return;

  const existing = Array.isArray(props.editingItem.providers) ? props.editingItem.providers : [];
  if (existing.length > 1) {
    mode.value = 'split';
    const mapped = existing
      .map((p) => {
        const match = workers.value.find((w) => String(w.worker_id) === String(p.worker_id));
        const worker = match || {
          worker_id: p.worker_id,
          name: p.name || 'Provider',
          job_title: p.job_title || null,
          source: 'worker',
        };
        return {
          key: workerKey(worker),
          worker,
          percent: p.share != null ? Math.round(Number(p.share) * 10000) / 100 : Math.round((100 / existing.length) * 100) / 100,
        };
      });
    splitSelected.value = mapped;
    splitEqually.value = existing.every((p) => p.share == null);
    if (splitEqually.value) rebalanceSplitShares();
  } else if (existing.length === 1) {
    const p = existing[0];
    const key = `w:${p.worker_id}`;
    qtyMap.value = { [key]: Math.max(1, Number(props.editingItem.quantity || 1)) };
  }
}

async function fetchProviders() {
  loading.value = true;
  loadError.value = '';
  try {
    const params = props.branchId ? { branch_id: props.branchId } : {};
    const { data } = await serviceWorkersApi.pickList(params);
    workers.value = Array.isArray(data?.data) ? data.data : [];
    seedFromEditingItem();
  } catch (err) {
    loadError.value = err?.response?.data?.message || 'Could not load service providers.';
  } finally {
    loading.value = false;
  }
}

function toggleQuickAdd() {
  showQuickAdd.value = !showQuickAdd.value;
  quickAddError.value = '';
}

async function submitQuickAdd() {
  const name = quickAdd.value.name.trim();
  if (!name || addingProvider.value) return;
  addingProvider.value = true;
  quickAddError.value = '';
  try {
    const payload = {
      name,
      job_title: quickAdd.value.job_title.trim() || null,
      phone: quickAdd.value.phone.trim() || null,
      branch_id: props.branchId ? Number(props.branchId) : null,
      services: props.product?.id ? [{ product_id: props.product.id }] : [],
    };
    const { data } = await serviceWorkersApi.create(payload);
    const created = data?.data || data;
    const picked = {
      source: 'worker',
      is_login: false,
      worker_id: created.id,
      user_id: created.user_id || null,
      name: created.name || name,
      phone: created.phone || null,
      job_title: created.job_title || payload.job_title,
      profile_photo_url: created.profile_photo_url || null,
      branch_id: created.branch_id || payload.branch_id,
      branch: created.branch || null,
    };
    workers.value = [picked, ...workers.value];
    if (mode.value === 'split') {
      toggleSplitWorker(picked);
    } else {
      setWorkerQty(picked, 1);
    }
    quickAdd.value = { name: '', job_title: '', phone: '' };
    showQuickAdd.value = false;
  } catch (err) {
    quickAddError.value =
      err?.response?.data?.message ||
      Object.values(err?.response?.data?.errors || {})?.[0]?.[0] ||
      'Could not add service provider.';
  } finally {
    addingProvider.value = false;
  }
}

async function ensureWorkerId(worker) {
  if (worker.worker_id) {
    return {
      worker_id: String(worker.worker_id),
      name: worker.name,
      job_title: worker.job_title || worker.role || null,
      profile_photo_url: worker.profile_photo_url || null,
    };
  }
  if (!canManageProviders.value || !worker.user_id) {
    throw new Error(`${worker.name} needs to be enabled as a service provider by a manager first.`);
  }
  const { data } = await serviceWorkersApi.create({
    user_id: worker.user_id,
    name: worker.name,
    phone: worker.phone || null,
    job_title: worker.job_title || worker.role || null,
    branch_id: props.branchId ? Number(props.branchId) : worker.branch_id || null,
  });
  const created = data?.data || data;
  worker.worker_id = created.id;
  worker.source = 'staff_worker';
  return {
    worker_id: String(created.id),
    name: worker.name,
    job_title: worker.job_title || worker.role || null,
    profile_photo_url: worker.profile_photo_url || created?.profile_photo_url || null,
  };
}

async function confirmSelection() {
  if (!canConfirm.value || submitting.value) return;
  submitting.value = true;
  submitError.value = '';
  try {
    if (mode.value === 'split') {
      const resolvedProviders = [];
      for (const entry of splitSelected.value) {
        const resolved = await ensureWorkerId(entry.worker);
        resolvedProviders.push({
          ...resolved,
          share: splitEqually.value
            ? null
            : Math.round((Number(entry.percent) / 100) * 10000) / 10000,
        });
      }
      if (!splitEqually.value && resolvedProviders.length > 0) {
        const sumOthers = resolvedProviders.slice(0, -1).reduce((s, p) => s + (p.share || 0), 0);
        resolvedProviders[resolvedProviders.length - 1].share = Math.round((1 - sumOthers) * 10000) / 10000;
      }
      emit('confirm', {
        mode: 'split',
        providers: resolvedProviders,
      });
    } else {
      const entries = [];
      for (const entry of allocatedEntries.value) {
        const resolved = await ensureWorkerId(entry.worker);
        entries.push({
          provider: { ...resolved, share: null },
          quantity: entry.quantity,
        });
      }
      emit('confirm', {
        mode: 'allocate',
        entries,
      });
    }
  } catch (err) {
    submitError.value =
      err?.response?.data?.message ||
      err?.message ||
      'Could not assign selected service provider.';
  } finally {
    submitting.value = false;
  }
}

function handleClose() {
  if (submitting.value || addingProvider.value) return;
  emit('close');
}

watch(
  () => props.visible,
  async (isOpen) => {
    if (isOpen) {
      searchQuery.value = '';
      submitError.value = '';
      showQuickAdd.value = false;
      quickAddError.value = '';
      await fetchProviders();
      nextTick(() => searchInputRef.value?.focus());
    }
  }
);
</script>

<style scoped>
.service-details-box {
  background-color: #f8fafc;
  border: 1px solid #cbd5e1;
}

.service-detail-row {
  border-bottom: 1px solid #dbe2ea;
}

.provider-list {
  flex: 1 1 auto;
  min-height: 150px;
  max-height: 250px;
  overflow-y: auto;
}

.hover-row:hover {
  border-color: var(--bs-primary) !important;
  background-color: #f8fafc !important;
}
</style>
