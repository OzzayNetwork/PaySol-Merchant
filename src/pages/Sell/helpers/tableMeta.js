// ---------------------------------------------------------------
// Shared metadata, layout geometry, and visual helpers for
// Floor & Table Management (/sell/tables) and Counter POS.
// ---------------------------------------------------------------

export const CANVAS_WIDTH = 1120;
export const CANVAS_HEIGHT = 680;
export const GRID_STEP = 20;

export const TABLE_STATUSES = [
  {
    key: 'available',
    label: 'Available',
    shortLabel: 'Free',
    color: '#15803d',
    fill: '#f0fdf4',
    border: '#86efac',
    badgeClass: 'bg-success-subtle text-success border border-success-subtle',
    dotColor: '#16a34a',
    icon: 'ri:checkbox-circle-line',
    description: 'Clean and ready for new guests.',
  },
  {
    key: 'occupied',
    label: 'Occupied',
    shortLabel: 'Seated',
    color: '#b45309',
    fill: '#fffbeb',
    border: '#fcd34d',
    badgeClass: 'bg-warning-subtle text-warning border border-warning-subtle',
    dotColor: '#f59e0b',
    icon: 'ri:user-smile-line',
    description: 'Guests currently seated or ordering.',
  },
  {
    key: 'awaiting_payment',
    label: 'Awaiting bill',
    shortLabel: 'Bill due',
    color: '#6d28d9',
    fill: '#f5f3ff',
    border: '#c4b5fd',
    badgeClass: 'bg-soft-primary text-primary border border-primary-subtle',
    dotColor: '#7c3aed',
    icon: 'ri:bill-line',
    description: 'Waiting to pay or settle an open tab.',
  },
  {
    key: 'reserved',
    label: 'Reserved',
    shortLabel: 'Booked',
    color: '#0369a1',
    fill: '#f0f9ff',
    border: '#7dd3fc',
    badgeClass: 'bg-info-subtle text-info border border-info-subtle',
    dotColor: '#0284c7',
    icon: 'ri:calendar-check-line',
    description: 'Held for an upcoming booking.',
  },
  {
    key: 'cleaning',
    label: 'Clearing',
    shortLabel: 'Clearing',
    color: '#475569',
    fill: '#f8fafc',
    border: '#cbd5e1',
    badgeClass: 'bg-secondary-subtle text-secondary border border-secondary-subtle',
    dotColor: '#64748b',
    icon: 'ri:brush-3-line',
    description: 'Being cleared and reset for the next party.',
  },
  {
    key: 'inactive',
    label: 'Inactive',
    shortLabel: 'Off',
    color: '#94a3b8',
    fill: '#f8fafc',
    border: '#e2e8f0',
    badgeClass: 'bg-light text-muted border',
    dotColor: '#94a3b8',
    icon: 'ri:eye-off-line',
    description: 'Temporarily closed or out of rotation.',
  },
];

export const TABLE_STATUS_MAP = Object.fromEntries(TABLE_STATUSES.map((s) => [s.key, s]));

export function getStatusMeta(status) {
  return TABLE_STATUS_MAP[status] || TABLE_STATUS_MAP.available;
}

export const TABLE_SHAPES = [
  { key: 'square', label: 'Square', icon: 'ri:square-line', cardIcon: 'mdi:table-chair', defaultWidth: 108, defaultHeight: 108 },
  { key: 'round', label: 'Round', icon: 'ri:circle-line', cardIcon: 'mdi:table-furniture', defaultWidth: 108, defaultHeight: 108 },
  { key: 'rect', label: 'Rectangle', icon: 'ri:rectangle-line', cardIcon: 'mdi:table-large', defaultWidth: 156, defaultHeight: 100 },
  { key: 'booth', label: 'VIP Booth', icon: 'ri:sofa-line', cardIcon: 'mdi:sofa-outline', defaultWidth: 152, defaultHeight: 104 },
  { key: 'bar', label: 'Bar Counter', icon: 'ri:goblet-line', cardIcon: 'mdi:glass-cocktail', defaultWidth: 164, defaultHeight: 74 },
];

