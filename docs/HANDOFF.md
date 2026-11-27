# Handoff log — business app (two agents: Claude and Antigravity)

Read this and the backend's `docs/HANDOFF.md` at the start of every session; add 3–5 lines at the
end of yours (newest first). Format: **date · agent · branch** — what changed (files), what's
half-done, what the other agent must not undo.

The open backlog (27 Nov review) lives in the backend's `docs/HANDOFF.md`. Front-end items there:
**5** (shift pill KES 0.00, Home setup text) and **7** (palette contrast check, sidebar fallback
colour, header logo, Business Details header overflow at 1024 px, `<img>` with empty `src`).
The Stock page's reorder-point window (`pages/Stock/components/ReorderPoint.modal.vue`) will work
again once backend item 2 is merged — don't remove it.

**Front-end follow-ups from the backend fixes (27 Nov), for whoever picks up 5 and 7:**
- `ReceiptsExportModal.vue`: the API now refuses "Email" for cashiers and waiters (403) and allows 5 a
  minute (429). Show the Email button to owners and managers only, and show the 429 message plainly.
- Document Designer: `PATCH /tenant/business` now answers 422 with a field error (`report_font_pairing`,
  `report_palette_id`, `report_font_scale`, `report_header_style`, `report_disclaimer`) when a choice is
  above the plan. Locked options are already hidden; just make sure the error text shows if it happens.
- Any page sending `branch_id` for a branch the person can't use now gets 403 "You do not have access to
  this branch." Branch pickers should only offer the person's own branches (`/auth/me` branches).

---

## Log

**27 Nov 2026 · Claude · `fix/2026-11-27-review`** — No front-end code changed. Backend fixes 1–4 and 6
are done on the backend branch (see its `docs/HANDOFF.md`); the follow-ups above came out of them.

**27 Nov 2026 · Claude · `fix/2026-11-27-review`** — Snapshot commit `42d4ca5` of the uncommitted
26 Nov work (Receipts, Document Designer, document utils, Business details, Stock list, Sell
changes). Added "Two agents" rules to `AGENTS.md` and this file. No front-end fixes yet.
