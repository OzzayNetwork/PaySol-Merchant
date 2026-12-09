<template>
  <div class="ps-floor-shell" :class="{ 'is-edit-mode': editMode }">
    <!-- Edit Layout Floating Inspector Bar (Owners / Managers) -->
    <Transition name="ps-toolbar-slide">
      <div v-if="editMode && editable" class="ps-floor-editor-bar">
        <div class="d-flex flex-wrap align-items-center gap-2 min-w-0 flex-grow-1">
          <span class="badge bg-primary text-white d-inline-flex align-items-center gap-1 px-2 py-1 font-size-11">
            <Icon icon="ri:drag-move-2-line" />
            <span>Layout editor</span>
          </span>
          <span class="text-muted font-size-12 d-none d-xl-inline">
            Drag tables into place or click one to change its shape &amp; rotation.
          </span>

          <!-- Selected table inline properties -->
          <div
            v-if="selectedDraftTable"
            class="d-flex flex-wrap align-items-center gap-1 ps-2 ms-1 border-start"
          >
            <span class="fw-bold text-dark font-size-12 me-1">
              {{ selectedDraftTable.table_number }}:
            </span>
            <div class="btn-group btn-group-sm" role="group" aria-label="Table shape">
              <button
                v-for="sh in TABLE_SHAPES"
                :key="sh.key"
                type="button"
                class="btn btn-white px-2 py-1"
                :class="{ 'is-selected-tool': (selectedDraftTable.shape || 'square') === sh.key }"
                :title="`Shape: ${sh.label}`"
                @click="setSelectedShape(sh.key)"
              >
                <Icon :icon="sh.icon" class="font-size-14" />
              </button>
            </div>
            <button
              type="button"
              class="btn btn-sm btn-white d-inline-flex align-items-center gap-1 px-2"
              title="Rotate table 45 degrees"
              @click="rotateSelected(45)"
            >
              <Icon icon="ri:clockwise-line" class="font-size-14" />
              <span class="d-none d-md-inline font-size-11">{{ selectedDraftTable.rotation || 0 }}°</span>
            </button>
            <button
              type="button"
              class="btn btn-sm btn-white d-inline-flex align-items-center gap-1 px-2"
              title="Edit table details"
              @click="emit('quick-action', { action: 'edit', table: selectedDraftTable })"
            >
              <Icon icon="ri:edit-line" class="font-size-14" />
              <span class="d-none d-md-inline font-size-11">Details</span>
            </button>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2 flex-shrink-0 flex-wrap">
          <button
            type="button"
            class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
            :class="{ 'border-primary text-primary': snapToGrid }"
            title="Snap dragged tables to 20px architectural grid"
            @click="snapToGrid = !snapToGrid"
          >
            <Icon icon="ri:grid-line" class="font-size-14" />
            <span>Snap</span>
          </button>

          <button
            type="button"
            class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
            title="Arrange all visible tables neatly without overlap"
            @click="autoArrangeAll"
          >
            <Icon icon="ri:layout-grid-line" class="font-size-14" />
            <span>Auto-arrange</span>
          </button>

          <button
            type="button"
            class="btn btn-sm btn-white"
            :disabled="savingLayout"
            @click="discardAndExit"
          >
            Discard
          </button>

          <button
            type="button"
            class="btn btn-sm btn-primary d-inline-flex align-items-center gap-1 fw-semibold"
            :disabled="savingLayout || (!isDirty && draftTables.length > 0)"
            @click="commitSaveLayout"
          >
            <span
              v-if="savingLayout"
              class="spinner-border spinner-border-sm"
              role="status"
              aria-hidden="true"
            ></span>
            <Icon v-else icon="ri:check-line" class="font-size-15" />
            <span>{{ savingLayout ? 'Saving...' : isDirty ? `Save layout (${dirtyCount})` : 'Saved' }}</span>
          </button>
        </div>
      </div>
    </Transition>

    <!-- Scrollable & Zoomable Blueprint Canvas Viewport -->
    <div ref="viewportRef" class="ps-floor-viewport">
      <div
        class="ps-floor-stage"
        :style="{
          width: `${Math.round(canvasWidth * zoom)}px`,
          height: `${Math.round(canvasHeight * zoom)}px`,
        }"
      >
        <div
          class="ps-floor-board"
          :class="{ 'show-strong-grid': editMode }"
          :style="{
            width: `${canvasWidth}px`,
            height: `${canvasHeight}px`,
            transform: `scale(${zoom})`,
          }"
          @click.self="onCanvasBackgroundClick"
        >
          <!-- Architectural Room Zones (grouped by section when viewing All sections) -->
          <div
            v-for="zone in computedZones"
            :key="zone.key"
            class="ps-floor-zone"
            :style="{
              left: `${zone.x}px`,
              top: `${zone.y}px`,
              width: `${zone.width}px`,
              height: `${zone.height}px`,
              borderColor: `${zone.color}38`,
              backgroundColor: `${zone.color}08`,
            }"
          >
            <div class="ps-floor-zone-head">
              <div class="d-flex align-items-center gap-2 min-w-0">
                <span class="ps-zone-dot" :style="{ backgroundColor: zone.color }"></span>
                <span class="fw-bold text-dark font-size-12 text-truncate">{{ zone.name }}</span>
                <span class="badge bg-white border text-muted font-size-11 px-2 py-1 fw-semibold">
                  {{ zone.available }}/{{ zone.total }} free
                </span>
              </div>
              <button
                v-if="editable && editMode"
                type="button"
                class="btn btn-xs btn-white px-2 py-0 font-size-11 d-inline-flex align-items-center gap-1"
                @click.stop="emit('add-table-at', { sectionId: zone.sectionId, posX: zone.x + 28, posY: zone.y + 44 })"
              >
                <Icon icon="ri:add-line" />
                <span>Add table here</span>
              </button>
            </div>
          </div>

          <!-- Render Each Table Node on the 2D Floor Map -->
          <div
            v-for="node in renderedNodes"
            :key="node.table.id"
            role="button"
            tabindex="0"
            class="ps-table-node"
            :class="[
              `is-${node.table.status || 'available'}`,
              `shape-${node.table.shape || 'square'}`,
              {
                'is-selected': selectedTableId === node.table.id,
                'is-dragging': draggingId === node.table.id,
                'is-dimmed': node.dimmed,
                'is-editable': editMode && editable,
                'is-inactive-table': node.table.is_active === false,
              },
            ]"
            :style="{
              transform: `translate3d(${node.x}px, ${node.y}px, 0) rotate(${node.rotation}deg)`,
              width: `${node.width}px`,
              height: `${node.height}px`,
            }"
            :aria-label="`Table ${node.table.table_number}, ${node.table.capacity} seats, ${node.statusMeta.label}`"
            @pointerdown="onTablePointerDown($event, node)"
            @click.stop="onTableClick(node.table)"
            @keydown="onTableKeydown($event, node)"
          >
            <!-- Rendered Chairs / Banquettes / Bar Stools around perimeter -->
            <div
              v-for="(chair, cIdx) in node.chairs"
              :key="`ch-${node.table.id}-${cIdx}`"
              class="ps-chair"
              :class="`kind-${chair.kind}`"
              :style="{
                left: `${chair.x}px`,
                top: `${chair.y}px`,
                width: chair.kind === 'bench' ? `${chair.length}px` : undefined,
                transform: `translate(-50%, -50%) rotate(${chair.angle}deg)`,
              }"
            ></div>

            <!-- Tabletop Surface (counter-rotated text stays upright if desired, or subtly tilted with subtle readability) -->
            <div
              class="ps-table-surface"
              :style="{
                backgroundColor: node.statusMeta.fill,
                borderColor: selectedTableId === node.table.id ? '#2164F3' : node.statusMeta.border,
              }"
            >
              <!-- Counter-rotate inner content so labels always read upright even for 45/90 deg rotated tables -->
              <div
                class="ps-table-content"
                :style="{ transform: node.rotation ? `rotate(${-node.rotation}deg)` : undefined }"
              >
                <div class="d-flex align-items-center justify-content-center gap-1">
                  <span
                    v-if="node.isBusy"
                    class="ps-live-dot"
                    :style="{ backgroundColor: node.statusMeta.dotColor }"
                  ></span>
                  <span class="ps-table-num text-truncate">{{ node.table.table_number }}</span>
                </div>

                <div
                  v-if="node.table.label && node.height >= 76"
                  class="ps-table-label text-truncate"
                  :title="node.table.label"
                >
                  {{ node.table.label }}
                </div>

                <!-- Live bill total or guest when occupied / awaiting payment -->
                <div
                  v-if="node.runningTotal > 0"
                  class="ps-table-bill text-truncate"
                  :style="{ color: node.statusMeta.color }"
                >
                  {{ formatKES(node.runningTotal, { showDecimals: false }) }}
                </div>
                <div
                  v-else-if="node.guestName"
                  class="ps-table-guest text-truncate"
                >
                  {{ node.guestName }}
                </div>
                <div v-else class="ps-table-meta">
                  <span>{{ node.table.capacity || 4 }}p</span>
                  <span v-if="node.table.status !== 'available'" class="ms-1">· {{ node.statusMeta.shortLabel }}</span>
                </div>
              </div>

              <!-- Assigned waiter initials corner badge -->
              <span
                v-if="node.waiterInitials"
                class="ps-waiter-chip"
                :title="`Waiter: ${node.table.assigned_waiter?.name || node.table.assignedWaiter?.name}`"
                :style="{ transform: node.rotation ? `rotate(${-node.rotation}deg)` : undefined }"
              >
                {{ node.waiterInitials }}
              </span>

              <!-- Open tabs count pill -->
              <span
                v-if="node.openTabsCount > 1"
                class="ps-tabs-count-chip"
                :title="`${node.openTabsCount} active tabs on this table`"
                :style="{ transform: node.rotation ? `rotate(${-node.rotation}deg)` : undefined }"
              >
                {{ node.openTabsCount }} bills
              </span>

              <!-- Drag handle badge when editing -->
              <span
                v-if="editMode && editable"
                class="ps-drag-grip"
                aria-hidden="true"
                :style="{ transform: node.rotation ? `rotate(${-node.rotation}deg)` : undefined }"
              >
                <Icon icon="ri:drag-move-fill" />
              </span>
            </div>
          </div>

          <!-- Canvas Empty Hint when branch has no tables -->
          <div v-if="visibleTables.length === 0" class="ps-floor-empty">
            <Icon icon="ri:layout-4-line" class="text-muted opacity-50 mb-2" style="font-size: 48px;" />
            <h6 class="fw-bold text-dark mb-1">No tables placed in this section yet</h6>
            <p class="text-muted font-size-13 mb-3">
              Add a table to start arranging your dining floor and taking orders.
            </p>
            <button
              v-if="editable"
              type="button"
              class="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
              @click="emit('add-table-at', { sectionId: selectedSectionId || null, posX: 120, posY: 120 })"
            >
              <Icon icon="ri:add-line" />
              <span>Add first table</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Legend + Zoom Controls Bar -->
    <div class="ps-floor-footer">
      <div class="d-flex flex-wrap align-items-center gap-2">
        <button
          v-for="st in legendStatuses"
          :key="st.key"
          type="button"
          class="ps-legend-chip"
          :class="{ 'is-active': statusFilter === st.key }"
          @click="emit('toggle-status-filter', statusFilter === st.key ? '' : st.key)"
        >
          <span class="ps-legend-dot" :style="{ backgroundColor: st.dotColor }"></span>
          <span>{{ st.label }}</span>
          <span class="text-muted ms-1">({{ statusCounts[st.key] || 0 }})</span>
        </button>
      </div>

      <div class="d-flex align-items-center gap-1 ps-zoom-pill">
        <button
          type="button"
          class="btn btn-xs btn-white border-0 px-2 py-1"
          title="Zoom out"
          :disabled="zoom <= 0.6"
          @click="setZoom(zoom - 0.1)"
        >
          <Icon icon="ri:subtract-line" />
        </button>
        <button
          type="button"
          class="btn btn-xs btn-white border-0 px-2 py-1 font-size-11 fw-semibold"
          title="Reset to 100% zoom"
          @click="setZoom(1)"
        >
          {{ Math.round(zoom * 100) }}%
        </button>
        <button
          type="button"
          class="btn btn-xs btn-white border-0 px-2 py-1"
          title="Zoom in"
          :disabled="zoom >= 1.35"
          @click="setZoom(zoom + 0.1)"
        >
          <Icon icon="ri:add-line" />
        </button>
        <button
          type="button"
          class="btn btn-xs btn-white border-0 px-2 py-1 font-size-11"
          title="Fit floor plan inside screen width"
          @click="fitToViewport"
        >
          Fit
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { Icon } from '@iconify/vue';
import { formatKES } from '@/utils/currency';
import { initialsOf } from '@/pages/Staff/helpers/staffMeta';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  TABLE_STATUSES,
  TABLE_SHAPES,
  TABLE_SHAPE_MAP,
  getStatusMeta,
  getSectionColor,
  getTableRunningTotal,
  getTablePrimaryGuest,
  getTableFootprint,
  buildChairOffsets,
  computeAutoFloorLayout,
  snapCoord,
} from '@/pages/Sell/helpers/tableMeta';