export const TABLE_SHAPE_MAP = Object.fromEntries(TABLE_SHAPES.map((s) => [s.key, s]));

export const DEFAULT_SECTION_COLORS = [
  '#2164F3',
  '#1E7F45',
  '#D97706',
  '#6B3FD1',
  '#0B8FA8',
  '#BE185D',
];

export function getSectionColor(section, index = 0) {
  if (section?.color) return section.color;
  return DEFAULT_SECTION_COLORS[index % DEFAULT_SECTION_COLORS.length];
}

export function getTableRunningTotal(table) {
  const tabs = Array.isArray(table?.tabs) ? table.tabs : [];
  if (tabs.length > 0) {
    return tabs.reduce((sum, tab) => {
      const due = Number(tab.balance_due);
      const total = Number(tab.total_amount);
      return sum + (Number.isFinite(due) && due > 0 ? due : (Number.isFinite(total) ? total : 0));
    }, 0);
  }
  const activeOrder = table?.active_order || table?.activeOrder;
  if (activeOrder) {
    const out = Number(activeOrder.outstanding_balance);
    const total = Number(activeOrder.total_amount);
    return Number.isFinite(out) && out > 0 ? out : (Number.isFinite(total) ? total : 0);
  }
  return 0;
}

export function getTablePrimaryGuest(table) {
  const tabs = Array.isArray(table?.tabs) ? table.tabs : [];
  if (tabs.length > 0) {
    const t = tabs[0];
    return t.customer?.name || t.name || t.tab_number || null;
  }
  const activeOrder = table?.active_order || table?.activeOrder;
  return activeOrder?.order_number || null;
}

export function formatElapsedSince(isoString) {
  if (!isoString) return '';
  const ts = Date.parse(isoString);
  if (Number.isNaN(ts)) return '';
  const diffMins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMins < 1) return 'Just seated';
  if (diffMins < 60) return `${diffMins}m`;
  const h = Math.floor(diffMins / 60);
  const m = diffMins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function getTableFootprint(table) {
  const shape = table?.shape || 'square';
  const cap = Math.max(1, Number(table?.capacity) || 4);
  const def = TABLE_SHAPE_MAP[shape] || TABLE_SHAPE_MAP.square;

  let w = Number(table?.width) || def.defaultWidth;
  let h = Number(table?.height) || def.defaultHeight;

  if (!table?.width && !table?.height) {
    if (shape === 'round' || shape === 'square') {
      const side = cap <= 2 ? 90 : cap <= 4 ? 108 : cap <= 6 ? 124 : 138;
      w = side;
      h = side;
    } else if (shape === 'rect') {
      w = cap <= 4 ? 140 : cap <= 6 ? 168 : cap <= 8 ? 196 : 224;
      h = 100;
    } else if (shape === 'booth') {
      w = cap <= 4 ? 144 : 172;
      h = 104;
    } else if (shape === 'bar') {
      w = cap <= 2 ? 128 : cap <= 4 ? 164 : 204;
      h = 72;
    }
  }

  return {
    width: Math.max(72, Math.min(320, w)),
    height: Math.max(64, Math.min(260, h)),
  };
}

