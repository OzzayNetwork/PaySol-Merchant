# PaySol Business App — Design System

The visual + interaction conventions every agent (Claude, Antigravity, anyone) must follow when
building or changing UI in this repo. Read it before adding a screen, component, or control.
When a design decision isn't covered here, match the nearest existing screen and add the rule here.

> Partner docs: `AGENTS.md` (how two agents share the repo), `PLAYBOOK.md` (build order),
> `PAYSOL.md` (product), `MASCOT.md`. Design canvases are linked in `claude/04-status.md`.

---

## 1. Foundations

**Theme.** Bootstrap 5 + the Skote admin theme. Don't pull in another UI kit. Prefer existing
Bootstrap/Skote classes before writing CSS.

**Font.** Poppins (already loaded). Don't import another font.

**Colour tokens** (use these exact hex values; never invent a shade):

| Token | Hex | Use |
|------|------|-----|
| Primary blue | `#2164F3` | primary actions, selected state, links, focus ring |
| Primary blue (hover text) | `#1A52C9` | text on a selected blue-soft chip |
| Blue soft | `#F0F5FF` | selected chip / icon tile background |
| Success green | `#34C38F` | positive money, revenue, "good" movement |
| Success dark | `#198754` | received-stock heatmap ramp top |
| Warning amber | `#B4770C` ramp | sold/consumption heatmap, "watch" states |
| Danger red | `#DC3545` ramp | net stock loss, errors, over-limit |
| Ink / heading | `#343A40` | headings |
| Body | `#495057` | body text |
| Muted | `#74788D` | labels, captions |
| Hairline | `#E5E7EB` / `#EFF2F7` | borders, dashed separators |
| Surface | `#F8F8FB` | page background behind cards |

**Money.** Prices are shown **VAT-inclusive** with a small "incl VAT" / "VAT incl." note; use the
`money()` helper, never hand-format. Margin shows both the KSh amount and the % pill.

**Cost visibility.** Cost, buying price, and margin are gated — never render them when the API has
stripped them (`can_see_costs = false`). Don't compute margin client-side from fields that may be absent.

---

## 2. Controls

### Switch — `.design-switch` (NOT Bootstrap `form-switch`)
Every on/off toggle uses `.design-switch`, sized exactly as the design board (Kelvin, 28 Nov 2026):
a **44 × 24** track, fully rounded, an **18px white knob** 3px in from the edge; **blue `#2164F3` when
on, grey `#CED4DA` when off**. Bootstrap's raw `form-switch` (small, black knob) is **not allowed** for
product/policy toggles — it reads as an unstyled checkbox.

```html
<div class="design-switch mb-0">
  <input class="form-check-input" type="checkbox" v-model="x">
</div>
```

Styles are component-scoped, so copy the `.design-switch` block into the component that uses it
(reference copies live in `Products.Add.vue` and `Products.Details.vue`). A `:disabled` switch dims to
0.5 opacity. **Gotcha:** `:disabled="saving"` with `saving = ''` disables the control — use a boolean
or `!!saving`.

### Buttons
- Primary action: `btn btn-primary`. Secondary/toolbar: **outlined** `btn btn-white border` (not a
  drop-shadowed `btn-light`). Keep controls that sit on the same row the **same height** (`btn-sm`
  with everything, including the date picker — see below).
- Destructive / irreversible actions always confirm first.

### Pick chips — `.pick-chip`
Selectable pills (ways to sell, sizes in a family). Default = hairline border; selected (`.on`) =
blue border + blue-soft background + `#1A52C9` text, weight 600.

### Date range — shared `DateRangePicker`
Use `@/components/DatePickers/datePicker.facebookstyle.vue` for every date window. **Gotcha:** its
default trigger (`.fb-date-btn`) ships a hardcoded `min-height: 40px` and renders as `btn-light`; to
sit it beside small outlined buttons, override with `:deep(.fb-date-btn){ min-height:0 !important;
padding:.25rem .6rem !important; border:1px solid #D9DEE7 !important; background:#fff !important;
box-shadow:none !important; }`.

### Loading — `SkeletonLoader`
Anything waiting on the API shows `@/components/Loaders/SkeletonLoader.vue`, not a spinner. Valid
`type` values: `rectangle`, `circle`, `text`, `avatar` (there is **no** `image`). For multi-line
blocks, stack several single-line bars — a single `type="text"` uses `height` as the whole-block
height and clips.