const props = defineProps({
  tables: { type: Array, default: () => [] },
  sections: { type: Array, default: () => [] },
  selectedSectionId: { type: String, default: '' },
  selectedTableId: { type: [String, Number], default: null },
  statusFilter: { type: String, default: '' },
  highlightIds: { type: Array, default: null },
  editable: { type: Boolean, default: false },
  editMode: { type: Boolean, default: false },
  savingLayout: { type: Boolean, default: false },
});

const emit = defineEmits([
  'select-table',
  'quick-action',
  'add-table-at',
  'save-layout',
  'cancel-edit',
  'update:editMode',
  'toggle-status-filter',
]);

const viewportRef = ref(null);
const zoom = ref(1);
const snapToGrid = ref(true);

// Draft state when editMode is active so dragging does not mutate prop arrays directly
const draftMap = ref({});
const dirtyIds = ref(new Set());
const draggingId = ref(null);
const didDragMove = ref(false);
let dragState = null;

function cloneDraftsFromProps() {
  const auto = computeAutoFloorLayout(props.tables, props.sections, CANVAS_WIDTH);
  const next = {};
  for (const t of props.tables) {
    const fallback = auto.positions.get(t.id) || { pos_x: 80, pos_y: 80, rotation: 0 };
    const fp = getTableFootprint(t);
    next[t.id] = {
      id: t.id,
      pos_x: t.pos_x != null ? Number(t.pos_x) : fallback.pos_x,
      pos_y: t.pos_y != null ? Number(t.pos_y) : fallback.pos_y,
      width: t.width != null ? Number(t.width) : fp.width,
      height: t.height != null ? Number(t.height) : fp.height,
      rotation: Number(t.rotation) || 0,
      shape: t.shape || 'square',
      section_id: t.section_id || null,
    };
  }
  draftMap.value = next;
  dirtyIds.value = new Set();
}

