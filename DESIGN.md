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
- **Where it sits:** at the **far right** of the toolbar (`ms-auto`), after any hint text or switches.
- **Insight pages** add `month-presets` (Last 3 / 6 / 12 months, each from the 1st of its first month to
  today) and default to **Last 12 months**. *(9 Dec 2026)*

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
- **Headline cards** (insight pages) reuse that stat-card look: tone-chip icon, label with the shared
  `?` (`components/Guidance/FieldHelpTip.vue`, props `title`, `clue`, `text`, `example`), the big figure,
  and a change line that compares with **the previous period of the same length**, worded
  "vs the 30 days before". Don't invent a new card style for one page. *(9 Dec 2026)*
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

### Line items: `LineItemsTable` *(adopted 9 Dec 2026 from the quotation details)*
Every document that lists what was sold or quoted (quotation, receipt, invoice, credit note) shows its
lines with `components/Documents/LineItemsTable.vue` (helpers in `utils/lineItems.js`), not a plain
Item/Qty/Price/Total table:
- A header line: **Items · 3 lines · 12 units**, and "Prices include VAT" on the right when they do.
- Columns: **# · Item · Qty · Unit price · Amount**, money right-aligned in tabular figures.
- **Photo first:** a 44 px thumbnail, the shop's photo else the catalogue's (`image_url` from the API).
  No photo: an icon for what it is (box, service, bundle, recipe). A typed-in custom line: a dashed
  pencil tile, so it never looks like a catalogue product. A broken image falls back to the icon.
- Under the name: **"Product · VAT 16%"** (or Service / Custom line, "no VAT"), the description clamped
  to two lines, and a discount as an amber chip: "10% off · −KES 1,800".
- Qty carries its unit underneath ("10 / crates"); "piece" is left out.
- Totals in a tinted panel on the right: Subtotal, Discounts (amber, with −), **VAT included**, Total.
- Phones hide # and Unit price.
- **Printed documents** go through `utils/lineItemsPrint.js` → `printReportDocument`. They use the
  business's own document header and saved design (the same one as the reports), a
  "for / facts" block, and lines indexed with **# only, no photos**. Totals, notes and terms follow,
  then the sign-off. Paper never shows product images. *(9 Dec 2026)*
- **Customising a printed document:** a **Customise** button beside Print opens the Design Studio
  (`DocumentDesignerModal` with `document-mode`) on the real document. The design (header, fonts,
  colours) is the business's one design for all paper. Per-document wording (footer, defaults, what
  prints) lives in **Business › Documents** under that document's section.
- **Signature lines:** one switch, "Show signature lines", shared by every printed document. When it's
  on, the **business's own named boxes** print, 1–3 of them (default "Authorised by" and "Received
  by"), each with Name, Signature and Date lines. The names are set in the Design Studio or Business ›
  Documents (`report.signature_labels`). A document never decides who signs; the signer isn't
  always whoever prepared it. Never add a one-off signature block to a single document.
- **Print asks first:** clicking Print on a document opens a small print-options box over the pop-up,
  with the "Signature lines" switch set to the business default and the box names shown. Its choice
  affects only that printout; the default stays in Business › Documents (or saving in Customise).
  Pass `showSignature` to `printLineItemsDocument`, then log the print (`…/printed`) without waiting.
- **Document pop-ups have three tabs** (quotation first; receipts already have their own), using the
  receipt pop-up's underline tabs:
  - **Details:** the lines, totals, notes and terms;
  - **History:** the server-built timeline, newest first, one round icon per step;
  - **Customer:** kept simple and centred: profile with the progress ring, three figures, the
    loyalty card, contact at the bottom (see "Loyalty look" below).
  
  The Customer tab loads on first open, from the customer API.
- **Loyalty look** *(9 Dec 2026, quotation Customer tab first; reuse it in the customer drawer)*:
  - **Card:** a flat gradient in the tier's own colour, from a mid shade to a light one. No near-black
    starts, no drop shadows, no text shadows; one soft white highlight in the top corner is the only
    effect. Bronze `#9a3412 → #d9a074`, Silver `#64748b → #cbd5e1`, Gold `#b45309 → #facc15`,
    Platinum `#0369a1 → #67e8f9` (`.qd-lc-*`).
  - **Emblem per tier**, never a generic star: `components/Loyalty/TierEmblem.vue` (Bronze medal,
    Silver shield with a star, Gold crown, Platinum diamond), flat, in the tier's shades.
  - **Progress ring around the initials** = the share of the way from this tier's floor to the next
    tier's (full at the top tier). The card's progress pill uses the same number, so they always agree.
  - **Streak chip** beside the standing badge: orange flame while alive, amber when not seen yet this
    period, grey when it just broke. Counts weeks (or months) in a row with a paid sale, from the API.
  - **Visits grid** (`components/Customers/VisitWeeksGrid.vue`): GitHub's contribution grid with one
    square per **week** (a weekly regular would leave six empty days in seven). Columns = months,
    rows = week of the month; shade = paid visits (none, 1, 2, 3, 4+) on one hue
    (`#eef2f7 → #c6d8fd → #8fb1f9 → #4f86f5 → #2164f3`); current week outlined; legend and a
    one-line summary; short hover text (week on top, "2 visits · KES 3,400"). Title and grid
    centred, the key at the bottom. In a pop-up it sits behind a "Visits by week" switch, off by
    default and remembered per browser, so the tab stays light.

### Charts: the rules *(settled on Customers › Insights, 8–9 Dec 2026)*
- **Keep a chart's form when you restyle it:** bars stay bars. Prefer a **table** where people read
  exact cells (the "do new customers come back?" cohort grid is a heat-shaded table, not a chart).
- One wrapper: `components/Charts/HighchartBasic.vue`. When a chart's structure changes (bars ↔
  stacked, share ↔ spend), give it a `:key` so it remounts; `chart.update` keeps the old scales.
- **Colours** come from `utils/chartTips.js` (`CHART_COLORS`, `HEAT`), checked with the dataviz
  validator for colour-blind separation and 3:1 on white. Two groups compared = **primary + a subtle
  grey-blue** (`#c5d0e3`, swatch `#8a97ad`). Ordered things use one hue light → dark. Don't add hues
  ad hoc; add them to `chartTips.js` after validating.
- **Human labels:** month names ("Dec 2026"), days as "Tue 3", weeks as "Week of 2 Dec". Axis money
  compact ("KES 6K"); figures whole shillings.
- **Hover text is short** (`shortTip`, `tipRow`, `tipTitle`): the column title on top in small muted
  type, then **one line per item**: swatch · label · **bold figure**. No sentences.
  Highcharts 12 passes the point itself: read `this.point || this`.
- **Adaptive by range:** up to 31 days → by day (with a Days / Weekdays switch that folds days into
  Mon–Sun); up to 92 days → by week (the business's week start); longer → by month. The server groups
  (`granularity` in the response); the page follows. Grids follow too (latest 7 days / 8 weeks / 6 months).
- **Figures beside a chart** get room: the period once, then the groups side by side with a divider.
  Drop the legend when the figures already name the colours.
- **Lists inside insight cards** show the useful detail under each name (e.g. tier · gender), not a
  separate summary chart.

### Money formatting gotcha
`formatKES(v, { showDecimals: false })` drops decimals; `{ decimals: 0 }` is ignored and shows ".00".
`compactNotation: true` gives "KES 6K" for axes.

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

_Last updated 9 Dec 2026 (line items standard, chart rules, headline cards, month presets). Add a dated line here whenever a shared pattern changes._
