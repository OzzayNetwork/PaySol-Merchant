# Handoff log — business app (two agents: Claude and Antigravity)

Read this and the backend's `docs/HANDOFF.md` at the start of every session; add 3–5 lines at the
end of yours (newest first). Format: **date · agent · branch** — what changed (files), what's
half-done, what the other agent must not undo.

The open backlog (27 Nov review) lives in the backend's `docs/HANDOFF.md`. Front-end items there:
**5** (shift pill KES 0.00, Home setup text) and **7** (palette contrast check, sidebar fallback
colour, header logo, Business Details header overflow at 1024 px, `<img>` with empty `src`).
The Stock page's reorder-point window (`pages/Stock/components/ReorderPoint.modal.vue`) will work
again once backend item 2 is merged — don't remove it.

---

## Log

**27 Nov 2026 · Claude · `fix/2026-11-27-review`** — Snapshot commit `42d4ca5` of the uncommitted
26 Nov work (Receipts, Document Designer, document utils, Business details, Stock list, Sell
changes). Added "Two agents" rules to `AGENTS.md` and this file. No front-end fixes yet.