watch(
  () => [props.tables, props.sections],
  () => {
    if (!props.editMode || dirtyIds.value.size === 0) {
      cloneDraftsFromProps();
    }
  },
  { immediate: true, deep: true }
);

watch(
  () => props.editMode,
  (active) => {
    if (active) {
      cloneDraftsFromProps();
    } else {
      draggingId.value = null;
      dragState = null;
    }
  }
);

const draftTables = computed(() =>
  props.tables.map((t) => ({
    ...t,
    ...(draftMap.value[t.id] || {}),
  }))
);

const visibleTables = computed(() => {
  const src = props.editMode ? draftTables.value : props.tables;
  if (!props.selectedSectionId) return src;
  if (props.selectedSectionId === '__unassigned__') {
    return src.filter((t) => !t.section_id);
  }
  return src.filter((t) => String(t.section_id) === String(props.selectedSectionId));
});

const autoLayoutData = computed(() =>
  computeAutoFloorLayout(visibleTables.value, props.sections, CANVAS_WIDTH)
);

const highlightSet = computed(() => {
  if (!Array.isArray(props.highlightIds)) return null;
  return new Set(props.highlightIds.map((id) => String(id)));
});

const renderedNodes = computed(() => {
  return visibleTables.value.map((table) => {
    const draft = props.editMode ? draftMap.value[table.id] : null;
    const autoPos = autoLayoutData.value.positions.get(table.id) || { pos_x: 80, pos_y: 80 };
    const x = draft?.pos_x ?? (table.pos_x != null ? Number(table.pos_x) : autoPos.pos_x);
    const y = draft?.pos_y ?? (table.pos_y != null ? Number(table.pos_y) : autoPos.pos_y);
    const shape = draft?.shape || table.shape || 'square';
    const fp = getTableFootprint({ ...table, shape, width: draft?.width ?? table.width, height: draft?.height ?? table.height });
    const rotation = draft?.rotation ?? (Number(table.rotation) || 0);

    const statusMeta = getStatusMeta(table.status);
    const runningTotal = getTableRunningTotal(table);
    const guestName = getTablePrimaryGuest(table);
    const waiterObj = table.assigned_waiter || table.assignedWaiter;
    const waiterInitials = waiterObj?.name ? initialsOf(waiterObj.name) : '';
    const openTabsCount = Array.isArray(table.tabs) ? table.tabs.length : 0;
    const dimmed = highlightSet.value ? !highlightSet.value.has(String(table.id)) : false;

    return {
      table,
      x,
      y,
      width: fp.width,
      height: fp.height,
      shape,
      rotation,
      chairs: buildChairOffsets(shape, fp.width, fp.height, table.capacity),
      statusMeta,
      runningTotal,
      guestName,
      waiterInitials,
      openTabsCount,
      isBusy: ['occupied', 'awaiting_payment'].includes(table.status),
      dimmed,
    };
  });
});