export function buildChairOffsets(shape, width, height, capacity) {
  const count = Math.max(1, Math.min(16, Number(capacity) || 4));
  const chairs = [];

  if (shape === 'round') {
    const rx = width / 2 + 9;
    const ry = height / 2 + 9;
    for (let i = 0; i < count; i++) {
      const theta = (Math.PI * 2 * i) / count - Math.PI / 2;
      chairs.push({
        x: width / 2 + rx * Math.cos(theta),
        y: height / 2 + ry * Math.sin(theta),
        angle: (theta * 180) / Math.PI + 90,
        kind: 'chair',
      });
    }
    return chairs;
  }

  if (shape === 'bar') {
    const spacing = width / (count + 1);
    for (let i = 1; i <= count; i++) {
      chairs.push({
        x: spacing * i,
        y: height + 10,
        angle: 180,
        kind: 'stool',
      });
    }
    return chairs;
  }

  if (shape === 'booth') {
    // Top banquette bench & bottom banquette bench + optional end chairs
    chairs.push({ x: width / 2, y: -8, angle: 0, kind: 'bench', length: Math.max(60, width - 22) });
    chairs.push({ x: width / 2, y: height + 8, angle: 180, kind: 'bench', length: Math.max(60, width - 22) });
    if (count >= 6) {
      chairs.push({ x: -10, y: height / 2, angle: 270, kind: 'chair' });
      if (count >= 8) {
        chairs.push({ x: width + 10, y: height / 2, angle: 90, kind: 'chair' });
      }
    }
    return chairs;
  }

  // Square / Rectangle: distribute cleanly along top, bottom, left, right
  const isRect = shape === 'rect' || width > height + 20;
  let topCount = 0;
  let bottomCount = 0;
  let leftCount = 0;
  let rightCount = 0;

  if (!isRect && count <= 4) {
    topCount = count >= 1 ? 1 : 0;
    bottomCount = count >= 2 ? 1 : 0;
    leftCount = count >= 3 ? 1 : 0;
    rightCount = count >= 4 ? 1 : 0;
  } else {
    const endSeats = count >= 6 ? 2 : 0;
    leftCount = endSeats >= 1 ? 1 : 0;
    rightCount = endSeats >= 2 ? 1 : 0;
    const remaining = count - leftCount - rightCount;
    topCount = Math.ceil(remaining / 2);
    bottomCount = Math.floor(remaining / 2);
  }

  for (let i = 1; i <= topCount; i++) {
    chairs.push({ x: (width * i) / (topCount + 1), y: -9, angle: 0, kind: 'chair' });
  }
  for (let i = 1; i <= bottomCount; i++) {
    chairs.push({ x: (width * i) / (bottomCount + 1), y: height + 9, angle: 180, kind: 'chair' });
  }
  for (let i = 1; i <= leftCount; i++) {
    chairs.push({ x: -9, y: (height * i) / (leftCount + 1), angle: 270, kind: 'chair' });
  }
  for (let i = 1; i <= rightCount; i++) {
    chairs.push({ x: width + 9, y: (height * i) / (rightCount + 1), angle: 90, kind: 'chair' });
  }

  return chairs;
}

export function snapCoord(value, step = GRID_STEP) {
  return Math.round(value / step) * step;
}

/**
 * Generates clean non-overlapping coordinates grouped by section
 * whenever tables lack saved floor positions or user clicks Auto-arrange.
 */
export function computeAutoFloorLayout(tables, sections = [], canvasWidth = CANVAS_WIDTH) {
  const groups = new Map();
  for (const s of sections) {
    groups.set(String(s.id), { id: s.id, name: s.name, tables: [] });
  }
  const unassignedKey = '__unassigned__';
  groups.set(unassignedKey, { id: null, name: 'General Floor', tables: [] });

  for (const t of tables) {
    const k = t.section_id && groups.has(String(t.section_id)) ? String(t.section_id) : unassignedKey;
    groups.get(k).tables.push(t);
  }

  const positions = new Map();
  let cursorY = 72;
  const startX = 76;
  const maxRowX = Math.max(760, canvasWidth - 96);
  const gapX = 68;
  const gapY = 78;
  const sectionGapY = 84;

  for (const grp of groups.values()) {
    if (!grp.tables.length) continue;
    let cursorX = startX;
    let rowMaxH = 0;

    for (const table of grp.tables) {
      const fp = getTableFootprint(table);
      if (cursorX + fp.width > maxRowX && cursorX > startX) {
        cursorX = startX;
        cursorY += rowMaxH + gapY;
        rowMaxH = 0;
      }

      positions.set(table.id, {
        pos_x: snapCoord(cursorX),
        pos_y: snapCoord(cursorY),
        width: fp.width,
        height: fp.height,
        rotation: Number(table.rotation) || 0,
        shape: table.shape || 'square',
      });

      cursorX += fp.width + gapX;
      rowMaxH = Math.max(rowMaxH, fp.height);
    }

    cursorY += rowMaxH + sectionGapY;
  }

  return {
    positions,
    recommendedHeight: Math.max(CANVAS_HEIGHT, snapCoord(cursorY + 40)),
  };
}
