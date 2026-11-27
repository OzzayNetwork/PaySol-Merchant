# Handoff log — business app (two agents: Claude and Antigravity)

Read this and the backend's `docs/HANDOFF.md` at the start of every session; add 3–5 lines at the
end of yours (newest first). Format: **date · agent · branch** — what changed (files), what's
half-done, what the other agent must not undo.

The open backlog lives in the backend's `docs/HANDOFF.md`. Nothing is open from the 27 Nov review.
Work happens on `main`.

**Don't undo (27 Nov):** the Stock page's reorder-point window (`pages/Stock/components/ReorderPoint.modal.vue`);
the Email section of `ReceiptsExportModal.vue` being owner/manager only; `readableOnWhite` in
`utils/documentPalettes.js`; the shift store's filter to `/auth/me` branches; `.nav-tabs-scroll` on
Business Details.

---

## Log

**27 Nov 2026 (evening) · Claude · `main`** — Receipt details modal rebuilt to Kelvin's chosen design
(`ReceiptDetailsModal.vue` only): fixed 880 px, tabs Details · Customer Receipt · History, paper from
`GET /tenant/business` (no more "PaySol Business"), nothing internal on the paper, one Paper choice in
the footer. History reads the order's new `history` (backend 124th). Didn't touch Antigravity's
uncommitted `Receipts.List.vue` / `documentPrint.js`. Don't undo: the fixed width, the paper rules.

**27 Nov 2026 (afternoon) · Claude · `main`** — Review branch merged into `main`. Items 5, 7, 8 and the
follow-ups done (`3e969ee`): shift pill shows sales, Home shortcuts, PaySol logo, palette contrast,
PaySol green fallback, Business Details header / tabs / county / address pickers, no `<img src="">`,
Email export for owners and managers, branch lists limited to the person's branches, Staff forms
explain managers. README §10 entry 27 Nov.

**27 Nov 2026 · Claude · `fix/2026-11-27-review`** — No front-end code changed. Backend fixes 1–4 and 6
done on the backend branch.

**27 Nov 2026 · Claude · `fix/2026-11-27-review`** — Snapshot commit `42d4ca5` of the uncommitted
26 Nov work (Receipts, Document Designer, document utils, Business details, Stock list, Sell
changes). Added "Two agents" rules to `AGENTS.md` and this file.