const canvasWidth = computed(() => {
  let maxX = CANVAS_WIDTH;
  for (const n of renderedNodes.value) {
    maxX = Math.max(maxX, n.x + n.width + 80);
  }
  return maxX;
});

const canvasHeight = computed(() => {
  let maxY = Math.max(CANVAS_HEIGHT, autoLayoutData.value.recommendedHeight);
  for (const n of renderedNodes.value) {
    maxY = Math.max(maxY, n.y + n.height + 80);
  }
  return maxY;
});

const computedZones = computed(() => {
  const bySec = new Map();

  for (let i = 0; i < props.sections.length; i++) {
    const s = props.sections[i];
    if (props.selectedSectionId && String(props.selectedSectionId) !== String(s.id)) {
      continue;
    }
    bySec.set(String(s.id), {
      key: String(s.id),
      sectionId: s.id,
      name: s.name,
      color: getSectionColor(s, i),
      nodes: [],
    });
  }

  const unassignedNodes = renderedNodes.value.filter((n) => !n.table.section_id);
  for (const n of renderedNodes.value) {
    if (n.table.section_id && bySec.has(String(n.table.section_id))) {
      bySec.get(String(n.table.section_id)).nodes.push(n);
    }
  }

  if (unassignedNodes.length && (!props.selectedSectionId || props.selectedSectionId === '__unassigned__')) {
    bySec.set('__unassigned__', {
      key: '__unassigned__',
      sectionId: null,
      name: 'General Floor',
      color: '#64748b',
      nodes: unassignedNodes,
    });
  }

  const zones = [];
  for (const z of bySec.values()) {
    if (!z.nodes.length) continue;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let available = 0;

    for (const n of z.nodes) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + n.width);
      maxY = Math.max(maxY, n.y + n.height);
      if (n.table.status === 'available' && n.table.is_active !== false) {
        available++;
      }
    }

    zones.push({
      key: z.key,
      sectionId: z.sectionId,
      name: z.name,
      color: z.color,
      total: z.nodes.length,
      available,
      x: Math.max(16, minX - 36),
      y: Math.max(16, minY - 50),
      width: Math.max(240, maxX - minX + 72),
      height: Math.max(150, maxY - minY + 78),
    });
  }

  return zones;
});

