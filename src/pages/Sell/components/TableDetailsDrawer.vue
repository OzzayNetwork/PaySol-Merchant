<template>
  <Teleport to="body">
    <div
      id="tableDetailsDrawer"
      ref="drawerEl"
      class="offcanvas offcanvas-end ps-table-drawer border-0 shadow"
      tabindex="-1"
      aria-labelledby="tableDetailsDrawerLabel"
    >
      <!-- Header -->
      <div class="offcanvas-header bg-white border-bottom py-3 px-4 align-items-start gap-2">
        <div class="d-flex align-items-center gap-3 min-w-0">
          <div class="avatar-sm flex-shrink-0">
            <span
              class="avatar-title rounded-circle fw-semibold font-size-18"
              :style="{ backgroundColor: statusMeta.fill, color: statusMeta.color, border: `1.5px solid ${statusMeta.border}` }"
            >
              <Icon :icon="shapeMeta.cardIcon || shapeMeta.icon" />
            </span>
          </div>
          <div class="min-w-0">
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <h5
                id="tableDetailsDrawerLabel"
                class="offcanvas-title font-size-16 fw-bold mb-0 text-dark text-truncate"
              >
                Table {{ activeTable?.table_number || '' }}
              </h5>
              <span
                class="badge font-size-11 fw-semibold px-2 py-1 rounded-1"
                :class="statusMeta.badgeClass"
              >
                {{ statusMeta.label }}
              </span>
              <span
                v-if="activeTable?.is_active === false"
                class="badge bg-danger-subtle text-danger font-size-11 fw-semibold px-2 py-1 rounded-1"
              >
                Disabled
              </span>
            </div>
            <p class="text-muted font-size-12 mb-0 mt-1 text-truncate">
              <template v-if="activeTable?.label">{{ activeTable.label }} · </template>
              {{ activeTable?.section?.name || 'General Floor' }} · {{ activeTable?.capacity || 4 }} seats
            </p>
          </div>
        </div>
        <button
          type="button"
          class="btn-close shadow-none mt-1"
          data-bs-dismiss="offcanvas"
          aria-label="Close"
        ></button>
      </div>

      <!-- Body -->
      <div v-if="activeTable" class="offcanvas-body ps-drawer-body p-4 d-flex flex-column gap-3 bg-light bg-opacity-50">
        <!-- Quick Operational Status Switcher -->
        <div class="card flat-card mb-0">
          <div class="card-body p-3">
            <div class="mb-3">
              <div class="fw-semibold font-size-13 text-dark">Floor Status</div>
              <div class="text-muted font-size-12 mt-1">{{ statusMeta.description }}</div>
            </div>
            <div class="ps-status-pills">
              <button
                v-for="st in quickStatuses"
                :key="st.key"
                type="button"
                class="btn btn-sm font-size-12 fw-semibold d-inline-flex align-items-center gap-2 ps-status-pill-btn"
                :class="activeTable.status === st.key ? 'btn-soft-primary border border-primary-subtle text-primary' : 'btn-white text-dark'"
                :disabled="statusBusy"
                @click="emit('change-status', { table: activeTable, status: st.key })"
              >
                <span class="rounded-circle flex-shrink-0" style="width: 8px; height: 8px;" :style="{ backgroundColor: st.dotColor }"></span>
                <span>{{ st.label }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Running Bills / Active Tabs -->
        <div class="card flat-card mb-0">
          <div class="card-body p-3">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="fw-semibold font-size-13 text-dark">Active Bills &amp; Guests</span>
              <span v-if="runningTotal > 0" class="fw-bold font-size-14 text-dark">
                {{ formatKES(runningTotal) }}
              </span>
            </div>

            <div v-if="activeTabs.length > 0" class="d-flex flex-column gap-2">
              <div
                v-for="tab in activeTabs"
                :key="tab.id"
                class="p-3 rounded-2 border bg-light bg-opacity-50 d-flex align-items-center justify-content-between gap-2 cursor-pointer"
                @click="emit('open-tab', { table: activeTable, tab })"
              >
                <div class="min-w-0">
                  <div class="fw-semibold text-dark font-size-13 text-truncate">
                    {{ tab.customer?.name || tab.name || tab.tab_number }}
                  </div>
                  <div class="text-muted font-size-11 text-truncate">
                    <span class="font-monospace">{{ tab.tab_number }}</span>
                    <template v-if="tab.items_count != null"> · {{ tab.items_count }} items</template>
                    <template v-if="tab.opened_at"> · {{ formatElapsedSince(tab.opened_at) }}</template>
                  </div>
                </div>
                <div class="text-end flex-shrink-0">
                  <div class="fw-bold text-dark font-size-13">
                    {{ formatKES(Number(tab.balance_due) > 0 ? tab.balance_due : tab.total_amount) }}
                  </div>
                  <span class="text-primary font-size-11 fw-semibold">Open tab →</span>
                </div>
              </div>
            </div>

            <div v-else-if="activeOrder" class="p-3 rounded-2 border bg-light bg-opacity-50 d-flex align-items-center justify-content-between">
              <div>
                <div class="fw-semibold text-dark font-size-13">{{ activeOrder.order_number }}</div>
                <div class="text-muted font-size-11 text-capitalize">{{ activeOrder.order_status }}</div>
              </div>
              <div class="fw-bold text-dark font-size-13">
                {{ formatKES(activeOrder.outstanding_balance || activeOrder.total_amount) }}
              </div>
            </div>

            <div v-else class="text-muted font-size-12 py-1">
              No active bill on this table right now. Tap <strong>Start Order</strong> below when guests arrive.
            </div>
          </div>
        </div>

        <!-- Seating, Waiter Assignment & Notes -->
        <div class="card flat-card mb-0">
          <div class="card-body p-3 d-flex flex-column gap-3 font-size-13">
            <div class="d-flex align-items-center justify-content-between gap-2">
              <span class="text-muted fw-medium">Seating &amp; Shape</span>
              <span class="fw-semibold text-dark d-inline-flex align-items-center gap-2">
                <Icon :icon="shapeMeta.icon" class="text-muted" />
                <span>{{ shapeMeta.label }} · {{ activeTable.min_capacity || 1 }}–{{ activeTable.capacity || 4 }} guests</span>
              </span>
            </div>

            <!-- Prominent Full-Width Waiter Assignment -->
            <div class="pt-3 border-top">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                <label for="psDrawerWaiterSelect" class="fw-semibold text-dark font-size-13 mb-0 d-inline-flex align-items-center gap-2">
                  <Icon icon="ri:user-follow-line" class="text-primary fs-5" />
                  <span>Assigned Waiter</span>
                </label>
                <span
                  class="badge font-size-11 fw-semibold px-2 py-1 rounded-1"
                  :class="waiterName ? 'bg-soft-primary text-primary border border-primary-subtle' : 'bg-light text-muted border'"
                >
                  {{ waiterName ? waiterName : 'Not assigned' }}
                </span>
              </div>

              <select
                v-if="canManage && staffList.length > 0"
                id="psDrawerWaiterSelect"
                :value="activeTable.assigned_waiter_id ? String(activeTable.assigned_waiter_id) : ''"
                class="form-select ps-waiter-select"
                :disabled="waiterBusy"
                @change="emit('assign-waiter', { table: activeTable, waiterId: $event.target.value ? Number($event.target.value) : null })"
              >
                <option value="">Any server / Unassigned</option>
                <option v-for="person in staffList" :key="person.user_id" :value="String(person.user_id)">
                  {{ person.name }} ({{ person.role_label || person.role }})
                </option>
              </select>
              <div v-else-if="canManage" class="text-muted font-size-12 border rounded-2 p-2 bg-light">
                No active staff members found in this branch yet. Add staff under People &rsaquo; Staff to assign waiters.
              </div>
              <div v-else class="text-dark fw-semibold font-size-13">
                {{ waiterName || 'Any server' }}
              </div>
            </div>

            <div v-if="activeTable.notes" class="pt-3 border-top">
              <div class="text-muted font-size-11 fw-semibold text-uppercase mb-1">Table Notes</div>
              <div class="text-dark font-size-12">{{ activeTable.notes }}</div>
            </div>
          </div>
        </div>

        <!-- Delete warning confirm (inline, zero accidental clicks) -->
        <div v-if="canManage && confirmDelete" class="alert alert-danger border border-danger-subtle p-3 mb-0 rounded-2">
          <div class="fw-semibold font-size-13 mb-1">Remove Table {{ activeTable.table_number }}?</div>
          <p class="font-size-12 text-muted mb-2">
            Only idle tables with no active guest tabs can be removed. Historical receipts remain safe.
          </p>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-sm btn-white" :disabled="deleteBusy" @click="confirmDelete = false">
              Cancel
            </button>
            <button type="button" class="btn btn-sm btn-danger" :disabled="deleteBusy" @click="emit('delete-table', activeTable)">
              {{ deleteBusy ? 'Removing...' : 'Confirm remove' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Sticky Footer -->
      <div v-if="activeTable" class="offcanvas-footer bg-white border-top p-3 d-flex flex-column gap-2">
        <div class="d-flex align-items-center gap-2">
          <button
            type="button"
            class="btn btn-primary flex-grow-1 fw-semibold d-inline-flex align-items-center justify-content-center gap-2"
            @click="emit('start-order', activeTable)"
          >
            <Icon icon="ri:restaurant-line" class="fs-5" />
            <span>{{ activeTabs.length || activeTable.status === 'occupied' ? 'Add Items / POS' : 'Start Order at POS' }}</span>
          </button>

          <button
            v-if="activeTabs.length || runningTotal > 0"
            type="button"
            class="btn btn-white d-inline-flex align-items-center gap-1"
            @click="emit('view-bills', activeTable)"
          >
            <Icon icon="ri:bill-line" />
            <span>View Bills</span>
          </button>
        </div>

        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-1">
          <div class="d-flex align-items-center gap-2">
            <button
              type="button"
              class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
              @click="emit('open-transfer', activeTable)"
            >
              <Icon icon="ri:arrow-left-right-line" />
              <span>Transfer</span>
            </button>
            <button
              v-if="canManage"
              type="button"
              class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
              @click="emit('edit-table', activeTable)"
            >
              <Icon icon="ri:edit-line" />
              <span>Edit</span>
            </button>
          </div>

          <button
            v-if="canManage"
            type="button"
            class="btn btn-sm btn-soft-danger border border-danger-subtle d-inline-flex align-items-center gap-1"
            :disabled="isBusyForDelete"
            :title="isBusyForDelete ? 'Settle or transfer active bills before removing this table' : 'Remove table'"
            @click="confirmDelete = true"
          >
            <Icon icon="ri:delete-bin-line" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import { Icon } from '@iconify/vue';
import { formatKES } from '@/utils/currency';
import {
  TABLE_STATUSES,
  TABLE_SHAPE_MAP,
  getStatusMeta,
  getTableRunningTotal,
  formatElapsedSince,
} from '@/pages/Sell/helpers/tableMeta';

const props = defineProps({
  visible: { type: Boolean, default: false },
  table: { type: Object, default: null },
  staffList: { type: Array, default: () => [] },
  canManage: { type: Boolean, default: false },
  statusBusy: { type: Boolean, default: false },
  waiterBusy: { type: Boolean, default: false },
  deleteBusy: { type: Boolean, default: false },
});

const emit = defineEmits([
  'close',
  'change-status',
  'assign-waiter',
  'start-order',
  'view-bills',
  'open-tab',
  'open-transfer',
  'edit-table',
  'delete-table',
]);

const drawerEl = ref(null);
const confirmDelete = ref(false);
let bsOffcanvas = null;

const activeTable = computed(() => props.table);
const statusMeta = computed(() => getStatusMeta(activeTable.value?.status));
const shapeMeta = computed(() => TABLE_SHAPE_MAP[activeTable.value?.shape] || TABLE_SHAPE_MAP.square);
const quickStatuses = computed(() => TABLE_STATUSES.filter((s) => s.key !== 'inactive'));
const activeTabs = computed(() => (Array.isArray(activeTable.value?.tabs) ? activeTable.value.tabs : []));
const activeOrder = computed(() => activeTable.value?.active_order || activeTable.value?.activeOrder || null);
const runningTotal = computed(() => getTableRunningTotal(activeTable.value));
const waiterName = computed(() => (activeTable.value?.assigned_waiter || activeTable.value?.assignedWaiter)?.name || '');
const isBusyForDelete = computed(
  () =>
    activeTabs.value.length > 0 ||
    ['occupied', 'awaiting_payment'].includes(activeTable.value?.status)
);

function onHidden() {
  confirmDelete.value = false;
  emit('close');
}

watch(
  () => props.visible,
  (show) => {
    const el = drawerEl.value;
    if (!el || !window.bootstrap?.Offcanvas) return;
    bsOffcanvas = window.bootstrap.Offcanvas.getOrCreateInstance(el);
    if (show) {
      confirmDelete.value = false;
      bsOffcanvas.show();
    } else {
      bsOffcanvas.hide();
    }
  }
);

watch(
  () => props.table?.id,
  () => {
    confirmDelete.value = false;
  }
);

watch(drawerEl, (el, prev) => {
  if (prev) prev.removeEventListener('hidden.bs.offcanvas', onHidden);
  if (el) el.addEventListener('hidden.bs.offcanvas', onHidden);
});

onBeforeUnmount(() => {
  if (drawerEl.value) {
    drawerEl.value.removeEventListener('hidden.bs.offcanvas', onHidden);
  }
  bsOffcanvas?.dispose?.();
});
</script>

<style scoped>
.ps-table-drawer {
  width: min(440px, 100vw) !important;
  height: 100dvh;
  max-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.ps-drawer-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}

.offcanvas-footer {
  flex-shrink: 0;
  z-index: 2;
}

.ps-status-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ps-status-pill-btn {
  padding: 7px 12px;
  border-radius: 7px;
}

.ps-waiter-select {
  width: 100%;
  min-height: 40px;
  padding: 8px 38px 8px 12px;
  font-size: 13px;
  font-weight: 500;
  color: #0f172a;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
}
</style>