---

## 3. Cards & layout

- **Flat cards.** Use `card flat-card` (flat, hairline, no heavy shadow). Remove drop shadows
  (`box-shadow: none`) on inner panels like the day-by-day table.
- **Stat cards.** The small KPI tiles use the `mini-stats-wid flat-card` pattern: uppercase muted
  label, big number, a one-line note, and a round `tone-chip` icon — not the Overview's `MetricCard`.
- **Equal heights.** Cards on the same row get `h-100` so a row stays even.
- **Detail lines — left aligned.** Label + value sit next to each other on the **left**
  (`.detail-line { display:flex; gap:10px; align-items:baseline }` with the label at `flex:0 0 40%`),
  **not** pushed to opposite edges with `justify-content: space-between`.
- **Info rows pack left.** A row of a few labelled facts (size · pack · tax · lead time) is a
  left-packed wrapping flex row (`column-gap: 32px`), **not** a `repeat(4, 1fr)` grid that stretches
  edge-to-edge.
- **Icon tiles.** A labelled fact or card heading gets a small rounded blue-soft tile
  (`#F0F5FF` bg, `#2164F3` icon, ~26–30px, radius 7px).

---

## 4. Icons

Iconify via the global `<Icon>` component, **Remix** set (`ri:*`). Convention: **outline when
idle, filled when selected** (e.g. `ri:star-line` → `ri:star-fill`). Reuse the established glyphs:
sold/sales `ri:shopping-bag-3-line`, popularity `ri:star-*`, margin/revenue `ri:funds-line`,
lead time `ri:truck-line`, received `ri:download-2-line` family, settings `ri:settings-3-line`.
Don't mix icon sets on one screen.

---

## 5. Data views (tables, logs, charts)

- **Logs / activity** reuse the Activity Log look: the shared `Activity.Days.vue` day boxes, a search
  box, a **Who** filter, the shared `DateRangePicker`, a "Showing X of Y" line with filter chips, and
  the shared event side-panel. Any new log view reuses these — don't build a fresh table.
- **Tables** sort by their own headers, show a sensible **empty state** (not a blank area), and show
  **totals in a `tfoot`** where the columns are additive.
- **Charts** use Highcharts. Combine series when it aids reading (e.g. units as an area line layered
  over revenue as soft bars on a second KSh axis, shared tooltip, legend). Heatmap colour means:
  **green = received, amber = sold**; in a net view green = net gain, red = net loss. The selected
  metric's legend ramp switches to match.

---

## 6. Conventions every new piece follows

- **Comment in Kelvin's style:** plain English, what **and** why, dated — e.g.
  `// Price ranges (28 Nov 2026): ...`.
- **Every new API** joins the global search where one exists.
- **Every new component** gets a card on the `/test-page`.
- **CSS cascade order:** Bootstrap/Skote → existing shared classes → a numbered section in
  `custom.css` → scoped component styles. Only drop to scoped styles when nothing above fits.
- **`v-html` + scoped styles:** scoped CSS doesn't reach `v-html` output — target it with `:deep(...)`.
- **Forms** warn on leaving with unsaved work, scroll/flash the first invalid field on save, and show
  a gentle "worth adding" review of important-but-empty fields — informative, never nagging
  (`composables/useUnsavedGuard.js`, `composables/useFieldFocus.js`,
  `components/guards/SaveReviewConfirm.vue`).

---

## 7. For backend agents (Antigravity)

The UI above depends on the server doing the thinking and returning **display-ready** fields. When you
build or change an endpoint the app reads:

- **The server decides money, stock, commission and permissions.** Requests carry the person's choices
  only; never trust a client-sent price, VAT, total, discount or commission. Prices are **VAT-inclusive**.
- Return the fields the design expects rather than making the UI derive them: `stock_display`
  (e.g. "3 bottles and 40 ml"), `unit_label`, `is_learning` (so the UI can show "still learning"
  instead of a fake zero), `popularity_score`/`popularity_rank`, `metric_type`, and VAT-inclusive
  `selling_price`.
- **Strip cost/margin** server-side when `can_see_costs` is false — the UI must never receive them.
- Metrics that power the details page (`product_metrics`, `product_stock_daily`) come from scheduled
  jobs; make sure they're populated (and the scheduler is wired) or the UI correctly shows
  "still learning".

---

_Last updated 1 Dec 2026. Add a dated line here whenever a shared pattern changes._