const selectedDraftTable = computed(() => {
  if (!props.selectedTableId) return null;
  return draftTables.value.find((t) => String(t.id) === String(props.selectedTableId)) || null;
});

const isDirty = computed(() => dirtyIds.value.size > 0);
const dirtyCount = computed(() => dirtyIds.value.size);

const legendStatuses = computed(() =>
  TABLE_STATUSES.filter((s) => s.key !== 'inactive')
);

const statusCounts = computed(() => {
  const counts = {};
  for (const t of visibleTables.value) {
    counts[t.status] = (counts[t.status] || 0) + 1;
  }
  return counts;
});

function setZoom(next) {
  zoom.value = Math.max(0.55, Math.min(1.35, Number(next.toFixed(2))));
}

function fitToViewport() {
  const vp = viewportRef.value;
  if (!vp) return;
  const availableW = Math.max(320, vp.clientWidth - 24);
  const ratio = availableW / canvasWidth.value;
  setZoom(Math.min(1, ratio));
}

function markDirty(id) {
  const copy = new Set(dirtyIds.value);
  copy.add(id);
  dirtyIds.value = copy;
}

function onTablePointerDown(ev, node) {
  if (!props.editMode || !props.editable) return;
  if (ev.button !== 0 && ev.pointerType === 'mouse') return;

  ev.stopPropagation();
  emit('select-table', node.table, { silentDrawer: true });

  draggingId.value = node.table.id;
  didDragMove.value = false;
  dragState = {
    id: node.table.id,
    startX: ev.clientX,
    startY: ev.clientY,
    originX: node.x,
    originY: node.y,
    width: node.width,
    height: node.height,
  };

  if (ev.currentTarget?.setPointerCapture) {
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      // Ignore capture failure
    }
  }

  window.addEventListener('pointermove', onWindowPointerMove);
  window.addEventListener('pointerup', onWindowPointerUp);
  window.addEventListener('pointercancel', onWindowPointerUp);
}

function onWindowPointerMove(ev) {
  if (!dragState) return;
  const dx = (ev.clientX - dragState.startX) / zoom.value;
  const dy = (ev.clientY - dragState.startY) / zoom.value;
  if (Math.hypot(dx, dy) > 4) {
    didDragMove.value = true;
  }

  let nextX = Math.max(24, Math.min(1800, dragState.originX + dx));
  let nextY = Math.max(24, Math.min(1800, dragState.originY + dy));

  if (snapToGrid.value) {
    nextX = snapCoord(nextX);
    nextY = snapCoord(nextY);
  } else {
    nextX = Math.round(nextX);
    nextY = Math.round(nextY);
  }

  const prev = draftMap.value[dragState.id] || { id: dragState.id };
  draftMap.value = {
    ...draftMap.value,
    [dragState.id]: {
      ...prev,
      pos_x: nextX,
      pos_y: nextY,
    },
  };
  if (didDragMove.value) {
    markDirty(dragState.id);
  }
}

function onWindowPointerUp() {
  window.removeEventListener('pointermove', onWindowPointerMove);
  window.removeEventListener('pointerup', onWindowPointerUp);
  window.removeEventListener('pointercancel', onWindowPointerUp);
  draggingId.value = null;
  dragState = null;
}

function onTableClick(table) {
  if (didDragMove.value) {
    didDragMove.value = false;
    return;
  }
  emit('select-table', table, { silentDrawer: props.editMode });
}

function onCanvasBackgroundClick() {
  if (props.editMode) {
    emit('select-table', null, { silentDrawer: true });
  }
}

function onTableKeydown(ev, node) {
  if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    emit('select-table', node.table, { silentDrawer: false });
    return;
  }
  if (!props.editMode || !props.editable) return;
  const step = ev.shiftKey ? 4 : 20;
  let dx = 0;
  let dy = 0;
  if (ev.key === 'ArrowLeft') dx = -step;
  else if (ev.key === 'ArrowRight') dx = step;
  else if (ev.key === 'ArrowUp') dy = -step;
  else if (ev.key === 'ArrowDown') dy = step;
  else return;

  ev.preventDefault();
  const prev = draftMap.value[node.table.id] || {};
  draftMap.value = {
    ...draftMap.value,
    [node.table.id]: {
      ...prev,
      pos_x: Math.max(24, (prev.pos_x ?? node.x) + dx),
      pos_y: Math.max(24, (prev.pos_y ?? node.y) + dy),
    },
  };
  markDirty(node.table.id);
}

function setSelectedShape(shapeKey) {
  const tbl = selectedDraftTable.value;
  if (!tbl) return;
  const def = TABLE_SHAPE_MAP[shapeKey] || TABLE_SHAPE_MAP.square;
  const fp = getTableFootprint({ ...tbl, shape: shapeKey, width: null, height: null });
  const prev = draftMap.value[tbl.id] || {};
  draftMap.value = {
    ...draftMap.value,
    [tbl.id]: {
      ...prev,
      shape: def.key,
      width: fp.width,
      height: fp.height,
    },
  };
  markDirty(tbl.id);
}

function rotateSelected(deltaDeg) {
  const tbl = selectedDraftTable.value;
  if (!tbl) return;
  const prev = draftMap.value[tbl.id] || {};
  const nextRot = ((Number(prev.rotation) || 0) + deltaDeg) % 360;
  draftMap.value = {
    ...draftMap.value,
    [tbl.id]: {
      ...prev,
      rotation: nextRot,
    },
  };
  markDirty(tbl.id);
}

function autoArrangeAll() {
  const auto = computeAutoFloorLayout(visibleTables.value, props.sections, CANVAS_WIDTH);
  const next = { ...draftMap.value };
  const dirtyCopy = new Set(dirtyIds.value);

  for (const [id, coords] of auto.positions.entries()) {
    next[id] = {
      ...(next[id] || { id }),
      ...coords,
    };
    dirtyCopy.add(id);
  }
  draftMap.value = next;
  dirtyIds.value = dirtyCopy;
}

function discardAndExit() {
  cloneDraftsFromProps();
  emit('update:editMode', false);
  emit('cancel-edit');
}

function commitSaveLayout() {
  const items = Object.values(draftMap.value).map((d) => ({
    id: d.id,
    pos_x: Math.round(Number(d.pos_x) || 60),
    pos_y: Math.round(Number(d.pos_y) || 60),
    width: Math.round(Number(d.width) || 108),
    height: Math.round(Number(d.height) || 108),
    rotation: Math.round(Number(d.rotation) || 0),
    shape: d.shape || 'square',
    section_id: d.section_id || null,
  }));
  emit('save-layout', items);
}

onMounted(() => {
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    fitToViewport();
  }
});

onBeforeUnmount(() => {
  onWindowPointerUp();
});
</script>

<style scoped>
.ps-floor-shell {
  position: relative;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
}

.ps-floor-editor-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(14px) saturate(160%);
  border-bottom: 1px solid #dbeafe;
  position: sticky;
  top: 0;
  z-index: 6;
}

@media (prefers-reduced-transparency: reduce) {
  .ps-floor-editor-bar {
    backdrop-filter: none;
    background: #ffffff;
  }
}

.is-selected-tool {
  background: #eff6ff !important;
  color: #1d4ed8 !important;
  border-color: #93c5fd !important;
}

.ps-floor-viewport {
  position: relative;
  width: 100%;
  min-height: 500px;
  max-height: 68vh;
  overflow: auto;
  overscroll-behavior: contain;
  touch-action: pan-x pan-y;
}

.ps-floor-stage {
  position: relative;
  margin: 0 auto;
}

.ps-floor-board {
  position: relative;
  transform-origin: top left;
  background-color: #f8fafc;
  background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
  background-size: 20px 20px;
  transition: transform 0.16s cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-floor-board.show-strong-grid {
  background-image:
    linear-gradient(to right, rgba(33, 100, 243, 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(33, 100, 243, 0.045) 1px, transparent 1px),
    radial-gradient(#94a3b8 1px, transparent 1px);
  background-size: 20px 20px;
}

.ps-floor-zone {
  position: absolute;
  border: 1.5px dashed;
  border-radius: 14px;
  pointer-events: none;
}

.ps-floor-zone-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px 0;
  pointer-events: auto;
}

.ps-zone-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.ps-table-node {
  position: absolute;
  top: 0;
  left: 0;
  cursor: pointer;
  user-select: none;
  outline: none;
  transform-origin: center center;
  transition: transform 0.22s cubic-bezier(0.23, 1, 0.32, 1), opacity 0.18s ease;
}

.ps-table-node.is-editable {
  cursor: grab;
  touch-action: none;
}

.ps-table-node.is-dragging {
  cursor: grabbing;
  z-index: 12;
  transition: none;
}

.ps-table-node.is-dimmed {
  opacity: 0.28;
}

.ps-table-node.is-inactive-table {
  opacity: 0.55;
}

.ps-table-surface {
  position: relative;
  width: 100%;
  height: 100%;
  border: 2px solid #cbd5e1;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px 8px;
  transition: box-shadow 0.18s cubic-bezier(0.23, 1, 0.32, 1), border-color 0.16s ease, transform 0.12s cubic-bezier(0.23, 1, 0.32, 1);
}

.shape-round .ps-table-surface {
  border-radius: 999px;
}

.shape-booth .ps-table-surface {
  border-radius: 14px;
  border-width: 2.5px;
}

.shape-bar .ps-table-surface {
  border-radius: 999px;
}

@media (hover: hover) and (pointer: fine) {
  .ps-table-node:not(.is-dragging):hover .ps-table-surface {
    box-shadow: 0 8px 18px rgba(15, 23, 42, 0.11);
    transform: translateY(-2px);
  }
}

.ps-table-node:active .ps-table-surface {
  transform: scale(0.97);
}

.ps-table-node.is-selected .ps-table-surface {
  box-shadow: 0 0 0 3px rgba(33, 100, 243, 0.24), 0 8px 18px rgba(33, 100, 243, 0.14);
}

.ps-table-node:focus-visible .ps-table-surface {
  outline: 2px solid #2164f3;
  outline-offset: 3px;
}

.ps-table-content {
  width: 100%;
  text-align: center;
  line-height: 1.2;
}

.ps-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
  animation: ps-pulse 1.8s ease-in-out infinite;
}

@keyframes ps-pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.8);
  }
}

.ps-table-num {
  font-weight: 800;
  font-size: 13px;
  color: #0f172a;
}

.ps-table-label {
  font-size: 10.5px;
  color: #64748b;
  margin-top: 2px;
}

.ps-table-bill {
  font-size: 11px;
  font-weight: 700;
  margin-top: 3px;
}

.ps-table-guest {
  font-size: 10.5px;
  font-weight: 600;
  color: #334155;
  margin-top: 2px;
}

.ps-table-meta {
  font-size: 10.5px;
  color: #64748b;
  margin-top: 3px;
}

/* Rendered Chairs */
.ps-chair {
  position: absolute;
  pointer-events: none;
  background: #e2e8f0;
  border: 1px solid #cbd5e1;
}

.ps-chair.kind-chair {
  width: 24px;
  height: 10px;
  border-radius: 6px 6px 3px 3px;
}

.ps-chair.kind-stool {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}

.ps-chair.kind-bench {
  height: 12px;
  border-radius: 8px 8px 4px 4px;
  background: #dbeafe;
  border-color: #93c5fd;
}

.ps-table-node.is-occupied .ps-chair.kind-chair,
.ps-table-node.is-awaiting_payment .ps-chair.kind-chair {
  background: #fde68a;
  border-color: #f59e0b;
}

/* Badges pinned at table corners */
.ps-waiter-chip {
  position: absolute;
  top: -7px;
  right: -7px;
  min-width: 22px;
  height: 22px;
  padding: 0 5px;
  border-radius: 999px;
  background: #0f172a;
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.ps-tabs-count-chip {
  position: absolute;
  bottom: -8px;
  right: -4px;
  padding: 1px 6px;
  border-radius: 999px;
  background: #2164f3;
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  border: 1.5px solid #ffffff;
}

.ps-drag-grip {
  position: absolute;
  top: -7px;
  left: -7px;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: #2164f3;
  color: #ffffff;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid #ffffff;
}

.ps-floor-empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
}

.ps-floor-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
}

.ps-legend-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #334155;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  min-height: 30px;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.ps-legend-chip.is-active {
  background: #eff6ff;
  border-color: #93c5fd;
  color: #1d4ed8;
  font-weight: 600;
}

.ps-legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.ps-zoom-pill {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 2px;
  background: #ffffff;
}

.ps-toolbar-slide-enter-active,
.ps-toolbar-slide-leave-active {
  transition: opacity 0.2s cubic-bezier(0.23, 1, 0.32, 1), transform 0.2s cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-toolbar-slide-enter-from,
.ps-toolbar-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .ps-table-node,
  .ps-floor-board,
  .ps-table-surface {
    transition: opacity 0.15s ease !important;
  }
  .ps-live-dot {
    animation: none;
  }
}

@media (pointer: coarse) {
  .ps-legend-chip {
    min-height: 38px;
  }
}
</style>
