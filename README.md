# PaySol Tenant App (the Business App)

The app a PaySol business uses every day: **the counter where staff sell** and **the
management side where the owner runs the business**. One Vue project, two modes, and
each person's role decides which parts they see.

> **New here (person or AI agent)? Read in this order:**
> 0. `PAYSOL.md`: what PaySol is, the problem, the wedge, the projects and the full feature scope (§6).
> 0a. `PLAYBOOK.md`: the product and behavioural design playbook — read before designing or changing a feature (Kelvin, 27 Nov 2026).
> 1. This README: what the app is, where it stands (§3), what is left (§4), which APIs exist and which this app uses (§8, §9).
> 2. `AGENTS.md`: how to write code here so it reads like Kelvin's.
> 3. The backend's `README.md`, `AGENTS.md` and Postman collection for every endpoint's exact shape.
>
> The Paysol admin console (`../Paysol.Admin`) is the sister project. Its patterns, components and style are the model for this one.

---

## 1. What it is

PaySol is a multi-tenant cloud POS for Kenyan small businesses, bars and wines & spirits first
(then kinyozi and spa, supermarkets, pharmacies, restaurants…). Each business is a **tenant**.

| Project | Who uses it | Where |
|---|---|---|
| PaySol admin console (`Paysol.Admin`) | The PaySol team: onboarding, support, billing | `admin.paysol.com` |
| **This app (`PaySol.Tenant`)** | **A business's owner, managers, cashiers and waiters** | **`<business>.paysol.com`** (planned) |
| Backend (`C:\xampp\htdocs\Paysol-Laravel-Backend`) | Both apps, and later a native Android app | `api.paysol.com`, `/api/v1` |

The old plain-PHP repo `OzzayNetwork/Paysol-POS-APIs` is reference only (how tabs, payments,
loyalty and risk worked before), never the schema.

### Why owners will pay for it (from the field)

- Owners are often away and **don't trust the reports their staff give them**.
- Staff sell their own stock and report no sales; staff are blamed for "shorts" when a payment
  can't be confirmed.
- Existing systems are offline on one shop computer, so the owner can't see anything from home.

So the app leads with **trust**: the money check per shift (expected vs counted), M-Pesa confirmed
by Safaricom vs typed in by hand, and "Needs a look" (unconfirmed payments, low stock, voids).
Every override is recorded with who did it and who approved it. It protects honest staff as much
as it catches dishonest ones.

---

## 2. Two modes, one app

| | **Manage** | **Sell** |
|---|---|---|
| For | Owner, manager, stock keeper | Cashier, waiter (owner and manager can switch in) |
| Screens | Home (trust dashboard), products and prices, stock, staff, branches, payment methods, reports, business settings, plan and billing | Product grid and search, cart, tabs (open bills), payment (cash, M-Pesa, card), receipts, own shift open / close and cash count |
| Sign in | Phone or email + password, on any device | PIN, only on a counter device registered to a branch (planned) |
| Look | **The admin console's look** (Kelvin, 11 Nov): its theme, layout and components; works on a phone | Same look, full screen, touch-first, big tap targets, fast |

A native Android counter app may come later. It would be another client on the same API, so
nothing here should assume the browser is the only seller.

### Roles (Proposed, 11 Nov 2026; see the decisions log)

The backend's roles today are `owner`, `manager`, `cashier`, `waiter` (`App\Enums\TenantRole`),
each person limited to their branches (`branch_scope`). The backend's `EnsureTenantRole`
middleware is the authority; the app only hides what a person can't use.

| Can… | Owner | Manager | Cashier | Waiter | Stock keeper* |
|---|:-:|:-:|:-:|:-:|:-:|
| Opens into | Manage | Manage | Sell | Sell | Manage (stock) |
| Sell, open a tab, take payment | ✓ | ✓ | ✓ | Tabs; payment if allowed | |
| Open / close own shift, count cash | ✓ | ✓ | ✓ | | |
| Void, discount, change a price at the till | ✓ | ✓ | Manager PIN | Manager PIN | |
| Receive, adjust, transfer stock | ✓ | ✓ | | | ✓ |
| Products and prices | ✓ | ✓ | | | view |
| Staff | ✓ | cashiers, waiters | | | |
| Reports and money check | all branches | own branches | own shift | own tabs | stock |
| Payment methods, business details, plan and billing | ✓ | | | | |

\* Stock keeper (and a possible read-only Accountant) does not exist in the backend yet; waiting on Kelvin.

Rules proposed with it: fixed roles plus optional extra permissions per person (no custom roles in
v1); everyone but the owner is limited to their branches; a **manager's PIN on the spot** for voids,
discounts, price changes and selling below recorded stock, logged with both names; cashiers can
never open Manage.

---

## 3. Where we are (update every session)

**Stage: first Manage screens — sign-in, Activity Log, Staff, Products & Prices work against real data; no Sell screens yet.** (12 Nov 2026)

- ✅ **Converted from a copy of the admin console** (11 Nov 2026): same theme, layout and
  components; admin-only pages, APIs and menus moved to `_admin_leftovers/` (git-ignored, kept for
  reference, safe to delete once Kelvin agrees). Build passes.
- ✅ Sign-in: phone or email + password, choose a business, switch business from the top bar,
  activation (code → password + optional PIN), sign out. Session in `psBizToken` / `psBizSession`.
- ✅ Sidebar from `src/nav/manageMenu.js`, filtered by role; routes carry `meta.roles`.
- ✅ Home (welcome, role, setup checklist from `/auth/me`) and the business **Activity Log**
  (owner, manager), on the new backend endpoint `GET /tenant/activity`.
- ✅ Legal prompt after sign-in (`/tenant/legal/pending` → accept).
- ✅ Staff: list, add, profile with its own Activity log, role & access (12 Nov 2026).
- ✅ Products & Prices: the list with a product modal, and barcode-first Add Product (shop →
  PaySol catalogue → Open Food Facts, packs, photo, Add & next) (12 Nov 2026). Tried end to end
  in a browser against real data.
- ✅ Folder created (`PaySol.Tenant`), this README and `AGENTS.md` written.
- ✅ Agreed: one app holds both the counter (Sell) and management (Manage), with defined roles.
- 📐 Designed (awaiting Kelvin's review): canvas **"PaySol Business App"**
  https://claude.ai/artifact/2cp5tFETrgquzxVBXFWFyc. Boards: Home (desktop), Home on a phone,
  Sign in + choose a business, Products and stock (product panel: stock per branch, movements),
  Staff (Add staff: role, branch, permissions, PIN by SMS), Settings › How you get paid; shared
  part BizSidebar. Sample data only. No Sell boards yet.
- ✅ Look: **the same as the admin console** (Kelvin, 11 Nov 2026); the canvas's "Evergreen" look is dropped. Kelvin's eight front-end rules are `AGENTS.md` §0.
- ⏳ Being agreed with Kelvin before building (Explore mode): the roles above; offline selling;
  the checkout decisions (money storage, below-stock selling, VAT-inclusive prices, Daraja set-up,
  old pos-api data); counter hardware (screen, printer, scanner, drawer); build order; the look
  for Sell.

## 4. What is left (proposed order; each step = design board → API brief if needed → screens)

| # | Milestone | Needs from the backend | Status |
|---|---|---|---|
| 0 | Agreements above; Sell boards on the canvas | — | ⏳ |
| 1 | Scaffold: Vite + Vue 3, router, Pinia, axios client, the admin console's theme, shell (sidebar, top bar), `/test-page` | — | ✅ |
| 2 | Sign in, choose / switch business, activation (set password), legal pop-up; Activity Log | exists | ✅ (browser test against real data pending) |
| 3 | Manage › Staff (list, add with role / branch / PIN, suspend, reactivate) | exists | ✅ 12 Nov |
| 4 | Manage › Payment methods ("How you get paid") | exists | ⬜ |
| 5 | Manage › Stock (levels, movements, receive, adjust, transfers) | exists | ✅ 20 Nov |
| 6 | Manage › Products and prices (own list, barcode-first add, packs, photo, stop selling) | exists (12 Nov) | ✅ list + add 12 Nov; full edit form ⬜ |
| 7 | Manage › Branches, business details (name, logo, KRA PIN, receipt header) | **missing** | ⬜ |
| 8 | Counter devices: register a device to a branch; PIN sign-in on it | **missing** | ⬜ |
| 9 | Sell › quick cash sale, receipt | **missing** (checkout S1) | ⬜ |
| 10 | Sell › tabs: rounds, split and partial payments, handover, walkout | **missing** (checkout S3) | ⬜ |
| 11 | Sell › M-Pesa STK with Safaricom confirmation | **missing** (checkout S4) | ⬜ |
| 12 | Shifts, cash count, Z-report; Manage › Home (money check, needs a look, sales by hour) | **missing** (checkout S5, home summary) | ⬜ |
| 13 | Reports; plan and billing for the owner | **missing** | ⬜ |

The checkout stages (S0–S6) are in the backend's `docs/CHECKOUT-PLAN.md`.

---

## 5. Stack (same as the admin console)

Vue 3 (`<script setup>`), Vite, Vue Router 4, Pinia, axios, Bootstrap 5 with the Skote classes,
Iconify icons, dayjs, Highcharts. Font: Plus Jakarta Sans. Node 18. Exact packages are fixed at
scaffold time; **no package is added without asking Kelvin.**

## 6. Running it (filled in at scaffold time)

```bash
npm install
npm run dev          # dev server (proposed port 5175; the console uses 5173)
npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir   # check the build
```

The port is fixed at **5175** in `vite.config.js` (`server: { port: 5175, strictPort: true }`): it fails with "port in use" rather than moving, because the backend's `TENANT_APP_URL` (email links) points there. Ports for every project: `PAYSOL.md` §4.

`.env`: `VITE_API_BASE_URL=http://localhost:8000/api/v1`. In development the business comes from
the sign-in (and the business picker); subdomains only matter once deployed.

## 7. What's built

Each page, route, file, API module and role gets a row here when it is built:

| Page | Route | Mode | File | API (`src/api`) | Roles |
|---|---|---|---|---|---|
| Sign in | `/login` | — | `pages/Authentication/Auth.login.vue` | `auth.login` | public |
| Choose a business | `/choose-business` | — | `pages/Authentication/Auth.chooseBusiness.vue` | `auth.selectTenant` | picker token |
| Activate your account | `/activate` | — | `pages/Authentication/Auth.activate.vue` | `auth.verifySetupCode`, `auth.setPassword` | public / setup token |
| Home | `/` | Manage | `pages/Home/Home.vue` | `auth.me` | any |
| Activity Log | `/activity-log` | Manage | `pages/ActivityLog/ActivityLog.List.vue` | `activity.list`, `activity.get` | owner, manager |
| Staff | `/staff` | Manage | `pages/Staff/Staff.List.vue` | `staff.list`, `branches.list` | owner, manager |
| Add Staff | `/staff/add` | Manage | `pages/Staff/Staff.Add.vue` | `staff.create`, `branches.list` | owner, manager |
| Staff profile | `/staff/:id` (`?tab=access\|services`) | Manage | `pages/Staff/Staff.Details.vue` | `staff.get`, `staff.update`, `staff.suspend`, `staff.reactivate`, `staff.remove`, `activity.list`, `activity.get`, `branches.list`, `commissions.workerBreakdown` | owner, manager |
| Staff Commission Profile | `/staff/commissions/:workerId` | Manage | `pages/Staff/Staff.CommissionProfile.vue` | `serviceWorkers.get`, `commissions.workerActivity`, `commissions.workerBreakdown`, `commissions.saveRate`, `commissions.history` | owner, manager |
| Products & Prices | `/products` (`?open=id`) | Manage | `pages/Products/Products.List.vue` | `products.list`, `products.get`, `products.update`, `products.uploadImage` | owner, manager |
| Add Product | `/products/add` | Manage | `pages/Products/Products.Add.vue` | `products.lookup`, `products.categories`, `products.create`, `products.uploadImage`, `branches.list` | owner, manager |
| Component reference | `/test-page` | — | `components/testing.vue` | none (sample data) | owner, manager |
| Stock & Inventory | `/stock` | Manage | `pages/Stock/Stock.List.vue` | `stock.list`, `stock.get`, `stock.adjust`, `stock.receive`, `stock.setReorderPoint`, `stock.acceptSuggestions`, `stock.refreshSuggestions`, `branches.list` | owner, manager |
| Stock Movements | `/stock/movements` | Manage | `pages/Stock/StockMovements.List.vue` | `stock.movements`, `branches.list` | owner, manager |
| Receive Goods | `/stock/receive` | Manage | `pages/Stock/StockReceive.List.vue` | `stock.movements`, `stock.receive`, `branches.list` | owner, manager |
| Counts & Adjustments | `/stock/adjust` | Manage | `pages/Stock/StockAdjustments.List.vue` | `stock.movements`, `stock.adjust`, `branches.list` | owner, manager |
| Stock Transfers | `/stock/transfers` | Manage | `pages/Stock/StockTransfers.List.vue` | `stock.transfers`, `stock.dispatchTransfer`, `stock.receiveTransfer`, `branches.list` | owner, manager |
| Suppliers | `/suppliers` | Manage | `pages/Suppliers/Suppliers.List.vue` | `suppliers.list`, `suppliers.get`, `suppliers.create`, `suppliers.update`, `suppliers.remove` | owner, manager |
| Receipts | `/sell/receipts` | Manage | `pages/Sell/Receipts.List.vue` | `sales.list`, `sales.get`, `sales.reprint`, `sales.verifyPayment`, `sales.issueCreditNote`, `sales.emailReport` | owner, manager, cashier, waiter |
| Credit Notes | `/sell/credit-notes` | Manage | `pages/Sell/CreditNotes.List.vue` | `creditNotes.list`, `creditNotes.get`, `creditNotes.createForOrder`, `sales.list`, `sales.get` | owner, manager |
| Branches | `/branches` | Manage | `pages/Branches/Branches.List.vue` | `branches.list`, `branches.get`, `branches.create`, `branches.update`, `branches.setMain`, `branches.delete` | owner, manager |
| Commissions Report | `/reports/commissions` | Manage | `pages/Reports/Commissions.List.vue` | `commissions.list`, `commissions.workerBreakdown`, `commissions.exportCsv`, `serviceWorkers.get`, `serviceWorkers.update`, `branches.list` | owner, manager |
| Not allowed / Not found | `/403`, anything else | — | `pages/ErrorPages/*` | — | — |

### Shared pieces

| Piece | What it does |
|---|---|
| `components/search/GlobalSearch.vue` | Universal omnibar search in the top bar scoped to the active tenant (Ctrl+K, recent searches, quick shortcuts) |
| `pages/Search/Search.Results.vue` | Search results page (`/search`) across products, staff and activity for the active business |
| `nav/searchDestinations.js` | Destination pages, tabs and actions available to the current role |
| `api/search.js` | `GET /tenant/search` client wrapper |
| `api/index.js` | `apiClient` (`/api/v1`) and `tenantClient` (`/api/v1/tenant`); 401 → sign in; `withToken()` for the short-lived picker / setup tokens |
| `stores/auth.js` | token, user, tenant, membership (role, branch scope), other businesses; `hasRole()` |
| `composables/useSessionStart.js` | after any sign-in: store the session, then load `/auth/me` |
| `layouts/Header.vue` | business switcher, full screen, the person's menu (role, Activity Log, sign out) |
| `layouts/Sidebar.vue` + `nav/manageMenu.js` | the menu, filtered by role |
| `components/legal/LegalPrompt.vue` | asks for new / changed terms after sign-in (blocking or "Remind me later") |
| `components/Data-tools/Role.Picker.vue` | choose one role from cards (Test Page card) |
| `components/Data-tools/Branch.Scope.Picker.vue` | "Works at": all branches or ticked ones (Test Page card) |
| `pages/Staff/components/StaffAction.modal.vue` | confirm suspend / reactivate / remove |
| `components/Data-tools/Pack.Rows.vue` | packs on one product: name chips, units, price, optional buying price and barcode, per-unit and saving line (Test Page card) |
| `pages/Products/components/Barcode.Lookup.vue` | the barcode box: your shop → PaySol catalogue → Open Food Facts, with the step line and four outcomes (mistyped, already sold, matched, not found) |
| `pages/Products/helpers/productMeta.js` | units, VAT types (and VAT inside a price), pack names and usual counts, where details came from, `money()` |
| `pages/Staff/helpers/staffMeta.js` | role and status words, icons, tints; branch names |
| `pages/ActivityLog/helpers/businessActivity.js` | the business's activity kinds, icons, tints, the Who filter |
| `components/Data-tools/Activity.Days.vue`, `pages/ActivityLog/components/ActivityEvent.aside.vue` | the day boxes and the event panel (shared with the console) |

---

## 8. APIs this app needs: implemented in the backend

Every business-side endpoint that exists today (checked with `php artisan route:list`,
11 Nov 2026). **Used** = this app calls it. Keep it current: when the backend adds an
endpoint, add a row; when a screen starts calling one, tick it and name the page.

Base `/api/v1`. "Roles" is the backend's `EnsureTenantRole`; "any" = any member of the business.
Tenant routes need a token issued for one business (`EnsureTenantScope`).

### Sign-in and account

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| POST | `/auth/login` | public | ✅ | Sign in | `login` (phone or email) + `password` **or** `pin`; optional `tenant_id` / `short_name`. Several businesses → `requires_tenant_selection` with a picker token. 5 wrong tries in 15 min → 429 with `retry_after` |
| POST | `/auth/select-tenant` | picker token | ✅ | Choose a business | Picks the business; returns a token for that business only |
| POST | `/auth/switch-tenant` | signed in | ✅ | Header (business switcher) | Swaps the token for another business |
| GET | `/auth/me` | signed in | ✅ | after every sign-in; Home | The person, the business, the role |
| POST | `/auth/logout` | signed in | ✅ | Header (Sign out) | |
| POST | `/auth/setup/verify-code` | public | ✅ | Activate | Activation: the code sent to a new owner / staff member |
| POST | `/auth/setup/set-password` | setup token | ✅ | Activate | Password (min 8, confirmed), optional `pin` (4–6 digits), optional `accept` for the legal terms |

### Legal

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/tenant/legal/pending` | any | ✅ | LegalPrompt | Terms this person still has to accept (the sign-in pop-up) |
| POST | `/tenant/legal/accept` | any | ✅ | LegalPrompt | 20 a minute |
| GET | `/legal` | public | ⬜ | — | The published documents |
| GET | `/legal/{key}` | public | ⬜ | — | One document (terms, privacy, refund, dpa) |
| GET | `/legal/{key}/versions/{version}` | public | ⬜ | — | An older version |
| GET | `/branding` | public | ✅ | Header, Auth, Docs, Error pages, favicon | Cached Admin platform name, colours, logo/mark/favicon URLs & resolved usage slots |

### Activity (added 11 Nov 2026)

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/tenant/activity` | owner, manager | ✅ | Activity Log | `kind`, `actor` (`team` / `business` / `system` / `user:ID`), `q`, `from`, `to`, `page`, `per_page` ≤ 100. `meta`: `total`, `last_page`, `all`, `kinds`, `summary` (by kind, people), `kept_months`. PaySol staff show as "PaySol team" with no device, IP or place |
| GET | `/tenant/activity/{event}` | owner, manager | ✅ | Activity Log (event panel) | The full record; another business's event is 404 |

### Universal Search (added 18 Nov 2026)

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/tenant/search` | any (role scoped) | ✅ | GlobalSearch, Search Results | `q`, `category` (`all` / `products` / `staff` / `activity`), `status` (`all` / `active` / `inactive`), `limit`. Replicates Platform Admin search: returns unified DTO rows with matched highlights, badges, photos/avatars, routes, elapsed time and permissions |
| GET | `/tenant/search/feedback/options` | any | ✅ | Search Results (feedback modal) | Feedback reasons (`missing_record`, `code_no_match`, `wrong_order`, `need_filter`, `too_slow`) and `comment_max` (2000) |
| POST | `/tenant/search/feedback` | any | ✅ | Search Results (feedback modal) | Store feedback with tenant context (`tenant_id`, `tenant_name`, `user_id`, `user_name`), query, category, result count, elapsed time, found mood, reasons and comment |

### Branches (added 12 Nov 2026, expanded 20 Nov 2026)

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/tenant/branches` | any | ✅ | Branches, Staff, Stock | Full list with location hierarchy, stats (tracked products, units, staff, tills). Filterable by `search` and `include_inactive` |
| GET | `/tenant/branches/{id}` | any | ✅ | Branches (Details aside) | Single branch detail with full geographic breadcrumbs and operational metrics |
| POST | `/tenant/branches` | owner, manager | ✅ | Branches (Add modal) | Create branch; validates plan limits, auto-seeds 0-balance StockLevels for tracked products |
| PATCH | `/tenant/branches/{id}` | owner, manager | ✅ | Branches (Edit modal, Details aside) | Update details or active status (prevents deactivating main branch) |
| POST | `/tenant/branches/{id}/set-main` | owner, manager | ✅ | Branches (Table, Details aside) | Atomically promote branch to main |
| DELETE | `/tenant/branches/{id}` | owner, manager | ✅ | Branches (Table, Details aside) | Safe delete unused branch with zero stock balance and no past movements |

### Staff

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/tenant/staff` | owner, manager | ✅ | Staff | Filters incl. `role`, `job_title`, `status`, `user_status`; `meta.job_titles` |
| POST | `/tenant/staff` | owner, manager | ✅ | Add Staff | `role` manager / cashier / waiter, `branch_scope[]`, optional `pin` (with a PIN the person is active at once; without, invited) |
| GET | `/tenant/staff/{id}` | owner, manager | ✅ | Staff profile | |
| PATCH | `/tenant/staff/{id}` | owner, manager | ✅ | Staff profile (Role & access) | |
| DELETE | `/tenant/staff/{id}` | owner, manager | ✅ | Staff list, Staff profile (StaffAction.modal) | |
| POST | `/tenant/staff/{id}/suspend` | owner, manager | ✅ | Staff list, Staff profile (StaffAction.modal) | |
| POST | `/tenant/staff/{id}/reactivate` | owner, manager | ✅ | Staff list, Staff profile (StaffAction.modal) | |
| PATCH | `/tenant/staff/{id}/permissions` | owner | ✅ | Roles & Permissions (Staff Access view) | Toggle `can_give_discounts`, `can_approve_discounts`, `can_manage_products`, `can_see_costs` per staff member |
| GET | `/tenant/roles` | owner, manager | ✅ | Roles & Permissions (Role View, Matrix View) | Business roles (`owner`, `manager`, `cashier`, `waiter`) with member counts & active override counts |
| GET | `/tenant/permissions` | owner, manager | ✅ | Roles & Permissions (Role View, Matrix View) | 24 module-grouped business capabilities for Role & Matrix mapping |
| POST | `/tenant/identity/verify-phone-id` | owner, manager | ✅ | Rider Drawer, Rider Quick Modal, Staff Add, Staff Personal Info | Verify phone number against National ID via Safaricom KYC (`consent: true`; returns status & pre-save `verification_token`) |

### Products (added 12 Nov 2026)

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/tenant/products` | any | ✅ | Products & Prices | `q` (name, brand, barcode, SKU), `is_active`, `category_id`, `stock` low / out, `sort_by` name / selling_price / created_at, `sort_order`, `page`, `per_page` ≤ 100. Rows carry `packs`, `total_stock`, `low_stock`, `image_url`; `meta.counts` all / active |
| GET | `/tenant/products/categories` | any | ✅ | Add Product | The catalogue's active categories with a "Parent › Child" `path` |
| GET | `/tenant/products/lookup` | owner, manager | ✅ | Add Product (Barcode.Lookup) | `barcode`. Your shop (products and packs, 8/12/13/14-digit equivalents) → PaySol catalogue → Open Food Facts family. Returns `valid`, `check_digit_ok`, `in_store_code`, `source`, `verified`, `checked[]`, `existing` or `suggestion`. In-store codes (13 digits starting 2) never leave PaySol. 60 a minute |
| POST | `/tenant/products` | owner, manager | ✅ | Add Product | `name`, `selling_price`, optional `cost_price`, `unit` piece / kg / litre / metre, `vat_type`, `category_id`, `barcode` or `generate_barcode`, `packs[]` (`name`, `units`, `selling_price`, `cost_price`, `barcode`), `opening_stock` + `branch_id`, `reorder_level`, `brand`, `size_label`, `description`, `sku`, `keywords[]`, `catalogue_product_id`, `lookup_source`. A duplicate barcode is a 422 ("You already sell this"). A real unknown barcode with a category is proposed to the catalogue (unchecked); `proposed_to_catalogue` in the answer |
| GET | `/tenant/products/{id}` | any | ✅ | Products & Prices (product modal) | The row plus description, keywords, `lookup_source`, who added it, stock per branch, latest 20 movements |
| PATCH | `/tenant/products/{id}` | owner, manager | ✅ | Products & Prices (row Actions), Product Details | Any field from POST; `packs` replaces them all; `is_active` alone logs "stopped selling" / "started selling" |
| DELETE | `/tenant/products/{id}` | owner, manager | ✅ | Products & Prices, Product Details (`ProductActionModals`) | Deletes unused items (`confirm_used_in_recipes=1` when used in recipes); `409` when item has sales/stock/open tabs (offers Stop selling instead) |
| POST | `/tenant/products/labels` | any | ✅ | Products & Prices, Product Details (`ProductActionModals`) | Generates thermal (`50x30`, `38x25`) or `A4-24` barcode & price sticker PDFs |
| POST | `/tenant/products/{id}/image` | owner, manager | ✅ | Add Product, Product Details | `file` PNG / JPG / WebP ≤ 2 MB (multipart) |
| GET | `/tenant/products/export` | any | ✅ | Products & Prices (`ProductsExportModal`) | Branch-aware export feed for **Customer Menus / Advert Posters** & **Management Price Lists** (PDF via Design Studio, Excel, CSV) with full include/exclude filters, grouping, `can_see_costs` gating, and `branding.menu` defaults |

### Stock

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/tenant/stock` | any | ✅ | Stock & Inventory | Levels per branch with status breakdown, valuation, ROL suggestions |
| GET | `/tenant/stock/{productId}` | any | ✅ | Stock (History aside) | One product: stock per branch and 20 recent movements |
| GET | `/tenant/stock/movements` | any | ✅ | Stock Movements, Receive Goods, Counts & Adjustments | Immutable inventory ledger audit trail |
| POST | `/tenant/stock/receive` | owner, manager | ✅ | Stock (Receive modal), Receive Goods | Goods received delivery intake from supplier |
| POST | `/tenant/stock/adjust` | owner, manager | ✅ | Stock (Adjust modal), Counts & Adjustments | Counts, waste, staff drinks… with a reason |
| GET | `/tenant/stock/transfers` | any | ✅ | Stock Transfers | Inter-branch transfers list |
| POST | `/tenant/stock/transfers` | owner, manager | ✅ | Stock Transfers (Dispatch modal) | Send stock to another branch |
| POST | `/tenant/stock/transfers/{id}/receive` | owner, manager | ✅ | Stock Transfers (Receive modal) | Receiving it twice adds it once |
| PATCH | `/tenant/stock/{productId}/reorder-point` | owner, manager | ✅ | Stock (ROL modal) | Set or clear manual reorder point threshold |
| POST | `/tenant/stock/reorder-suggestions/accept` | owner, manager | ✅ | Stock (Accept suggestions) | Accept AI/velocity suggested reorder point |
| POST | `/tenant/stock/reorder-suggestions/refresh` | owner, manager | ✅ | Stock (Recalculate) | Recalculate sales velocity suggestions now |

### Suppliers (Vendor Directory)

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/tenant/suppliers` | any | ✅ | Suppliers | List suppliers with delivery stats, search & status filters |
| POST | `/tenant/suppliers` | owner, manager | ✅ | Suppliers (Add modal) | Register a new supplier with KRA PIN, terms, contact |
| GET | `/tenant/suppliers/{id}` | any | ✅ | Suppliers (Details aside) | Supplier profile with latest 20 delivery movements |
| PATCH | `/tenant/suppliers/{id}` | owner, manager | ✅ | Suppliers (Edit modal) | Update vendor details or toggle active status |
| DELETE | `/tenant/suppliers/{id}` | owner, manager | ✅ | Suppliers (Delete action) | Soft delete a supplier, preserving delivery audit trail |

### Service Workers & Commissions

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/tenant/service-workers` | any | ✅ | Staff, Counter POS | Filters incl. `q`, `job_title`, `branch_id`, `is_active`, `include_staff` |
| GET | `/tenant/service-workers/{id}` | owner, manager | ✅ | ProviderServicesDrawer, Staff profile | Returns assigned `services[]` + commission rules (`override`/`default`) + docs |
| POST / PATCH | `/tenant/service-workers` | owner, manager | ✅ | Add Staff, ProviderServicesPanel | Create/update provider + replace `services[]` commission overrides |
| GET | `/tenant/reports/commissions` | owner, manager | ✅ | Reports › Commissions | Filters: `from`, `to`, `branch_id`, `worker_id`, `job_title`, `search`, `include_zero` |
| GET | `/tenant/reports/commissions/{workerId}` | owner, manager | ✅ | ProviderServicesPanel, Staff Commission Profile | Itemized jobs & commission shares for one individual |
| GET | `/tenant/reports/commissions/{workerId}/activity` | owner, manager | ✅ | Staff Commission Profile | Totals, peak day, active day streaks, daily series, and top services |
| GET / PATCH | `/tenant/service-commissions` | owner, manager | ✅ | Staff › Services & commissions, CommissionRateEditorModal | Business-wide agreed service commissions & rate updates with audit reason |
| GET | `/tenant/service-commissions/history` | owner, manager | ✅ | CommissionHistoryFeed | Paginated immutable commission rate change history |
| GET | `/tenant/reports/commissions/export` | owner, manager | ✅ | Reports › Commissions | CSV download |

### Payment methods ("How you get paid")

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/tenant/payment-methods` | any | ⬜ | — | |
| POST | `/tenant/payment-methods` | owner, manager | ⬜ | — | |
| GET | `/tenant/payment-methods/{id}` | any | ⬜ | — | |
| PATCH | `/tenant/payment-methods/{id}` | owner, manager | ⬜ | — | |
| DELETE | `/tenant/payment-methods/{id}` | owner, manager | ⬜ | — | |

### Public reference

| Method | Endpoint | Who | Used | Page(s) | Notes |
|---|---|---|:-:|---|---|
| GET | `/plans` | public | ⬜ | — | Plans and prices (cached) |
| GET | Locations (`/areas/search`, `/areas/{area}`, `/constituencies/{constituency}`…) | public | ⬜ | — | For branch addresses; the full list is in the backend README (not counted below) |

**Totals:** 48 endpoints · 35 used by this app.

## 9. APIs this app needs: not built yet

Each gets a brief in the backend (`docs/briefs/`) before it is built (usually by Antigravity),
then moves to §8.

| Area | Needed for | Brief | Status |
|---|---|---|---|
| ~~Business's own products: list, add, edit price / VAT, hide from counter~~ | Products, Sell | — | ✅ built 12 Nov 2026, now in §8 |
| The business's own categories (today only the catalogue's) | Products, Sell | — | ⬜ |
| Read a supplier's invoice photo into a product list ("Scan a list", from Kaunta POS) | Add Product | — | ⬜ parked |
| Branches: list, add, edit | Branch pickers, staff scope, stock | — | ⬜ |
| Business details: name, logo, KRA PIN, receipt header | Settings, receipts | — | ⬜ |
| Counter devices: register to a branch, list, revoke; PIN sign-in tied to the device | Sell sign-in | — | ⬜ |
| Sales: quick sale with `Idempotency-Key`, get, void (with manager approval) | Sell | `docs/CHECKOUT-PLAN.md` S1 | ⬜ |
| Tabs: open, add rounds, split / partial payments, hand over, walkout | Sell | CHECKOUT-PLAN S3 | ⬜ |
| M-Pesa STK push, callback, status; manual entries flagged | Sell, Home | CHECKOUT-PLAN S4 | ⬜ |
| Shifts: open, close, cash count, Z-report | Sell, Home | CHECKOUT-PLAN S5 | ⬜ |
| Manager approvals (PIN overrides) recorded with both people | Sell | — | ⬜ |
| Home summary: money check per shift, needs a look, sales by hour, top sellers, on shift | Home | — | ⬜ |
| Reports | Reports | — | ⬜ |
| The owner's plan and billing | Settings | — | ⬜ |
| ~~The business's activity log (who did what)~~ | Activity Log | — | ✅ built 11 Nov 2026, now in §8 |

---

## 10. Changelog

Newest first. One entry per session that changes this app; the matching backend entry has the
same date in the backend README.

### 9 Dec 2026 - Customers Insights Finished, Line-Items Standard, Shared Chart Rules (`Customers.Insights.vue`, `LineItemsTable.vue`, `chartTips.js`, `DESIGN.md`)
- **Customers › Insights (`Customers.List.vue`, `Customers.Insights.vue`):**
  - The shared `DateRangePicker` (far right, new `month-presets`: Last 3/6/12 months) replaces the period buttons. It defaults to Last 12 months.
  - Charts adapt to the range: by day up to 31 days (with a Days/Weekdays switch), by week up to 92 days, by month beyond that. The cohort grid follows (7 days / 8 weeks / 6 months).
  - The headline cards reuse the stat-card look and `FieldHelpTip`, and compare with the previous same-length period.
  - Walk-ins chart: primary + subtle colours, better-spaced figures.
  - New Loyalty tiers card (clicking a tier filters the list via `loyalty_tier`).
  - The birthdays list shows tier · gender under each name.
  - Tooltips are short: title on top, one line per item.
  - The acquisition and top-customers cards are gone.
- **Line-items standard (`components/Documents/LineItemsTable.vue`, `utils/lineItems.js`):** the quotation details table, adopted as the standard for every document with lines. Each line has a #, a photo (falling back to an icon by type, or a dashed pencil for custom lines), "type · VAT", a discount chip, the qty with its unit, and a "VAT included" totals panel. `QuotationDetailsModal.vue` uses it. The printout is covered next.
- **Printed documents use the business header (`utils/lineItemsPrint.js`, `utils/documentPrint.js`):**
  - A quotation now prints through the shared document engine, with the business's header and saved design, a "Quotation for" block, # indexed lines without photos, totals, notes/terms and the sign-off.
  - The engine gained `detailHeading`, `beforeDetailHtml`, `afterDetailHtml`, `detailTotalRow` and column `html`. These are opt-in, so existing reports are unchanged.
  - **Bug fixed:** the engine read `detailColumns` before declaring it, so every portrait print threw "Cannot access before initialization".
  - The quotation pop-up's action buttons are now 44 px.
- **Customising the quotation (backend 192nd):**
  - **Customise** beside Print opens the Design Studio (`DocumentDesignerModal` in the new `documentMode`) on the real quotation: header design, fonts, colours, paper size and signature lines, previewed before printing. Saving keeps the design for every printed document. A document's own footer and note are not written into the reports' wording.
  - `ReportDocumentPreview` gained the same document pieces, with no sample rows in document mode.
  - **Business › Documents › Quotations** sets:
    - how long a quote stays valid (number + 7/14/30/60 chips);
    - the footer message, default terms and default notes;
    - what prints: type and VAT under each item, descriptions, line discounts, signature lines.
  - The quotation builder starts new quotes from these defaults.
  - All switches in the Design Studio and in Business › Documents now use the larger `.design-switch` (44 × 24) instead of Bootstrap's small switch.
  - **Signature lines** are one switch shared by every printed document (Report headers, the Design Studio and the Quotations section).
    - **The boxes are the business's own:** 1–3 names, default "Authorised by" and "Received by". They can be edited (and boxes added or removed) under the switch in the Studio and in Report headers (backend 193rd).
    - No document fixes "Prepared by". Each box has Name, Signature and Date lines.
    - **Print asks first:** Print opens a small "Print quotation" box with the Signature lines switch (set to the business default) and the box names. Its choice affects only that printout (`printLineItemsDocument({ showSignature })`). Prints are logged through `QuotationsAPI.printed`.
- **Quotation pop-up tabs (backend 194th):**
  - **Details:** the lines, totals, notes and terms.
  - **History:** every step newest first, in the receipt pop-up's timeline look: created, edited, sent, accepted, declined, converted, printed, expired.
  - **Customer**, simplified later that evening (canvas board "Quotations: Customer tab"). The busy first version (About this quote, tiles, habits, document tables) was replaced by:
    - **a centred profile:** initials inside a **progress ring** that fills from the current tier toward the next, in the tier's colours, with a small tier-emblem badge. Under the name: the who-line, "64% of the way to Gold", the standing badge and the **streak chip** ("6 weeks in a row"; amber when not seen yet this week; grey "Missed last week after 5 in a row" when just broken);
    - **three figures:** Spent, Visits, Owes;
    - **the loyalty card:** a flat gradient in the tier's own colour (no dark tones, no shadows) with the tier's emblem (`components/Loyalty/TierEmblem.vue`: Bronze medal, Silver shield, Gold crown, Platinum diamond), the points, "Silver member", customer no., next tier, best streak, and a frosted pill "540 points to Gold" whose fill matches the ring, with an arrow to the full profile;
    - **contact at the bottom:** phone (Call, WhatsApp), email, contact person, KRA PIN, last visit, then "Open full profile".

    - **visits grid** (between the figures and the card): `components/Customers/VisitWeeksGrid.vue`, GitHub's contribution grid with **one square per week**. Columns are months and rows are the weeks of the month; shade = paid visits that week (none, 1, 2, 3, 4+, one blue hue); the current week is outlined. A summary reads "44 of 52 weeks · best streak 9 weeks", there's a No visit → 4+ legend, and hovering shows "Week of 2 Dec 2026 · 2 visits · KES 3,400". Data: `streak.weeks` (backend 196th). **It sits behind a "Visits by week" switch** (`.design-switch`, off by default so the tab doesn't feel crowded); the choice is remembered in this browser (`localStorage` `paysol.quotation.showVisits`, guarded).

    It loads on first open (one call, `CustomersAPI.get`, which now returns `streak`; backend 195th). The backend's customer show also returns `created_at` (customer since).
  - `/test-page` gains cards for `TierEmblem` and `VisitWeeksGrid`.
  - **`vite build` passes** (after space was freed on the laptop). Not yet checked in the browser.
- **Chart rules shared (`utils/chartTips.js`):** validated colours, a heat ramp and tooltip helpers, now imported by Insights.
- **Reference:**
  - `DESIGN.md` gains the line-items and chart rules, headline cards and date presets.
  - `/test-page` gains cards for LineItemsTable, chart hover text and month presets.
  - `vite build` passes. Not yet checked in the browser.

### 8 Dec 2026 (evening) - Intentional Return Item Selection, Success Print Confirmation, Return Window Policy & Adjusted Customer Receipt (`CreateReturnNoteModal.vue`, `ReceiptDetailsModal.vue`, `Business.Details.vue`)
- **Opt-In Return Item Selection & Uniform Grid (`CreateReturnNoteModal.vue`):** Initialized line items unselected (`return_qty = 0`) in default *Pick items & qty* mode with per-row checkboxes, selection count badge, **Clear selection** control, fixed-column grid alignment (`34px` row controls / `40px` form fields), and strict/override handling of the business's `return_policy` (`7-day` default window; blocks expired receipts for managers, requires Owner override + explanation note when enabled).
- **Business Return Policy Settings (`Business.Details.vue`):** Added **Returns & credit note limits** inside **Tabs & credit rules** for `return_window_days` (default `7 days`, presets `1 / 7 / 14 / 30 days / No limit`) and `return_allow_owner_override`.
- **Post-Return Success & Adjusted Customer Receipt (`CreateReturnNoteModal.vue`, `CreditNoteDetailsModal.vue`, `creditNoteMeta.js`, `ReceiptDetailsModal.vue`, `Receipts.List.vue`, `CreditNotes.List.vue`):** Extracted shared `printCreditNoteDocument()` helper, added an in-modal success screen with **Print Return Note**, **Print Updated Receipt**, and **Preview updated receipt paper first**, and updated Customer Receipt `58mm`/`80mm`/`A4`/PDF output to display `*** ADJUSTED RECEIPT (AFTER RETURN) ***` / `*** FULLY REFUNDED RECEIPT ***`, per-item `Returned · Kept`, `LESS RETURNS / CREDIT NOTES`, and `Net Adjusted Total`.

### 8 Dec 2026 (afternoon) - Coastal Mascot Login Hero Background (`Auth.login.vue`, `custom.css`)
- **Exact `1200×1200` Login Hero Backdrop (`src/assets/images/modern-bg/login-beach-waves.jpg`):** Extended the coastal Tausi mascot + liquid-glass wave artwork vertically to a balanced 1:1 `1200×1200` canvas matching `waves.png` without cropping any subject detail, scoped `.auth-login-bg .bg-overlay` (`background-size: cover`, `opacity: 1`) on `src/pages/Authentication/Auth.login.vue` + `src/assets/css/custom.css` while preserving `waves.png` for staff cards and error pages.

### 8 Dec 2026 - Sales Sidebar Grouping & Return / Credit Notes (`CreditNotes.List.vue`, `CreateReturnNoteModal.vue`, `Receipts.List.vue`)
- **Sidebar Navigation & Routing (`src/nav/manageMenu.js`, `src/router/index.js`):** Grouped **Receipts** (`/sell/receipts`, all sellers) and **Credit Notes** (`/sell/credit-notes`, `owner, manager` only) under a collapsible **Sales** menu item inside *Selling* cleanly ready for Invoices & Quotes later.
- **Return / Credit Note Workflow (`src/api/creditNotes.js`, `src/api/sales.js`, `src/pages/Sell/helpers/creditNoteMeta.js`, `CreateReturnNoteModal.vue`, `CreditNoteDetailsModal.vue`):** Owners and managers can issue whole or partial receipt returns straight from **Receipts** (`Receipts.List.vue` row/mobile actions and `ReceiptDetailsModal.vue` footer) or via the receipt picker inside **Sales › Credit Notes** (`CreditNotes.List.vue`), choosing **Restock to shelf** vs **Dispose — Damaged** / **Dispose — Expired**, reason code, notes, and refund channel, with live reversed totals and printable Credit Note view.
- **Receipt Details, Universal Search & Reference (`ReceiptDetailsModal.vue`, `src/nav/searchDestinations.js`, `src/pages/Search/helpers/searchMeta.js`, `src/components/testing.vue`):** Receipt Details shows `"Returned"` line badges, linked `CRN-...` Credit Notes, and `credit_note` events in its History tab; wired `credit_notes` into Universal Search and added a `/test-page` badge showcase card.

### 7 Dec 2026 - Menu-Sidebar Style Element Scrollbars (`custom.css`, `Counter.vue`, `Shifts.List.vue`)
- **Unified Thin Pill Scrollbars (`src/assets/css/custom.css`):** Added global SimpleBar-matched element scrollbar rules (`8px` track slot with `2px` transparent border inset -> crisp `4px` rounded `rgba(162, 173, 183, 0.5)` pill, transparent track, no stepper buttons), scoped Firefox `scrollbar-width: thin` behind `@supports not selector(::-webkit-scrollbar)` so Chromium 121+ retains full rounded capsule geometry, added `.ps-scrollbar-autohide` (hover/focus fade-in on pointer devices, always visible on touch), removed duplicate/square `.email-overlay` overrides, aligned Counter cart hover scrollbars in `src/pages/Sell/Counter.vue`, cleaned `src/pages/Shifts/Shifts.List.vue`, added a preview card in `src/components/testing.vue`, and verified clean Vite production build (`845` modules transformed, `31.83s`).

### 7 Dec 2026 - Counter Service & Product Placeholders (`ProductThumbnail.vue`, `Counter.vue`, `cart.js`)
- **Service-Aware Counter Thumbnails (`src/pages/Products/helpers/productMeta.js`, `src/components/Products/ProductThumbnail.vue`):** Added `isServiceProduct()` and `getProductPlaceholder()` plus reusable `<ProductThumbnail>` (`xs`, `sm`, `md`, `lg` sizes with automatic `onerror` fallback) so items where `type === 'service'` or `needs_provider` render soft-tinted category/name-matched Remix Icon tiles (`ri:scissors-2-line` grooming/salon, `ri:sparkling-2-line` spa/beauty, `ri:car-line` auto/wash, `ri:tools-line` repair/laundry, `ri:customer-service-2-line` general services) instead of the retail shipping-box SVG (`packaging.svg`).
- **Counter POS, Service Provider Modal & Open-Tab Persistence (`src/pages/Sell/Counter.vue`, `src/pages/Sell/components/ServiceProviderModal.vue`, `src/stores/cart.js`, `src/components/testing.vue`):** Wired `<ProductThumbnail>` across Counter Cart (`50×50` rows), Product Grid (`160px` cards), Product List (`36×36` rows), and `ServiceProviderModal.vue`; updated `useCartStore.buildTabCartItem()` and `addItem()` to preserve `type`, `track_stock`, and `category_name` across saved tabs; added a `/test-page` reference card and verified clean Vite production build (`845` modules transformed, `33.19s`).

### 7 Dec 2026 - Floor & Table Management PaySol Parity & 2D Floor Plan Designer (`Tables.List.vue`, `FloorPlanCanvas.vue`)
- **Visual 2D Floor Plan Designer (`src/pages/Sell/components/FloorPlanCanvas.vue`, `src/pages/Sell/helpers/tableMeta.js`):** Added interactive blueprint floor map with section zone frames, realistic perimeter chairs/banquettes/bar stools around `square`, `round`, `rect`, `booth`, and `bar` silhouettes, live occupancy indicators (`available`, `occupied` with running KES total & active guest/tab label, `awaiting_payment`, `reserved`, `cleaning`), assigned waiter initials badges, clickable status legend filters, zoom/fit controls, and owner/manager **Edit layout** mode (`pointerdown` drag-and-drop with `20px` grid snap, `Auto-arrange`, inline shape/45° rotation toolbar, arrow-key nudging, and batch `PATCH /tables/layout` persistence).
- **Full PaySol Manage Page Parity (`src/pages/Sell/Tables.List.vue`, `TableAddModal.vue`, `TableSectionModal.vue`, `TableDetailsDrawer.vue`, `TransferTableModal.vue`, `src/api/tables.js`):** Rebuilt `/sell/tables` with `.mini-stats-wid` clickable KPI cards + `SkeletonLoader`, `v-tab-ink` `.page-tabs` section tabs (with color dots + inline edit), `42px` `.staff-dash-toolbar` with `.ps-segmented` **`Floor plan | Cards | Table`** switcher, circular refresh, search (`?search=`), Status/Party-size/Waiter/Sort filters + mobile `.filter-dot` dropdown, `Show inactive tables` toggle, branch switcher, `+ Add Section` modal (`TableSectionModal.vue`), slide-over `TableDetailsDrawer.vue` inspector, `TransferTableModal.vue`, `RowActionsMenu`, and `ImageToast` feedback. Upgraded `TableAddModal.vue` with Edit mode, floor shape picker, waiter assignment, active switch, and `FieldHelpTip` guidance while keeping `SaveTabAside.vue` compatible.
- **Universal Search & Component Reference (`src/pages/Search/helpers/searchMeta.js`, `src/nav/searchDestinations.js`, `src/components/testing.vue`):** Wired `'tables'` category into Universal Search results, expanded `Floor & Tables` keywords, added a static-data `FloorPlanCanvas` showcase card on `/test-page`, and verified clean production Vite build (`843` modules transformed, `29.12s`).

### 7 Dec 2026 - Safaricom Phone–ID Verification (`IdentityAPI`, `PhoneIdVerifyModal.vue`, `PhoneIdVerifyBox.vue`)
- **Identity API Client, Shared Badge Meta & Explanatory Popup (`src/api/identity.js`, `src/components/Identity/PhoneIdVerifyModal.vue`, `src/components/Identity/PhoneIdVerifyBox.vue`):** Added `IdentityAPI.verifyPhoneId()`, `getPhoneIdStatusMeta()` button/badge styling (`Verify phone & ID`, `Phone verified`, `ID mismatch`, `Re-verify phone`, `Retry verify`), and `PhoneIdVerifyModal.vue` (`Teleport`, `z-index: 1068` so it stacks cleanly above both drawers and modals) explaining how Safaricom Phone–ID KYC checks ownership between mobile number and National ID, allowing National ID input when missing on saved records, and embedding consent confirmation + `<PhoneIdVerifyBox>`. Leaves `/activate` SMS/email OTP verification (`Auth.activate.vue`) unchanged.
- **Button-Bar Triggers Across Riders, Staff & Service Providers (Owners & Managers Only):**
  - `src/pages/Riders/components/RiderDetailsDrawer.vue`: Added **Verify phone & ID** button in the sticky footer button strip beside `Edit rider`, `Deactivate`, and `Done`.
  - `src/pages/Sell/components/RiderQuickModal.vue`: Added owner/manager National ID input (`authStore.hasRole`) and footer verify button forwarding `phone_id_verification_token` on Save.
  - `src/pages/Staff/Staff.Add.vue`: Added verify button in the sticky right-hand summary button bar above `Cancel` and `Add staff member`, forwarding `phone_id_verification_token` to `StaffAPI.create` / `ServiceWorkersAPI.create`.
  - `src/pages/Staff/components/StaffPersonalInfoSection.vue`: Added `Phone–ID check` row with action button opening `<PhoneIdVerifyModal>` on both staff and service provider profiles.
- **Component Showcase (`src/components/testing.vue`):** Added static status-switcher + modal trigger card on `/test-page` previewing `<PhoneIdVerifyModal demo-mode />` and `<PhoneIdVerifyBox>`.
- Verified via clean `vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`827` modules transformed, `1m 16s`).

### 6 Dec 2026 - People › Roles & Permissions Mapping (`Roles.List.vue`, `TenantRolesView.vue`, `TenantRolesMatrixView.vue`, `TenantStaffOverridesView.vue`)
- **Admin-Parity Role & Matrix Mapping (`src/pages/Staff/Roles.List.vue`, route `/roles`, `src/nav/manageMenu.js`):** Added **People → Roles & Permissions** matching Admin Console's Team Role Mapping (`DataViewToggle` `?view=roles|matrix|overrides` and `?role=` URL sync):
  - **Role View (`TenantRolesView.vue`):** Selectable business roles sidebar (`Owner`, `Manager`, `Cashier`, `Waiter`) showing active team counts & granted capability counts; chosen-role panel with sign-in method & branch-access badges, **"View staff (N)"** shortcut to `/staff?tab=staff&role=...`, 3 KPI tiles (`Members`, `Permissions X of Y` progress bar, `Areas reached`), 2-column permission section cards, and `By staff (N)` badges for owner-configurable rights.
  - **Matrix View (`TenantRolesMatrixView.vue`):** Sticky-header, searchable role comparison table grouping all 24 capabilities across 6 business sections (`Selling & Counter POS`, `Discounts & Approvals`, `Products & Pricing`, `Stock & Suppliers`, `People, Commissions & Riders`, `Oversight & Business Settings`), showing default grants, interactive `By staff` links, and clickable role headers jumping to Role View.
  - **Staff Access (`TenantStaffOverridesView.vue`):** Searchable, role-filterable table & `375px` mobile cards letting Owners toggle `can_give_discounts`, `can_approve_discounts`, `can_manage_products`, and `can_see_costs` live via `PATCH /tenant/staff/{id}/permissions` (view-only for Managers).
- **Search & `/test-page`:** Added `Roles & Permissions`, `Permission Matrix`, and `Per-Staff Access Overrides` to `src/nav/searchDestinations.js`, added `show-overrides` support onto `Data.View.Toggle.vue` (`src/components/testing.vue`), and linked `Roles & access` from `Staff.List.vue` (`?role=` pre-filtering supported).
- Verified via clean `vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`823` modules transformed, `27.60s`).

### 6 Dec 2026 - Period Comparison Numbers on Commissions Stat Cards (`src/utils/periodDelta.js`, `Commissions.List.vue`, `Receipts.List.vue`)
- **Shared period delta helper (`src/utils/periodDelta.js`):** Extracted `buildPeriodDelta()` and `formatQtyCompact()` from `Receipts.List.vue` into a reusable helper shared across KPI stat cards.
- **Commissions stat card comparisons (`src/pages/Reports/Commissions.List.vue`):** Wired `summary.previous_period` from `GET /api/v1/tenant/reports/commissions` into all 4 default `.mini-stats-wid` cards (`Total commission owed`, `Service sales value`, `Services completed`, `Top earner` vs prior top earner commission) plus compact `%` change badges across the 5 `Chart` KPI strip tiles (`Customers served` included), with tooltips showing exact prior period date bounds and totals.
- Verified via clean `vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`815` modules transformed, `23.48s`).

### 6 Dec 2026 - People › Riders & Delivery Fleet (`Riders.List.vue`, `RiderDetailsDrawer.vue`, `RiderQuickModal.vue`)
- **Riders Directory (`src/pages/Riders/Riders.List.vue`, route `/riders`):** Activated the **People → Riders** sidebar entry (`src/nav/manageMenu.js`) with 4 `.mini-stats-wid` KPI cards featuring tinted circular `.tone-chip` icons (`Active riders`, `Delivery partners`, `Completed deliveries`, `In progress now`), search (name, phone, plate, provider), **Provider**, **Type** (Business staff vs. External), **Branch**, and **Include inactive riders** filters, sortable table (`Rider`, `Provider & Type`, `Primary Vehicle`, `Branch`, `Deliveries`, `Fees`, `Status`), and responsive `375px` mobile cards. Also added matching `.mini-stats-wid` + `.tone-chip` icons to the 4 default KPI summary cards on `src/pages/Reports/Commissions.List.vue`.
- **Profile Drawer & Add/Edit Modal (`RiderDetailsDrawer.vue`, `RiderQuickModal.vue`):** Clicking any rider opens a 620px drawer showing `.tone-chip` delivery KPIs, a **Vehicles & plates** tab (add plate, mark primary, remove plate with matched `38px` input/select/button controls and `30px` row actions), and a **Delivery history** tab linking directly to receipts; extended `RiderQuickModal.vue` cleanly to support editing existing riders, branches, and notes alongside POS registration.
- **Universal Search (`searchDestinations.js`, `searchMeta.js`):** Added `'riders'` search results (matched by name, phone, plate, or provider) and `Riders & Delivery Fleet` / `Add Delivery Rider` quick-jump destinations.

### 6 Dec 2026 - Team Commissions Report KPI Trend Card, Daily Totals & Calendar View (`Commissions.List.vue`, `CommissionReportDays.vue`)
- **Summary cards default + Stats/Chart toggle (`src/pages/Reports/Commissions.List.vue`):** Restored the original compact 4-card top KPI strip (`Total commission owed`, `Service sales value`, `Services completed`, `Top earner` — clickable to open their drawer) as the default (`Stats`), with a compact **`Stats` / `Chart`** toggle in the header bar that switches into the interactive Meta-style `.metric-pill-card` + centered solid-black (`#000000`) tile icons (`Total commission`, `Customers served`, `Services done`, `Service sales`, `Top earner`) and `TrendCompareChart` (`Daily` ≤ 62d / `Weekly` > 62d).
- **View switcher, day-by-provider & Asana-style calendar tooltip (`src/pages/Reports/components/CommissionReportDays.vue`, `ScheduleMonthCalendar.vue`):** Added `LedgerViewDropdown` (`By provider`, `Daily totals`, `Calendar`) backed by `GET /api/v1/tenant/reports/commissions?include_daily=1` (`meta.daily`, `summary.customers_count`, `summary.active_days_count`). **`Daily totals`** groups each Nairobi day newest-first with one clickable row per provider (`0 jobs · KES 0` rows included/hidden smoothly across `By provider`, `Daily totals`, and `Calendar` via the always-visible **Include providers with 0 jobs** checkbox). In **`Calendar`** view, hovering (or keyboard-focusing) a date cell displays a teleported 376px Asana-style hover card (`#tooltip` slot on `ScheduleMonthCalendar.vue` + `.ledger-cal-tooltip*` in `custom.css`) with a date + Today/Yesterday badge header, 3-metric day summary strip (commission, sales, jobs & customers), column-aligned active provider rows with avatar, role, share progress bar, sales, and commission, optional `0 jobs` idle summary when enabled, and a top-earner footer; clicking any provider row opens `ProviderServicesDrawer` scoped to that exact day. Updated the `/test-page` demo card (`src/components/testing.vue`).
- **Segmented pill switchers & `.btn-white` border fix (`PayCycleQuickBar.vue`, `Commissions.List.vue`, `src/assets/css/custom.css`):** Replaced `.btn-group` + `.btn-white.border` combinations (where Bootstrap's `#eff2f7` `.border` utility washed out inactive button borders on white backgrounds) with a unified `.ps-segmented` / `.ps-segmented-btn` pill track (`#f1f5f9` tray, `#d1d5db` outer border, elevated white active segment, aligned `42px` inside `.staff-dash-toolbar`) for both `This week | Last week` and `Stats | Chart`, and added `--bs-border-color: #d1d5db;` inside `.btn-white` so secondary white buttons keep crisp borders across cards and offcanvas drawers.
- **Assigned services & rates table (`src/pages/Staff/components/ProviderServicesPanel.vue`):** Upgraded the Services & rates table to use `.simple-log-table` with a crisp `#dfe5ee` border frame, single-line header alignment for `Edit services & rates`, `32px` service thumbnails (or scissors fallback), right-aligned tabular pricing, effective `%` / estimated KES sub-text under each commission cut, clickable rows opening `CommissionRateEditorModal`, bordered `Change rate` buttons, and a summary footer counting assigned services vs. custom overrides.
- **Unified `Download` exporter (`src/pages/Reports/components/CommissionsReportExportModal.vue`):** Replaced the single `Export CSV` button with a **`Download`** button matching `StaffCommissionLedger.vue`, opening `CommissionsReportExportModal.vue` with **PDF** (Corporate A4 + full-size **PaySol Design Studio** `DocumentDesignerModal` preview), **Excel (`.xlsx`)** (`By Provider` + `Daily Totals` sheets), and **CSV** exports, configurable date range, 0-job provider toggle, and selectable columns.

### 6 Dec 2026 - Full Receipts List Table Parity in Staff Sales & Receipts (`StaffSalesDays.vue`, `StaffSalesSection.vue`, `custom.css`)
- **Full-Bleed `/receipts` Table Design (`StaffSalesDays.vue`, `StaffSalesSection.vue`, `src/assets/css/custom.css` `.rcp-*` / `th.sortable`):** Matched `Receipts.List.vue` (`doc-table`) pixel-for-pixel in `Table` view—flush full-width layout directly beneath the filter bar (no outer padded box), server-side sortable headers (`Receipt #`, `Date & Time`, `Order Type`, `Amount Paid`), inline aligned `<tfoot>` column totals, `View` / `Reprint` / red `PDF` action buttons wired to `ReceiptDetailsModal`, matching desktop/mobile table skeletons, and `rcp-mobile-card` cards below `768 px`.
- Verified via clean `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`807` modules transformed, `23.82s`).

### 6 Dec 2026 - Classic Table View Mode in Staff Sales & Receipts and Completed Job Ledgers (`StaffSalesDays.vue`, `CompletedJobLedgerDays.vue`, `LedgerViewDropdown.vue`)
- **`Table` Mode Parity (`StaffSalesDays.vue`, `StaffSalesSection.vue`, `LedgerViewDropdown.vue`, `CompletedJobLedgerDays.vue`, `testing.vue`):** Added `Table` (`viewMode = 'table'`) alongside `Grouped by day`, `Daily totals`, and `Calendar`. In Staff **Sales & receipts**, `Table` mirrors `/receipts` (`Receipts.List.vue`) using `PaymentStatusBadges`, `getOrderTypeBadge`, item previews, payment method badges, clickable rows, and quick `View` / `Reprint` actions wired to `ReceiptDetailsModal` (`autoPrintMode`), with `<StaffSalesReceiptRow>` mobile fallback (`< 768px`) and pagination preservation. Also added the classic multi-column `Table` mode to Completed Job Ledgers.
- Verified via clean `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`807` modules transformed, `23.87s`).

### 6 Dec 2026 - Click-to-View Receipt Details Modal in Staff Sales & Receipts (`StaffSalesSection.vue`, `StaffSalesDays.vue`, `StaffSalesReceiptRow.vue`)
- **In-Place Receipt Details & Reprint (`StaffSalesReceiptRow.vue`, `StaffSalesDays.vue`, `StaffSalesSection.vue`):** Extracted clickable `StaffSalesReceiptRow.vue` (reused in both `Receipt by receipt` and `Calendar` day drill-down) so clicking or pressing Enter on any receipt opens `ReceiptDetailsModal` (`SalesAPI.get(order.id)`) in place—supporting itemized inspection, payment verification (`Confirm` / `Flag`), thermal/A4/PDF reprint, and live toast notifications without navigating away from the staff profile.
- Verified via clean `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`807` modules transformed, `24.86s`).

### 6 Dec 2026 - Interactive Sales & Receipts Trend Card, Day Grouping & Calendar Schedule (`StaffSalesSection.vue`, `StaffSalesDays.vue`, `ScheduleMonthCalendar.vue`, `trendSeries.js`)
- **Meta-Style Clickable KPI Trend Card (`StaffSalesSection.vue`, `src/utils/trendSeries.js`):** Replaced static sales KPI cards with a unified clickable `.metric-pill-card` (centered solid-black `#000000` icons) and `TrendCompareChart` gliding smoothly between **Total sales** (default, with Cash/M-PESA split note), **Receipts handled**, **Items sold**, and **Discounts given** (plus **Payment checks / Needs manager check** status tile), backed by `GET /tenant/sales/orders?include_daily=1` (`meta.summary.daily`) and shared `buildTrendSeries()` Daily/Weekly bucketing.
- **Day-Grouped Receipts, Daily Totals & Shared Calendar Schedule (`StaffSalesDays.vue`, `ScheduleMonthCalendar.vue`):** Extracted `ScheduleMonthCalendar` and shared `LedgerViewDropdown` options (`Receipt by receipt`, `Daily totals`, `Calendar`) across `StaffSalesDays.vue` and `CompletedJobLedgerDays.vue`, with full-period `Daily totals` and `Calendar` scheduling plus click-to-inspect daily receipt drill-down (fetching filtered day receipts automatically when paginated) and a `/test-page` showcase card in `src/components/testing.vue`.
- Verified via clean `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`806` modules transformed, `25.38s`).

### 6 Dec 2026 - Meta-Style Monthly Schedule Calendar View for Job Ledgers (`CompletedJobLedgerDays.vue`, `LedgerViewDropdown.vue`)
- **Monthly Schedule Calendar & Shared `LedgerViewDropdown` (`src/pages/Staff/components/LedgerViewDropdown.vue`, `CompletedJobLedgerDays.vue`, `src/assets/css/custom.css` `.ledger-cal-*`):** Extracted `LedgerViewDropdown` (`Job by job` / `Daily totals` / `Calendar`) for reuse across both `StaffCommissionLedger.vue` and `ProviderServicesPanel.vue` (and updated `src/components/testing.vue`). The new `Calendar` view renders a 7-column Meta Business Suite–style monthly schedule aligned to the shop's configured `workSchedule.week_starts_on`, displaying per-day payout cards (`KES` commission + job count / services, responsive compact badge at `<= 560px`), month navigation (`Prev`, `Today`, `Next`), monthly active totals, and click-to-inspect itemized day breakdown right underneath.
- Verified via clean `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`803` modules transformed, `23.40s`).

### 6 Dec 2026 - Ledger Detail Filter (`Job by job` vs `Daily totals`) (`CompletedJobLedgerDays.vue`, `StaffCommissionLedger.vue`, `ProviderServicesPanel.vue`)
- **Sensible Ledger Breakdown Filter:** Added a `viewMode` filter (`Job by job` default for every service ticket inside each day box vs `Daily totals` for one combined daily summary row per day showing job count, qty, top services, branch, split count, daily sales, and daily commission) across `CompletedJobLedgerDays.vue`, `StaffCommissionLedger.vue`, `ProviderServicesPanel.vue` (`Earned commissions`), and the `/test-page` showcase (`src/components/testing.vue`). All search/service/branch/share/date filters apply dynamically in both modes.
- Verified via clean `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`802` modules transformed, `20.43s`).

### 6 Dec 2026 - Interactive Commission Profile Stat Line Graph (`CommissionActivityWidget.vue`, `Trend.Compare.chart.vue`)
- **Meta-Style Clickable KPI Trend Card (`CommissionActivityWidget.vue`, `src/assets/css/custom.css` `.metric-pill-card`):** Upgraded Section 2 on individual provider commission profiles into a unified clickable stat strip + Highcharts area/line graph (`TrendCompareChart`), keeping centered solid-black `#000000` icons while toggling smoothly between **Total commission** (default), **Customers served** (`metrics.customers_count`), **Services done**, and **Service sales** (plus **Active streak** with longest-streak subtitle). Automatically switches between **Daily** buckets (`<= 62` days) and **Weekly** buckets (`> 62` days, e.g. `All 365d`), preserves a single-day dot marker (`Trend.Compare.chart.vue`), and updates the showcase in `src/components/testing.vue`.
- Verified via clean `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`802` modules transformed, `20.86s`).

### 6 Dec 2026 - Completed Jobs Ledgers Grouped by Nairobi Day (`CompletedJobLedgerDays.vue`)
- **Logs-Style Day-Box Grouping (`src/pages/Staff/components/CompletedJobLedgerDays.vue`, `src/assets/css/custom.css` `.ledger-day-*`):** Extracted a shared `CompletedJobLedgerDays` component using `dayKey`, `dayLabel`, `timeOf`, and `longWhen` (`Africa/Nairobi`) plus `.activity-day` / `.activity-day-box` styling to group completed service job lines newest-first under day headers (`Today · Sun 6 Dec`, `Yesterday · Sat 5 Dec`, `Fri 4 Dec`) with per-day job count, sales value, and commission subtotals, plus responsive `@container` mobile collapse and matching loading skeletons.
- **Reused Across Staff Ledgers & Drawer + `/test-page`:** Wired `CompletedJobLedgerDays` into both `StaffCommissionLedger.vue` (retaining the summary totals strip and `card-footer`) and `ProviderServicesPanel.vue` (`Earned commissions` drawer tab), and added a showcase card on `/test-page` (`src/components/testing.vue`).
- Verified via clean `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`802` modules transformed, `20.39s`).

### 6 Dec 2026 - Commission Profile KPI Strip Icons & Date Filter (`CommissionActivityWidget.vue`, `StaffCommissionSection.vue`)
- **Centered Solid-Black KPI Icons (`CommissionActivityWidget.vue`, `src/assets/css/custom.css`):** Redesigned `.metric-pill-item` into a centered vertical stack featuring crisp `19px` solid-black (`#000000`) Remix icons (`ri:wallet-3-line`, `ri:bar-chart-2-line`, `ri:scissors-2-line`, `ri:fire-line`, `ri:flashlight-line`) above each stat value, matching centered skeleton placeholders, subtle `.is-refreshing` fade, and `Peak on ...` hover tooltips.
- **Pay-Cycle & Custom Date Range Filter (`StaffCommissionSection.vue`):** Mounted `DateRangePicker` (`:pay-cycle-mode="true"`) plus an `All 365d` reset control inside `.staff-dash-toolbar` alongside `Assign / update rate`, dynamically reloading `/tenant/reports/commissions/{workerRef}/activity` with `{ from, to }` query parameters (`60ms` debounce).
- Verified via clean `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`801` modules transformed, `18.43s`).

### 6 Dec 2026 - Actionable Staff & Team Triage Roster (`Staff.List.vue`)
- **`src/pages/Staff/Staff.List.vue`:** Upgraded `/staff` from a static roster into an operational triage screen powered by batched `roster_summary` and `meta.roster_triage` / `meta.roster_cycle` (backend #169, Owner & Managers only):
  - **1-Row Clickable Dynamic KPI Strip (`.card.mini-stats-wid.flat-card` + `.tone-chip`, Open Tabs Style & Position):** Positioned directly beneath `.page-tabs` (`All team`, `System logins`, `Service providers`) and computed live from the active tab + non-focus toolbar filters (`search`, `account type`, `role`, `status`, `Include staff with logins`). **`All team` & `System logins`** display **5** cards (`Needs attention`, `On shift now`, `No login 7+ days`, `Setup / docs needed`, `Active this cycle`, `row-cols-xl-5`); **`Service providers`** adapts to **4** provider-specific cards (`Needs attention`, `No services assigned`, `Missing ID / docs`, `Earning this cycle` with total jobs & KES commissions, `row-cols-xl-4`). Clicking any card filters the current tab's list in place (`allFocusFilter` / `staffFocusFilter` / `workerFocusFilter`) with active ring + filter chip.
  - **Un-cramped 6-Column Roster Table & `Focus` Filter:** Added a desktop & mobile **Focus** dropdown (`attention` / `on_shift` / `dormant` / `setup` / `active_cycle`), consolidated `Works at · Phone` onto Line 2 under `Person` alongside a live emerald shift dot on the avatar, replaced duplicated type/phone columns with sortable **Needs attention** (interactive deep-link pills routing directly to `/staff/:id?tab=shifts|sales|personal|access|activity` or `/staff/commissions/:workerId?tab=commissions|personal`, plus `All clear`) and **Duty & Cycle** (live till status + `last_activity_at` + 30d sales `receipts_count` / current-cycle commissions), and defaulted sort to **Attention priority** (`priority_score desc`) for Owners & Managers.
  - **Secondary Tab Parity & Mobile Cards:** Surfaced lightweight attention pill tags on `System logins` and `Service providers` rows and updated `375 px` mobile `.staff-card` items with clickable attention pills and cycle totals.
  - **Encrypted Staff & Commission Profile URL IDs (`OpaqueId`):** Updated [`router/index.js`](src/router/index.js) (`/staff/:id`), `src/pages/Staff/helpers/staffMeta.js` (`staffRef` / `workerRef`), `Staff.List.vue`, `Staff.Add.vue`, `Staff.Details.vue`, `Staff.CommissionProfile.vue`, `StaffHomeDashboard.vue`, `ProviderServicesDrawer.vue`, `AgreedCommissionsTab.vue`, `Commissions.List.vue`, and `searchMeta.js` to route and query profiles using tenant-bound AES-256 `encrypted_id` tokens (backend #170) instead of raw sequential integers or ULIDs.
- Verified via clean `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`801` modules transformed, `27.41s`).

### 6 Dec 2026 - Google Account–Style Personal Info Section (`StaffPersonalInfoSection.vue`)
- **`src/pages/Staff/components/StaffPersonalInfoSection.vue`, `StaffDocumentsCard.vue` & `src/assets/css/custom.css`:** Extracted a shared Personal info view replacing the inline forms in both staff (`/staff/:id`) and service provider (`/staff/commissions/:workerId`) profiles into **one unified `.flat-card.google-info-card`** separated by clean `#eef2f7` section borders: centered `68px` tinted icon + centered `Personal info` heading/subtitle (`.google-info-hero`), **Basic info** (`Profile picture`, `Name`, `Job role / Title`, `National ID / Passport no.`), **Contact & work info** (`Phone`, `Email`, `Works at` / `Assigned branch`) using `<div role="button" tabindex="0" class="google-info-row is-clickable">` rows with tinted `34px` `.google-info-label-icon` badges (`is-blue`, `is-indigo`, `is-amber`, `is-teal`, `is-emerald`, `is-violet`, `is-slate`) and `<FieldHelpTip>` `?` explainers beside each label and inside the `<Teleport to="body">` modal header, `.google-info-card { overflow: visible !important }` so popovers never clip, upgraded embedded `<StaffDocumentsCard embedded />` into a file-manager-style vault (multi-file drag-and-drop dropzone + queue with per-file category/note & thumbnail preview, full-width `42px` `.vault-toolbar` with `flex-grow-1` Search + uniform `#dbe2ea`-outlined `.vault-outline-btn` `Category` dropdown + `Grid | List` toggle + `Upload files`, unified soft `.vault-pill` / `.vault-file-preview-badge` / `.vault-file-ext-pill` borders, `.vault-file-preview` bottom divider & `.vault-card-footer`, `docSizeBytes` / `docMimeType` reading backend `size` / `mime` payload keys, safe inline delete confirm, and `<Teleport to="body">` authenticated PDF/image preview modal), focused single-field `<Teleport to="body">` Bootstrap modal edits (`window.bootstrap?.Modal`), and a matching structural `SkeletonLoader` (`loading && !record`).
- **`src/pages/Business/Business.Details.vue` & `src/assets/css/custom.css`:** Kept the top `tenant-head` summary header and horizontal `v-tab-ink` tabs intact while matching `StaffPersonalInfoSection.vue` across **Identity & Legal**, **Contact & Headquarters** (retaining the 2-column split: left `col-lg-7` `.contact-split-google` Google-row card with `contactChannelRows` + `addressRows` + wider `modal-lg` stacked Kenyan jurisdiction cascaders alongside the always-visible right `col-lg-5` **Branch Physical Location** map card), **Branding & Colors** (centered `88px` circular logo uploader with camera badge, `<FieldHelpTip>`, and `Change & crop / Remove` buttons inside `.google-info-hero`, above the 2-column split: left `col-lg-7` **Brand colors** Google-row card with `Primary brand color`, `Accent brand color`, uniform `40px` color/hex `input-group` + `Quick presets`, and **Curated theme pair** (`BRAND_THEME_PRESETS`) alongside the always-visible right `col-lg-5` **Live Document Header Preview** using `<ReportDocumentPreview>` with Designer & More layouts shortcuts), **Tabs & Credit Rules**, and **Work Week & Regional**: `.card.flat-card.mb-0.google-info-card` with centered `.google-info-hero` headers, `#eef2f7` `.google-info-section` dividers, 3-column click-to-edit `<div role="button" class="google-info-row.is-clickable">` rows (`label` with distinct semantic-tinted `.google-info-label-icon` badges + GitHub-style `<FieldHelpTip>` `?` explainers with `title`, `clue`, `text`, and `example` | `value + hint` | `chevron/camera/lock`, saving via a focused `<Teleport to="body">` Bootstrap modal `bizFieldModalEl` + `businessApi.update(...)` and `authStore.setSchedule()`), plus `<FieldHelpTip>` guides on Branch GPS pin, POS Thermal paper size, and M-Pesa Till/Paybill, Documents Studio card with Save footer, a plain static `VALID_TABS` array (avoiding setup TDZ), and a matching `.google-info-*` loading skeleton.
- **`src/utils/payCycles.js`, `src/stores/auth.js`, `src/components/DatePickers/datePicker.facebookstyle.vue`, `PayCycleQuickBar.vue`, `src/pages/Business/Business.Details.vue`, `src/pages/Reports/Commissions.List.vue`, `StaffCommissionLedger.vue`, `ProviderServicesPanel.vue` & `src/components/testing.vue`:** Implemented Phase 1 **Work Week & Commission Pay-Cycle Smart Default Dates**: added `normalizeSchedule`/`getWeekWindows`/`getPayCycleRanges`/`describeSchedule`, hydrated & synced `authStore.workSchedule` (`monday`/`sunday`/`saturday` start; `weekly`/`biweekly`/`monthly` cycles + cutoff/anchor) via `Business.Details.vue` (`#pay-cycle` in Localization & Regional tab with `<FieldHelpTip>`), updated `datePicker.facebookstyle.vue` to sync external props, apply business `weekStartsOn` to `This week` + new `Last week`, and support `:pay-cycle-mode`, added reusable `PayCycleQuickBar.vue` (+ `/test-page` card) pairing 1-click **Current cycle** / **Last completed cycle** pills with `DateRangePicker` and `/business?tab=locale#pay-cycle` shortcut, and updated `Commissions.List.vue`, `StaffCommissionLedger.vue`, and `ProviderServicesPanel.vue` to open on the current pay cycle while keeping 30-day baselines on Receipts/Shifts/Home charts.
- **`src/pages/Staff/Staff.Details.vue`, `Staff.CommissionProfile.vue`, `StaffHomeDashboard.vue`, `StaffCommissionLedger.vue`, `StaffLedgerExportModal.vue`, `CommissionHistoryFeed.vue`, `StaffSalesSection.vue`, `StaffShiftsSection.vue`, `src/pages/ActivityLog/ActivityLog.List.vue` & `src/pages/Sell/Receipts.List.vue`:** Replaced duplicated personal info form blocks with `<StaffPersonalInfoSection>` (passing `:loading`), added fallback structural skeletons for gated tabs while the initial `person`/`worker` record loads, unified **Completed jobs ledger**, **Sales & receipts**, and **Shifts & cash handling** into single `100vh` `.flat-card` containers with top `DateRangePicker` (+ **Download** on Ledger), a middle 4-card `.mini-stats-wid` KPI band (`font-size-20` values, Remix `ri:` circular badges, structural skeletons), and a table-level `42px` `.staff-dash-toolbar` search + PaySol `btn-light` icon/chevron dropdown filter bar placed directly **after the stats** (`Service` / `Branch` / `Share` on **Completed jobs ledger**; `Payment` / `Order Type` / **`Discount`** / `Status` + server `search` on **Sales & receipts**; `Branch` / `Variance` / `Status` on **Shifts & cash**), added **`Discount` (`discounted=1|0`) filtering** across both `StaffSalesSection.vue` and `Receipts.List.vue`, added **`<tfoot>` column totals rows** (`.simple-log-table > tfoot` and `.doc-table > tfoot`) across `StaffSalesSection.vue`, `StaffCommissionLedger.vue`, `StaffShiftsSection.vue`, and `Receipts.List.vue`, matched `42px` `.staff-dash-toolbar` heights across Search, filter dropdowns, and `DateRangePicker` buttons on `Staff.Details.vue` **Logs & activity** and `ActivityLog.List.vue`, plus matching PaySol `btn-light` dropdown filters & search bars on **Commission rate history**, **Documents vault**, and **Home → Notable events**, enforced `min-height: 100vh` across all right-column main card containers inside `.staff-side-sticky`, and added a unified PaySol **Download** modal (`StaffLedgerExportModal.vue` reusing `DocumentDesignerModal`, `printReportDocument`, `exportBankStyleExcel`, and `exportBankStyleCsv`) on `StaffCommissionLedger.vue`. Removed redundant per-page personal form state.
- Verified via `vite build` (`801` modules, `22.65s`) and backend `tests/Feature/Tenant` (**204 passed, 2,185 assertions**).

### 5 Dec 2026 - Adaptive Staff & Service Worker "Car Dashboard" (`Home`)
- **`src/api/staff.js` & `src/api/serviceWorkers.js`:** Added `overview(id, params)` targeting `GET /tenant/staff/{id}/overview` and `GET /tenant/service-workers/{id}/overview` (`days` `7|30|90`, optional `branch_id`).
- **`src/pages/Staff/components/StaffHomeDashboard.vue` & `src/assets/css/custom.css`:** Built the unified **"Car Dashboard"** `Home` view adapting automatically across **`login_only`**, **`commission_only`**, and **`hybrid`** staff/provider records:
  - Live duty status pill (`on_shift`, `active_jobs`, `invited`, `suspended`), persona tag, standard PaySol Facebook-style **`DateRangePicker`** (`from` / `to`), optional branch filter, and quick account/POS-login controls.
  - 4 clickable **"Needs a look"** flat neutral tiles in a single desktop row (`col-sm-6 col-xl-3`, `.attention-tile` with soft severity Remix `ri:` icon squares for cash drawer variance, unverified M-PESA/bank payments, voids/discounts, commission changes, or ID/docs completeness).
  - Interactive 5-stat **Speedometer** (`.staff-speedometer-strip` with Remix icons and prior-period `%` deltas), bordered chart frames (`.staff-dash-chart-box`) hosting Highcharts **`TrendCompareChart`** (`Selected Nd` vs dashed `Prior Nd`, plus Bootstrap `btn-group` `POS sales` / `Commission` toggle for hybrid staff) alongside horizontal progress bars for **Top 5 services** & **Payment channels**, Nairobi **time-of-day** & **day-of-week** cadence panels, clickable **Notable events & exceptions** `.simple-log-table` (`table-light` header, `When | Type | Event & details | Amount | Action`), and matching single-card structural `SkeletonLoader` placeholders.
- **`src/pages/Staff/Staff.Details.vue` & `src/pages/Staff/Staff.CommissionProfile.vue`:** Replaced the static `Home` blocks on both profiles with `<StaffHomeDashboard>` inside a `.staff-side-sticky` right wrapper (defaulting `/staff/commissions/:workerId` to `Home` via `?tab=` sync and routing deep-links on hybrid workers directly to `/staff/:id?tab=...`).
- Verified via `npx vite build` (`796` modules, `27.74s`) and backend `tests/Feature/Tenant` (**200 passed, 2,147 assertions**).

### 4 Dec 2026 - Google Account–Style Staff Left-Rail Navigation & Documents Vault
- **`assets/css/custom.css` & `pages/Staff/components/StaffLeftNavCard.vue`:** Added `.staff-profile-banner`, `.staff-profile-avatar-wrap`, `.staff-side-nav` (vertical sticky navigation on desktop, scrollbar-free horizontal pill tabs on `< 992px` mobile), and promoted `.metric-pill-strip` / `.metric-pill-*` to global CSS. Extracted `StaffLeftNavCard.vue` with compact banner, white-backed photo/initials cropper avatar, name, 1-line subtitle, status badge, and vertical navigation items.
- **`pages/Staff/components/StaffCommissionSection.vue` & `StaffDocumentsCard.vue`:** Extracted reusable `StaffCommissionSection.vue` (`showHero` prop, `CommissionActivityWidget` + `Completed jobs ledger` + `Commission change history`) and `StaffDocumentsCard.vue` (private National ID, KRA PIN, contract, and certificate uploads, blob downloads, and deletes via `ServiceWorkersAPI`).
- **`pages/Staff/components/StaffCommissionLedger.vue`, `StaffCommissionSection.vue`, `StaffShiftsSection.vue`, `StaffSalesSection.vue`, `Staff.Details.vue` & `Staff.CommissionProfile.vue`:** Removed bulky status cards, fact boxes, and contact lists from the left sidebar; unified both login staff (`/staff/:id`) and service providers (`/staff/commissions/:workerId`) into the Google Account–style 9-item left-rail layout always showing **Home**, **Personal info & docs**, **Services & commissions**, **Completed jobs ledger** (dedicated `StaffCommissionLedger.vue`), **Commission history** (dedicated `CommissionHistoryFeed.vue` audit table), **Shifts & cash** (floats, shift sales & cash variances via `GET /tenant/shifts?user_id=`), **Sales & receipts** (receipts, discounts, voids & flagged payments via `GET /tenant/sales/orders?cashier_id=`), **Logs & activity**, and **Role & security** (with alias support for `?tab=services|commission-ledger|ledger|commission-history|history|shifts|sales|activity|access` and `?do=edit`, wrapping pills under `< 992px` in `custom.css`, and `col-lg-4 col-xl-3` rail sizing).
- **Representative Loading Skeletons (`StaffLeftNavCard.vue`, `Staff.Details.vue`, `Staff.CommissionProfile.vue`, `CommissionActivityWidget.vue`, `StaffCommissionSection.vue`, `StaffShiftsSection.vue`, `StaffSalesSection.vue`, `CommissionHistoryFeed.vue`):** Replaced single-block placeholders with full structural skeletons mirroring the compact left avatar + 7 nav items, status banner, horizontal 4/5-column `.metric-pill-strip`, 2-up showcase service cards, 52×7 dot-matrix + month-axis row, Highcharts horizontal bar chart, and `.simple-log-table` columns/rows.
- Verified via `vite build` (`794` modules, `25.72s`) and backend `tests/Feature/Tenant` (**196 passed, 2,098 assertions**).

### 4 Dec 2026 - Commission Profile Centering, Flat Cards, Weekly/Daily Dot Hovers & Top 5 Highcharts Bar
- **`assets/css/custom.css`:** Defined `.flat-card` (`box-shadow: none !important; border: 1px solid #e6e9ef !important`) so Skote `.card` drop shadows never show on flat border-only cards, and added `.simple-log-table` edge-to-edge header/cell dividers.
- **`components/Charts/Distribution.Bar.chart.vue`:** Added reusable Highcharts horizontal bar chart (`chart.type = 'bar'`) displaying **Top 5 services + Others (`Others (N)`)** with `%` share + KES data labels, white flat tooltip with pure black `#000000` title, `ResizeObserver` reflow, and spacing/tick rules (`tickPixelInterval: 85`, `maxPadding: 0.18`) so axis labels never ellipsize on desktop or mobile.
- **`pages/Staff/components/CommissionActivityWidget.vue` & `components/testing.vue`:** Unified the hero, 5-stat pill strip, **Agreed services & cuts** (`44px` `image_url` thumbnails, icon fallback, mobile button wrap), **Commission activity** (identical daily intensity dot scale in **Daily** and **Weekly**; hovering **Weekly** selects the full column via `.is-col-selected` while **Daily** highlights single dots; white flat `.activity-hover-label` with pure black `#000000` title), and **Top services** (`DistributionBarChart`) inside a `730px` centered widget (`780px` shell). Updated `/test-page` demo data with 7 services to showcase Top 5 + `Others (2)`.
- **`pages/Staff/Staff.CommissionProfile.vue` & `pages/Staff/components/CommissionHistoryFeed.vue`:** Aligned **Completed jobs ledger** and **Commission change history** (`variant="table"`) inside the same `780px` `.flat-card` centered shell with shadow-free edge-to-edge `.simple-log-table` tables matching the user logs table style.
- Verified via `vite build` (`790` modules, `30.42s`) and live Playwright QA across `/staff/commissions/:workerId` and `/test-page` (`1366x800` & `375x812`, `0` console errors, `0` failed API calls).

### 3 Dec 2026 (late night) - Dropdown & `SelectSearchBox` Global Fix
- **`pages/Products/components/BulkLabelsModal.vue` & `ProductActionModals.vue`:** Removed duplicate ESM `import * as bootstrap from 'bootstrap'` (which conflicted with the global `/libs/bootstrap/js/bootstrap.bundle.min.js` document listener and caused `[data-bs-toggle="dropdown"]` clicks to open-and-close immediately across the app after opening `/products`) and switched modal calls to `window.bootstrap?.Modal`.
- **`components/SelectSearchBox.vue` & `assets/css/custom.css`:** Fixed `vue3-select-component` props (`:is-disabled`, `:classes` for `inputClass`), added root `.ps-select` `--vs-menu-z-index: 1065`, suppressed the `mousedown`+`click` double-toggle on closed inputs/placeholders/values via `.ps-select[data-state="closed"] :deep(...)`, and lifted `.table-responsive:has(.vue-select[data-state="open"])` `overflow` so inline table selects never clip.
- **`pages/Products/Products.List.vue` & `pages/Staff/Staff.List.vue`:** Added `.dropdown` wrapper classes, `aria-expanded="false"`, and `data-bs-auto-close="outside"` on **System logins → Columns** checkboxes.
- Verified via `vite build` (`788` modules, `15.85s`) and live Playwright QA across `/products`, `/staff`, `/staff/commissions/:workerId`, `/reports/commissions`, and `/test-page` (`1366x800` & `375x812`, `0` console errors, `0` failed API calls).

### 3 Dec 2026 (late night) - Agreed Commissions Overview, Reusable Rate Components, History & Staff Commission Profile
- **`pages/Staff/helpers/commissionMeta.js`, `CommissionRateFields.vue`, `CommissionRateEditorModal.vue`, `CommissionHistoryFeed.vue`:** Extracted reusable role-guarded (`owner`/`manager` only) components for editing/assigning/resetting agreed service commissions with live KES payout previews and optional audit change notes, plus a paginated commission rate change history timeline (`Rate history` tab on `ProviderServicesPanel.vue`).
- **`pages/Staff/components/AgreedCommissionsTab.vue`, `Staff.List.vue`, `nav/searchDestinations.js`:** Added the role-gated 4th **`Services & commissions`** (`?tab=commissions`) overview tab on `/staff` with **Rates**, **Matrix**, and **Change log** views, filtering by **Service**, **Job role** (`Barber`, etc.), **System access role**, **Rate type**, and **Include unassigned staff**.
- **`pages/Staff/components/CommissionActivityWidget.vue`, `Staff.CommissionProfile.vue`, `router/index.js`, `components/testing.vue`:** Added the profile-style **Staff Commission Profile** (`/staff/commissions/:workerId`, linked from `/staff`, `ProviderServicesDrawer`, `Staff.Details.vue`, and `/reports/commissions`) featuring the centered hero, 5-stat rounded pill strip (`Total commission`, `Peak day`, `Services done`, `Longest streak`, `Current streak`), **Agreed services & cuts** showcase, **`Daily | Weekly | Cumulative`** dot-matrix commission chart, **Top services**, and full job/rate traceability tabs, plus `/test-page` reference cards (`CommissionRateFields`, `CommissionRateEditorModal`, `CommissionActivityWidget`).

### 3 Dec 2026 (late night) - Individual Services & Commissions Drawer, Staff Tab & Reports › Commissions Hub
- **`api/commissions.js`, `pages/Staff/components/ProviderServicesPanel.vue`, `ProviderServicesDrawer.vue`:** Built the shared two-tab individual Services & Commissions view (`Services & rates` showing shelf price, commission cut, Custom vs Default badge, and inline `Edit services & rates` editor via `PATCH /tenant/service-workers/{id}`; plus `Earned commissions` with `DateRangePicker`, 3 KPI cards, and itemized order/share ledger via `GET /tenant/reports/commissions/{workerId}`). Supports enabling login-only staff as providers inline.
- **`pages/Staff/Staff.List.vue` & `Staff.Details.vue`:** Wired `ProviderServicesDrawer` on row clicks and `...` menus across all three tabs (`All team`, `System logins`, `Service providers`), and added the `Services & commissions` (`?tab=services`) tab on `/staff/:id`.
- **`pages/Reports/Commissions.List.vue`, `router/index.js`, `nav/manageMenu.js`, `nav/searchDestinations.js`:** Added **Reports › Commissions** (`/reports/commissions`) with top KPI cards (`Total commission owed`, `Service sales value`, `Services completed`, `Top earner`), `DateRangePicker`, `Job role` (`Barber`, etc.), `Branch`, `Include providers with 0 jobs` toggle, sortable summary table + `375 px` mobile cards, CSV export, slide-over breakdown drawer, sidebar menu entry, and Universal Search destination.

### 3 Dec 2026 (late night) - Team & Users Role Filter (`Barber`, Job Titles + Access Roles)
- **`pages/Staff/helpers/staffMeta.js`, `Staff.List.vue`, `Staff.Add.vue`, `Staff.Details.vue`, `api/staff.js`:** Extended the **Role** filter dropdown across all three tabs (**All team**, **System logins**, and **Service providers**) on both desktop and mobile (`375 px`) so owners/managers can filter by specific job roles (e.g. `Barber`, `Hairstylist`, `Chef`, built dynamically from `meta.job_titles` and roster `job_title` values) as well as system access roles (`Owner`, `Manager`, `Cashier`, `Waiter`, `No login (Provider)`). Displayed `job_title` inline in the **Role** columns, updated the **System logins** tab to pass `job_title` and match `job_title` on search, shared `JOB_TITLES` / `buildJobTitleOptions()` in `staffMeta.js`, and added editable **Job role / Title** input to `Staff.Details.vue` (`Role & access` tab).
- Verified via `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`832` modules, `12.01s`).

### 3 Dec 2026 (late night) - Dynamic Platform Branding & Admin-Uploaded Logos
- **`api/branding.js` & `stores/platformBranding.js`:** Added `BrandingAPI.get()` (`GET /api/v1/branding`) and Pinia `usePlatformBrandingStore` with stale-while-revalidate `localStorage` caching (`psPlatformBranding`), broken-image runtime fallback (`markBroken`), and live `<link rel="icon">` updates so `PaySol.Tenant` dynamically renders the logos (`logo`, `logo_inverse`, `logo_mono`, `mark`, `mark_inverse`, `favicon`) and usage rules uploaded from the Admin Console (`Paysol.Admin` → *Settings › Logo Assets*).
- **`main.js`, `layouts/Header.vue`, `layouts/Sidebar.vue`, `pages/Authentication/Auth.Header.vue`, `components/Documents/DocumentDesignerModal.vue`, `utils/documentPrint.js`, `pages/Products/Products.Add.vue`, `pages/ErrorPages/*.vue`, `assets/css/custom.css`:** Replaced hardcoded `paysol-logo*`, `paysol-mark.png`, and legacy `"cs payments"` `color-log0.svg` image sources across the desktop light/dark/collapsed sidebar header, mobile `.phone-logo` (switched to the compact uploaded square mark and fixed `375 px` header spacing so icons/shift pill never overlap), login/activation/business-picker auth header, Document Designer & print footers, `Products.Add.vue`, and 403/404/offline error screens. Refined the sidebar business card (`Sidebar.vue` & `custom.css`) with a compact `13 px` business title, reduced `1 px` title-to-location gap, dynamic active branch location (`authStore.activeBranch`), and tier-styled `.sidebar-plan-badge` pill across both dark and light sidebar themes.
- Verified via `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`832` modules, `16.10s`) and live Playwright QA (`1366x800` dark/light/collapsed sidebar + branch switch + plan badge + `/login` + favicon + `375x812` mobile `.phone-logo` with `0` overlap, `0` console errors, `0` failed API/asset requests).

### 3 Dec 2026 (late night) - Unified All Team Directory (Users + Service Providers), Contrast & Lifecycle Fixes
- **`pages/Staff/Staff.List.vue` & `pages/Staff/components/StaffAction.modal.vue`:** Rebuilt `/staff` with a default **All team** tab joining `StaffAPI.list({ per_page: 100 })` and `ServiceWorkersAPI.list()` so owners/managers see a clear distinction between **`User · Has login`** accounts, dual-role staff, and **`Service provider`** + **`No login`** workers. Added uniform desktop & mobile **`Account type`**, **`Role`**, and **`Status`** dropdown filters + active chips (`pickAllFilter`, `pickStaffType`, `pickWorkerFilter` auto-closing on pick), `Account type` filtering + `displayedStaff` on **System logins**, and placed **Include staff with logins** (`#showLoginWorkers` checkbox) cleanly on the **Showing X service providers** totals row alongside the new `Account & Role` column on **Service providers** (`min-width: 0` keeping mobile Refresh/Search/Filter on a single row with zero viewport clipping). Wired confirmed **Deactivate / Reactivate** flows for both login accounts (`StaffAPI`) and service providers (`ServiceWorkersAPI`), replaced `bg-soft-secondary text-secondary` with `bg-secondary bg-soft text-dark`, and added defensive `hidden.bs.modal` backdrop cleanup in `StaffAction.modal.vue`.
- **`nav/searchDestinations.js`:** Added `System Logins` (`/staff?tab=staff`), `Service Providers` (`/staff?tab=workers`), and `Add Service Provider` (`/staff/add?mode=worker`) destinations plus `users`, `service providers`, `no login`, and `deactivated` keywords to Universal Search (`Ctrl+K`).
- Verified via `npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir` (`832` modules, `16.60s`) and live Playwright QA (`1366x800` & `375x812`: 3-tab `Account type`/`Role`/`Status` filters, totals-row `#showLoginWorkers` sync, mobile filter dropdown containment, account & provider deactivate/reactivate cycles, Universal Search, `0` console errors, `0` failed API calls).

### 3 Dec 2026 (late night) - Products & Prices Row & Details Actions Menu
- **`components/Data-tools/RowActionsMenu.vue` & `pages/Staff/Staff.List.vue`:** Extracted shared teleported context dropdown (`RowActionsMenu.vue`) overriding Skote `.dropdown-menu.show { top: 100% !important }` so table/mobile-card `...` action menus work reliably inside `@click.stop` cells and `.table-responsive` containers. Updated `Staff.List.vue` (desktop rows + `375 px` mobile cards) and `ProductActionsDropdown.vue` to reuse `RowActionsMenu.vue`.
- **`pages/Products/components/ProductActionsDropdown.vue`, `ProductActionModals.vue`, `BulkLabelsModal.vue`, `Products.List.vue`, `Products.Details.vue`, `api/products.js`, `nav/searchDestinations.js`:** Added a Staff-style context actions column (**Actions**, compact `View` + `Edit` buttons plus `bx-dots-horizontal-rounded` context trigger with teleported fixed dropdown menu) to every desktop row and `375 px` mobile card on **Products & Prices**, plus matching header **Actions** and `?tab=details|insights|stock|history` / `?discount=1` deep linking on **Product Details** (`/products/:id`), and **Bulk Print Barcode Labels** (`Labels` header button / `?labels=1`, row checkboxes + `SelectionActionsBar`, `BulkLabelsModal.vue` with category/search/barcode/pack filters, branch pricing, `50x30` / `38x25` / `A4-24`, `1..50` copies -> `POST /products/labels` PDF):
  - **View & Analyze:** `View details`, `View insights`, `Stock movement`, and `History` tabs.
  - **Edit & Stock Tools:** `Edit product`, `Adjust stock` (`/stock/adjust?product_id=...` pre-opening `StockAdjustModal`), `Receive delivery` (`/stock?action=receive&product_id=...` pre-selecting the item), `Discount rules`, `Print price label` (`POST /products/labels` PDF modal for `50x30`, `38x25`, and `A4-24`), `Show family sizes`, and `Copy barcode`.
  - **Lifecycle:** Confirmation modal for `Deactivate (Stop selling)` / `Activate (Start selling)` (`PATCH /products/{id}`) and `Delete product` (`DELETE /products/{id}`, handling `409` recipe confirmations and offering 1-click deactivation when protected by existing sales/stock/tab history).

### 3 Dec 2026 (night) - VAT-Inclusive Shelf Pricing, Upgraded Provider Tags & Sidebar Mode Toggle
- **`stores/cart.js`, `Counter.vue`, `SellingAside.vue`, `PaymentModal.vue`, `selling.aside.vue`, `ReceiptModal.vue`, `ReceiptDetailsModal.vue`:** Switched POS cart, tab balance due, checkout drawers, and receipts to **VAT-inclusive** totals (VAT is extracted inside the line payable price via `rate / (100 + rate)` rather than added on top of `totalAmount` / `effectiveTotal`), and updated tax lines across POS summary and receipts to **`VAT (Incl.)`**.
- **Provider Pill Tags (`Counter.vue`, `ServiceProviderModal.vue`, `utils/tabAging.js`):** Styled cart and product provider pills using `PRODUCT_TAG_TONES` / `productTagStyle` (`PRODUCT_TAG_TONES.blue` / `.amber`), added mini circular profile-photo/initials avatars + edit indicator (`ri:pencil-line`) inside cart provider tags and `Selected:` chips, and kept unlinked login `[Staff]` rows disabled with their disclaimer across all roles (`Quick Add Provider` gated via `authStore.role`).
- **Sidebar Light / Dark Mode Toggle (`utils/sidebarTheme.js`, `layouts/Sidebar.vue`, `assets/css/custom.css`, `main.js`):** Added a persistent (`psSidebarTheme`) `Light` / `Dark` segmented toggle pinned at the bottom of `.vertical-menu` (with compact icon mode when collapsed), swapping `body[data-sidebar]` cleanly across `.navbar-brand-box` (`.logo-dark` / `.logo-light`), `.sidebar-business-wrapper`, menu items, and active highlights. Applied matching toggle to `Paysol.Admin` (`psAdminSidebarTheme`).

### 3 Dec 2026 (evening) - Counter Service Provider Picker, Multi-Provider Family Cart Lines & Avatar Support
- **`pages/Sell/components/ServiceProviderModal.vue`, `stores/cart.js`, `utils/tabAging.js`, `api/serviceWorkers.js`:** Added searchable service provider assignment modal automatically triggered on `/sell` when clicking any `needs_provider: true` service (with pre-checkout guard for unassigned service lines and clickable provider pills on cart rows). Supports **By Person (1 or Group)** quantity allocation across one or multiple providers in a single sale (generating separate `line_key`-identified cart lines per provider-set while summing card quantity badges) and **Split 1 Service** equal or custom `%` share splitting. Styled with standard `.page-tabs` + `v-tab-ink` underline tabs, standard `.search-box`, owner/manager **Quick Add Provider**, and `profile_photo_url` photo / initials avatars.
- **`pages/Sell/Counter.vue`, `pages/Sell/components/SellingAside.vue`, `pages/Sell/components/SaveTabAside.vue`:** Updated cart mutations, `ItemDiscountModal` targeting, and tab loading (`loadTab` / `loadMultipleTabs` / `groupTabItems`) to key by `line_key || id`, display `Service` instead of `Out of stock` on service cards, and forward `providers[]` across `POST /sales/orders`, `POST /tabs`, and `POST /tabs/{id}/items`. Verified via clean `vite build` (`15.76s`) and live Playwright QA (`Hair Cut Adults`, multi-provider + split checkout -> `201 Created` `ORD-20261203-0003`, `0` console errors).

### 3 Dec 2026 - Counter Checkout VAT, Catalogue & Discount Sync + Staff Navigation Standard
- **`stores/cart.js`, `api/products.js`, `api/sales.js`, `pages/Sell/Counter.vue`, `pages/Sell/components/SellingAside.vue`:** Resolved the `"Payment allocations do not cover the remaining balance payable."` checkout failure caused by `cart.js` reading missing `product.tax_rate` instead of `vat_type` (`standard_16` = 16%). Added `resolveProductTaxRate` + pro-rata bill-discount VAT rounding matching `SalesOrderService`, wired `Counter.vue` onto `GET /counter/catalogue` (`productsApi.counterCatalogue`), wired `SellingAside.vue` onto `POST /pricing/quote` (`salesApi.quote`) on drawer open, and forwarded `pack_id`, line discount metadata (`discount_type`, `discount_value`, `discount_reason`, `discount_approval_token`), and bill discount params on `POST /sales/orders`.
- **`pages/Staff/` (`Staff.List.vue`, `Staff.Add.vue`, `Staff.Details.vue`):** Standardized `Home › People › Staff` breadcrumbs across `/staff`, `/staff/add`, and `/staff/:id`; added `.page-tabs` (`mb-3`) spacing and `ri:user-add-line` icon on `/staff`; and converted `Staff.Details.vue` from Skote `.nav-tabs-custom card-header-tabs` (`#556ee62e` active highlight box) to `.flat-card` with standard `.page-tabs` + `v-tab-ink` sliding underline and Remix outline/filled icons (`Activity log` | `Role & access`). Verified via clean `vite build` and live Playwright QA.

### 1 Dec 2026 (evening) - Products & Prices Export Modal, Header-Pegged Price List, Advert Menus & Paper Size Selector
- **Why:** Kelvin requested an Export / Download workflow on Products & Prices supporting Price Lists/Menus in PDF, Excel, and CSV, a generic Price List pegged to the saved Document Header design, extra custom Menu/Advert poster designs (including a diagonal photo showcase), flexible include/exclude filtering, and a Paper Size selector.
- **`api/products.js` (`exportCatalogue`):** Wired `GET /tenant/products/export` supporting `mode=menu|price_list`, `branch_id`, types, category includes/excludes, hand-picked/excluded `product_ids`, stock/tot/branch-override filters, sorting, and grouping.
- **Paper Size + Header-Pegged Price List + Advert Menu Layouts (`utils/documentPalettes.js`, `components/Reports/ReportDocumentPreview.vue`, `utils/documentPrint.js`, `components/Documents/DocumentDesignerModal.vue`):**
  - Added `PAPER_SIZES` (`A4`, `A5`, `A3`, `Letter`, `1:1 Square Post`, `9:16 Status / Story`) and orientation support to both the Design Studio canvas/thumbnails and `@page` print CSS.
  - Added 6 `MENU_LAYOUTS`: `corporate_table` (generic **Header-Pegged Price List** inheriting the active corporate header design), `classic_dotted`, `two_column_menu`, `compact_board`, `diagonal_showcase` (full-bleed diagonal colour advert poster with alternating circular product photos), and `promo_photo_grid` (advert photo cards).
  - Updated `DocumentDesignerModal` when `menuMode` is active to expose the Paper Size selector, Menu & Advert layouts alongside the 7 corporate header styles, Menu content toggles (descriptions, pack/tot prices, photos, VAT note), and persist `menu_*` defaults via `PATCH /tenant/business`.
- **`pages/Products/components/ProductsExportModal.vue` & `Products.List.vue`:** Added top **Export** button (`?export=1` deep link + Universal Search entry `Export Price List & Menu` in `src/nav/searchDestinations.js`) opening the modal with Customer Menu vs Management Price List presets, PDF/Excel/CSV export (`documentSpreadsheet.js`), branch pricing/stock scope, multi-category & specific-product include/exclude pickers, and cost-visibility-gated columns.
- **Verified:** Production `vite build` passes cleanly with zero errors. Browser check pending.

### 1 Dec 2026 - Product details polish, catalogue family auto-map, form-safety pattern, Edit-product mode
- **Why:** a run of Kelvin requests on the product details and add/edit screens.
- **Product details (`pages/Products/Products.Details.vue`):**
  - **Skeleton loader fixed.** It used an unsupported `type="image"` and multi-line `type="text"` with a per-line height as the whole-block height, so the box clipped and 3–5 lines collapsed into one bar (detail cards, description, heatmap, ledger looked empty). Rebuilt as predictable stacked bars shaped like the page (hero, stat strip, tabs, 3 detail cards, heatmap block, ledger rows).
  - **Change photo.** A hover "Change photo" overlay on the main image plus a "Change photo" button (replaces the primary via `POST /products/{id}/image`); "Add more" appends extra images; the stage shows "Add a photo" when empty.
  - **Day-by-day styling.** Outlined buttons throughout (ledger 7/30/90 now `btn-white border` like the Insights/Stock-movement toggles; page-head "Adjust stock" outlined); drop shadows removed on the Day-by-day controls; the `DateRangePicker` restyled (`:deep(.fb-date-btn)`, incl. dropping its hardcoded `min-height:40px`) to match the small outlined buttons and share their height on one row.
- **Add product — catalogue family auto-map (`Products.Add.vue`):** the catalogue `group_key` is now carried on the form and sent to `/product-families/suggest`, so a re-ask stays as strong as the lookup's match (it no longer gets nulled out by a name-only refresh). A family that comes from the catalogue is **pulled in automatically** — an existing family it joins, or a catalogue-defined family even on its first size — shown as "Mapped to the X family" with Remove, instead of a "Start a family?" question. Only a hand-typed, non-catalogue guess still asks. (Finding: catalogue family match depends on each catalogue row having a `group_key`; size-of-one groups like each Jinro soju flavour correctly map to a family of one.)
- **Form-safety pattern (reusable) + wired into `Products.Add.vue`:**
  - `composables/useUnsavedGuard.js` — warn before leaving a page with unsaved work (`onBeforeRouteLeave` + `beforeunload`), same pattern as the Counter/cart. Arms only once the form is open and changed; disarms after a save.
  - `composables/useFieldFocus.js` — on a failed save (and a server 422), scroll to + focus + flash the first invalid field; self-injects its flash CSS.
  - `components/guards/SaveReviewConfirm.vue` — a save-time review modal: a **preview of what was keyed in** plus a gentle **"worth adding"** list of empty-but-useful fields (with why + a jump), "Save anyway" / "Add these first". Informative, once per save, never blocking.
  - `components/guards/UnsavedChangesConfirm.vue` (existing) reused for the leave prompt.
- **Edit product mode (`Products.Add.vue`):** the details page "Edit product" opens `/products/add?edit=<id>`, which the Add page previously ignored (opened blank). Now it loads the product, prefills the form, skips the barcode step, shows "Edit Product" + Cancel/"Save changes", and **PATCHes** via `ProductsAPI.update` back to `/products/:id`. Create-only bits (opening stock, barcode generation, catalogue proposal, family-create) are stripped on edit. **Goods/service/supply edit fully;** bundles/recipes edit the basic fields only and **never touch their items** (component UI not reconstructed yet — `components` omitted from the PATCH so nothing is wiped).
- **Verified:** `vite build` passes clean for every change. Browser pass still pending (preview sign-in couldn't be automated this session).
- **Finding (not a frontend bug):** the stock-movement **APIs are complete and tested** (`stock-calendar` route, `DailyStockSnapshotService`, `ProductMetricsService`, scheduled `stock:snapshot-day` + `products:compute-metrics`, `ProductDetailsMetricsTest`), but `product_stock_daily` is **empty** on the dev box because the Laravel scheduler (cron → `schedule:run`) isn't wired there — so `/stock-calendar` only returns the live "today" tail and the heatmap/history are blank until the snapshot runs.
- **Still to do:** extend the unsaved-guard/field-focus/save-review pattern to `Staff.Add.vue`; bundle/recipe item editing in edit mode; run/backfill `stock:snapshot-day` to populate history + wire the scheduler per environment.

### 2 Dec 2026 - Staff save fixes, Service Providers tab, sticky rich summary, plan icons & profile photos
- **Why:** Saving a login-less service worker redirected to `/staff?added=1` with no toast and no list view showing `service_workers`, `Staff.Add.vue` swallowed off-screen or non-mapped `422` validation errors, capped plans lacked an upgrade comparison modal, `.staff-add-summary` failed to stick under Skote's `.main-content`, and Staff had no cropped profile-picture upload.
- **`pages/Staff/Staff.Add.vue`:**
  - Added circular **Profile Picture** uploader using `ImageUploader.vue` (`1:1` cropper + `.profile-pic-cont` / `.profile-pic-btn` pattern from `User.Add.vue`), uploading via `POST /tenant/staff/{id}/photo` & `POST /tenant/service-workers/{id}/photo` with live avatar preview in the summary.
  - Replaced the small `canSignIn` switch with a visual 2-card selector (**System login staff** vs **Service provider only · Unlimited**) + standalone **`.plan-icon`** on the left of the live seat meter (`meta.seat_usage`), `?mode=worker` pre-selection, inline `invalid-feedback` on all fields, error summary banner + auto-scroll, partial-save protection, flat border-only cards/dropdowns (zero drop shadows), commission-tracking copy in Section 3 (*"Track commissions on services they offer?"*), **Staff documents** in Section 4 with populated document rows above a centered bottom **Add another document** drop bar, explicit **Replace** / **Remove** row buttons, thumbnails/PDF tiles, `doc_type` select, optional `label` note, and a **sticky rich Live Summary** (`overflow-x: clip` on `.main-content` so `.staff-add-summary` pins at `top: 86px`, displaying readiness status, contact/branches, seat impact, itemized commission tracking, and private docs).
  - Wired `422 user_limit_reached` and "Compare plans" to open `StaffPlanUpgradeModal.vue`.
- **`pages/Staff/components/StaffPlanUpgradeModal.vue` (new):** Flat border-only upgrade comparison modal built from `seat_usage.plans` with standalone `.plan-icon` tiles per plan (`next_plan` marked `Recommended`), email/copy upgrade request actions (`support@paysol.co.ke`), and one-click **"Add without login"** fallback keeping form inputs intact.
- **`pages/Staff/Staff.List.vue` & `pages/Staff/Staff.Details.vue`:** Added `v-tab-ink` tabs (**System logins** vs **Service providers** backed by `GET/PATCH/DELETE /tenant/service-workers`), header plan icon & seat-quota pill, capped-plan upgrade banner, `?added=1` toast consumption, and `profile_photo_url` avatar rendering + live cropper photo updates on `/staff/:id`.
- **Verified:** Production `vite build` passes clean (`11.63s`, `Staff.Add` 37.85 kB, `Staff.List` 34.02 kB, `Staff.Details` 29.45 kB) + live browser passes (`0` console errors, single-click save, sticky summary `y = 86`, `375px` mobile check).

### 30 Nov 2026 (evening) - "Add a person" page: staff/workers, services + commissions, identity & documents
- **Why:** Kelvin: "work on the staff especially the staff who should be linked to services and the related commissions" → "lets have a page dedicated for adding staff members, then we select service and dictate how much commission they get from there"; then "Include capability to attach documents such as the ID number and also the role of the individual." Design is `claude/30-staff-services-commissions.md`.
- **`pages/Staff/Staff.Add.vue` (rewritten) → "Add a person".** One page for both a **staff login** and a **login-less worker**:
  - **Who** - name, phone, email, **ID number** (private, owner/manager-only hint), **role/title** (their job: Barber, Car washer… with a datalist), separate from the sign-in role.
  - **Can they sign in?** toggle - on = sign-in role (`RolePicker`) + branch scope (`BranchScopePicker`) + optional counter PIN (the old login flow, kept); off = a login-less **worker** with a home-branch select.
  - **Do they perform services?** toggle - a lazily-loaded services picker (search; each row shows the service's **default commission**; an **Override** control sets a per-person rate: **KSh / %** + value + **Without/With VAT**). The screen sends choices only; the server computes commission.
  - **Documents** - multi-file upload, a **type** per file (ID copy / KRA PIN / contract / certificate / other), PNG·JPG·WebP·PDF ≤ 5 MB, private lock hint.
  - Right-hand **Summary** with a live active / invited / worker note.
- **Save orchestration:** login person → `POST /tenant/staff` (+ `id_number`, `job_title`); if they perform services → `POST /tenant/service-workers { user_id, branch_id, services:[{product_id, commission?}] }`; then each document → `POST /tenant/staff/{id}/documents`. Login-less worker → `POST /tenant/service-workers { name, phone, id_number, job_title, branch_id, services:[…] }` then `POST /tenant/service-workers/{id}/documents`. Endpoints not yet shipped (the `services[]` assignment and the document routes) are caught as 404/405 and surfaced with a `?pending=` note - the person is still created.
- **`api/serviceWorkers.js` (new):** service-worker CRUD + `pick-list` + staff/worker document `upload`/`list`/`download`/`delete` (documented with the private-PII stance). Services list comes from `ProductsAPI.list({ type: 'service' })`, filtered to `type === 'service'` client-side.
- **Verified:** production `vite build` passes clean (`Staff.Add` chunk ~24.8 kB, no errors). Browser pass pending (preview sign-in couldn't be automated this session).
- **Still for Antigravity (`claude/30 §5`):** `service_worker_services` table + `services[]` on service-worker store/update; sale-time commission precedence (worker↔service → product-per-worker → product default); `id_number`/`job_title` on the staff person **and** `service_workers`; a `staff_documents` table + private upload/list/download/delete (owner/manager, logged, 5 MB, png/jpg/webp/pdf); QA `docs/qa/2026-11-30-staff-services.md` (SS-01…15); Postman + README tables.

### 30 Nov 2026 (afternoon) - Product details page, Logs-style History, image upload, 3-column details + per-branch graph
- **Why:** Kelvin: "I should do a details page instead of a pop up … some many details will be missed." Then (after the metrics APIs shipped): make the History tab the agreed Logs look; enable adding/changing the image; make the details card three columns with a graph of quantity per branch; the product metrics APIs are now live.
- **`pages/Products/Products.Details.vue` (new):** a full product page at **`/products/:id`** (owner, manager) replacing the list pop-up. Hero (photo, brand/family, price + VAT + margin, status, feature chips, "Sold as" packs); a stat strip (**In store / Avg sales per day / Popularity 0–100 / Stock cover**, from `GET /tenant/products/{id}/stats`); sticky tabs **Details · Insights · Stock movement · History**. Type-aware (goods / service / supply / bundle / recipe swap tiles and labels). Insights graphs (units sold, busiest days) from `/sales?group_by=day|weekday`; Stock movement = GitHub-style year heatmap + day-by-day ledger from `/stock-calendar`; Frequently-bought-together from `/bought-with`. `src/router/index.js` gained the `/products/:id` route (after `/products/add`); `Products.List.vue` `openProduct()` now `router.push`es to it instead of opening the modal.
- **History tab = the Logs look, per product.** `pages/Products/components/History.Timeline.vue` rebuilt to the Activity-Log chrome — a **left category rail with counts** (All · Price · Stock · Details · Lifecycle · Composition · Blocked), a **search** box, a **Who** filter (built from the entries' actors), a **date range**, and **day-grouped** rows — driven by the live **`GET /tenant/products/{id}/history`** (the proper per-product merged timeline; the business activity feed is not product-tagged, so it is not the source here). Sticky rail lifts Skote's `.main-content` clip while mounted. Shop-wide mode + fallbacks kept.
- **Add / change photo** on the hero: a "Change photo / Add photo" button opens a file picker and `POST`s to `/products/{id}/image` (PNG/JPG/WebP ≤ 2 MB) via `ProductsAPI.uploadImage`, updating the hero in place with a toast.
- **Details card → three columns** (`col-md-6 col-lg-4`) with a new **Quantity per branch** bar graph (per-branch stock bars, amber at/below reorder, total in store), shown for goods/supply with 2+ branches.
- **`api/products.js`:** added `stats`, `sales`, `stockCalendar`, `boughtWith` (all live now; graceful fallbacks kept).
- **Verified** the endpoints return the expected shapes (stats/sales/stock-calendar/bought-with 200; stock-calendar reconciles opening→closing with `is_live` today tail). Build passes. Browser pass pending (preview sign-in couldn't be automated this session).
- **Still for Antigravity:** tag product/stock **activity** events with their product id (`subject_type='product'` + `subject_id`) + a `subject_id` filter on `/tenant/activity` + backfill — **Prompt 26** in `claude/29`, so the shop-wide Logs tab can scope to one product (the `subject_id` filter already accepts the param; events just aren't tagged yet).

### 30 Nov 2026 - Products & Prices "Logs" tab remade to match the Activity Log
- **Why:** Kelvin: "could we make the logs table look like the logs table we have" + "lets have the search, filters and date filter there". The 29 Nov Logs tab used the per-product timeline component in a shop-wide mode; Kelvin wanted it to look and behave exactly like the business Activity Log page.
- **`pages/Products/components/Product.Logs.vue` (new):** a product-scoped copy of `ActivityLog.List.vue`. Reuses the shared `components/Data-tools/Activity.Days.vue` day boxes, a search box (debounced `q`), a **Who** filter (`helpers/businessActivity.js` → `ACTOR_OPTIONS` + people from the API summary), the shared `DateRangePicker`, the "Showing X of Y" line with removable filter chips, and the teleported `pages/ActivityLog/components/ActivityEvent.aside.vue` event panel (id `productLogsAside`) that shows each change's before→after. Reads `ActivityAPI.list({ kind: 'products', q, actor, from, to, page, per_page: 30 })`. Default window **last 90 days**, widened/narrowed by the date filter; "Load more" pages on.
- **`pages/Products/Products.List.vue`:** the Logs tab now renders `<ProductLogs />` instead of `<HistoryTimeline shop show-product>`. The per-product **History** tab keeps the richer merged `History.Timeline.vue` unchanged. `History.Timeline.vue`'s shop mode is now unused (left in place).
- **Category rail (second pass, Kelvin: "add a side bar … to navigate to different activity categories, have numbers there … fixed position … mobile responsive … margin bottom between the logs"):** a left rail lists the product activity categories with a live count on each — **All, Price, Stock, Details, Lifecycle** (and Blocked / Composition when present) — derived client-side from each event's `key` / changed fields (`categoryOf()`); clicking one filters the loaded rows and colours each row's corner badge by category. The rail is **sticky** on a laptop (Skote's `.main-content` clips with `overflow:hidden`, which kills `position:sticky`, so the tab lifts that clip while mounted and restores it on leave) and a **horizontal scrolling strip** above the list on a phone. Day boxes gained `1.5rem` bottom margin so they no longer feel squeezed.
- **Checked** in the browser (through the :5177 proxy, Arsenal Sports Bar owner): 28 product-change rows across day boxes ("Yesterday · 9 events"), the rail counts sum to All (Price 5 + Stock 9 + Details 7 + Lifecycle 7 = 28), category clicks filter (Stock → 9) with a chip, search + Who + date-range present, a row opens the event panel ("Selling Price 45 → 30"), the rail stays pinned while the list scrolls. Laptop (1366) and phone (375, strip + no overflow); build passes. QA IH-23, IH-24 ticked (backend `docs/qa/2026-11-29-item-history.md`).
- **No backend change** — reuses the existing `GET /tenant/activity?kind=products`. Category counts are from the loaded rows; shop-wide `GET /tenant/products/history` (Prompt 23b) is still for Antigravity, to later swap the Logs source for the richer merged feed.

### 29 Nov 2026 - Recipes, bundles & supplies, discount profit-check, per-item History tab
- **Why:** Kelvin asked (in order) for a cash-first max-discount that warns when a margin eats into profit; the "Sold as tots" caption moved into a filter; recipes (measured ingredients for cocktails/smoothies/meals); bundles and supplies; the reorder level beside the stock number; and a UI showing price changes and all logs per item.
- **`pages/Products/Products.Add.vue`:** KSh-first "max discount without approval" with live profit warnings (red below cost, amber over half the profit or a loss on the cheapest bulk price, green otherwise; one tap = half the profit); price-ladder steps below buying price flagged. New product types recipe / bundle / supply; reorder level moved out of "More details" to sit beside Stock now; supplies save not-for-sale at price 0.
- **`pages/Products/components/Product.Components.vue` (new):** dual-mode (recipe / bundle) ingredient-and-item picker — search a product, set a measured amount, see cost and can-make totals.
- **`pages/Products/components/History.Timeline.vue` (new):** per-product **History** tab — a merged timeline of price changes, stock movements, attribute edits, lifecycle and refused/blocked attempts, with filter chips (All · Price · Stock · Details · Blocked). Reads `GET /tenant/products/{id}/history` (built by Antigravity, matching doc 27); falls back to price-history + movements until live.
- **`pages/Products/Products.List.vue`:** Details/History tabs in the product detail modal; recipe/bundle/supply in the Create menu with type badges and can-make; a shop-wide **Logs** nav tab (redesigned 30 Nov, above).
- **`api/products.js`:** `priceHistory`, `history`, `shopHistory`, `activityLogs`.
- **Security note (M-Pesa receipt debunk):** an unsalted SHA-256 of a phone number was reversed in ~5 s; PaySol still stores `customers.phone` / `payments.payer_phone` in plaintext. Design to fix it (encrypt at rest + HMAC blind index + masked display) is in `claude/26-mpesa-loyalty-customer-capture.md`, for the M-Pesa integration.

### 27 Nov 2026 - Receipt details modal: Details · Customer receipt · History
- **Why:** Kelvin picked the first of three canvas designs for receipt details and asked for it on the system ("Update the modal now on the system"). Backend README 124th (receipt `history`).
- **`pages/Sell/components/ReceiptDetailsModal.vue`:**
  - One width (880 px) for every tab; it used to jump between 780 and 560 px.
  - Tabs: **Details** (item count), **Customer Receipt**, **History** (step count).
  - Details: Total shows what was saved; Paid shows cash given and change; Customer shows a masked phone (0704 ••• 858) and points earned; a discounted line shows its price before the discount; "Item discounts (n)"; payments show cash given / change and plain **Confirm** / **Flag** for M-PESA ("Is it on your M-PESA statement?").
  - Customer Receipt and the printed / PDF copy: the business's own name, address, phone and KRA PIN come from `GET /tenant/business` (the paper said "PaySol Business" because `authStore.business` doesn't exist); "Served by" first name instead of cashier and shift; no internal payment reference (PAY-…), no confirmation badges or controls on the paper; cash given / change per payment; points earned. The KRA PIN follows the business's `receipt.show_kra_pin`.
  - History: the receipt's steps newest first, icon per kind (tab, sale, payment, confirm, flag, print) with who and a note (M-PESA code, flag reason).
  - Footer: one **Paper** choice (58 mm / 80 mm / A4, saved on the terminal) used by Download PDF and Reprint from any tab.
- **Checked** in the browser at 1366 px as the Arsenal owner on ORD-20261127-0002 (discounted whisky, cash): all three tabs, width stays 880, paper header "Arsenal Sports Bar … PIN".
- **Closer to the design (second pass, Kelvin: "we are not yet there, improve it"):** white body; header line "date · Dine-in, table · Served by"; items without a photo get a tinted icon guessed from the name (beer, spirits, soft drinks, food) instead of a grey bag; the discount reads as a green tag "− KES 50 · 10% · Loyal customer" with "approved by …" beside it (parsed from the line note, no more quoted string or SKU chip); payments show only the M-PESA code people check (not PAY-…), "Confirmed by … · time", no duplicate change line; "Where and Who" drops the repeated receipt number. Customer Receipt: the paper sits beside "What the customer gets" / "Kept off the paper" (and a warning when there's no KRA PIN); thermal items print as name, then "3 × 1,000.00 … 3,000.00", then the discount reason under it; short date 27/11/2026 17:16; plain "Order Dine-In"; cash given and change on separate lines; a logo that fails to load is left out. The printed copy follows the same layout.
- **Items section exactly as the design (third pass, Kelvin: "include the product images and do the exact design"):** each line shows the product's real photo (34 px; the backend now sends it, it was always null) or, when there's none or it fails to load, a tinted icon by name (whole words, soft drinks checked first: "Coca-Cola Original" had matched "gin"); name, "qty × price", the discount tag "− KES 128.00 · 10% · Happy hour" with "approved by …"; the old price struck out without the currency above the bold total; Subtotal, Item discounts (n), VAT when charged and Total below a dashed line inside the same card.
- **Loyalty points as plain as the money (Kelvin: "it is important to equally show the loyalty points gained by the customer from that transaction"):** a strip under the three summary boxes, "+56 loyalty points earned · Wanjiku Kimani · on this sale" with **Balance after** (recorded at the sale, backend 125th) or **Balance now** on older receipts that have no recorded balance; the Customer box shows the tier instead of a tiny "+56 pts"; History shows the points step (star icon); the paper and printed copy show "Points earned: +56" in bold with the balance after under it.
- **Still to do from the review:** Receipts list fitting a laptop (Antigravity has uncommitted changes in `Receipts.List.vue`); Refund / Void need backend endpoints first.

### 27 Nov 2026 - Receipts header DateRangePicker (responsive) & expanded calendar presets
- **Why:** Kelvin asked to move the Receipts date picker out of the table toolbar into the top action bar alongside Export Report, Open Tabs and New Sale, make the header responsive, and expand the calendar dropdown presets.
- **Receipts (`src/pages/Sell/Receipts.List.vue`):** moved `DateRangePicker` into the page-title action bar using `variant="header"` (full label on `lg+`, compact date range on `sm–md`, calendar icon + bottom sheet on phones), removed the duplicate desktop and mobile-dropdown date pickers from the table toolbar, and made Export Report / Open Tabs / New Sale collapse cleanly on smaller screens. No API changes.
- **DateRangePicker (`src/components/DatePickers/datePicker.facebookstyle.vue`):** added `Yesterday`, `This week` (Mon–today), `This month`, and `Last month` alongside `Today`, `Last 7/14/28/30/60/90 days`, and `Custom`; added `max-height: 75vh; overflow-y: auto` on the dropdown panel so all presets stay reachable on shorter screens.
- **Suppliers (`src/pages/Suppliers/Suppliers.List.vue`, `SupplierForm.modal.vue`, `SupplierDetails.aside.vue`):** fixed missing `Icon` (`@iconify/vue`) imports across all three components; aligned `SupplierForm.modal.vue` with the project's standard modal form pattern, `Team.Invite.vue` cloned-field cards (Additional Contacts & Social/Catalogue Links), soft bordered action buttons (`AGENTS.md` §0 rule 10), and non-scrollable Google Maps pinning revealed after search (`latitude`/`longitude`); rebuilt `SupplierDetails.aside.vue` to match `ReceiptDetailsModal.vue` (white hairline-bordered 660 px drawer, header with initials tile + status/terms badges + meta line, underline tabs **Details** · **Deliveries** · **Contacts & Links** · **History**, 3-box KPI strip, quick-reach strip, embedded Location & Map card with non-scrollable Google Maps pin + **View on Google Maps** & **Directions** actions, tinted category icons + green bonus tags + dashed-top totals on deliveries, vertical **History** timeline merging deliveries and `GET /tenant/activity` supplier events with **View more** / pagination / **Full Activity Log** links, error/retry state, and sticky footer); upgraded `Suppliers.List.vue` with `flat-card` KPI strip, mobile status filter, `+N` contacts badge, WhatsApp/Website/Google Maps pin shortcuts, sortable **Total Supplied** column with neutral sort indicators, a PaySol confirmation modal replacing `window.confirm()`, and a new reusable `components/Guidance/PaySolTipCard.vue` (emerald brand hero + architectural benefit rows with proof tags, `.ps-empty-guide` in `custom.css`, Test Page card in `testing.vue`) shown both in the empty state and via the header **PaySol Tip** button; added dedicated **Supplier Prices** page (`src/pages/Suppliers/Suppliers.Prices.vue` at `/suppliers/prices`, sidebar sub-menu under **Suppliers → All Suppliers / Supplier Prices**, header link + `?supplier_id=` deep link from `SupplierDetails.aside.vue`, and its own **PaySol Tip** empty-state & header modal) backed by `GET /api/v1/tenant/suppliers/prices`.

### 27 Nov 2026 - Payment status and verification as two badges
- **Why:** Kelvin: payment status and verification status are separate questions; cash needs no confirmation one by one ("lets go with not_required and display them sensibly ... next to payment status"). Backend README 122nd.
- **New `utils/paymentStatus.js`** (the words and colours: Paid / Partly paid / Unpaid; Awaiting confirmation / Confirmed / Flagged; cash: "checked at close", Balanced, Short KES x, Over KES x) and **`components/Payments/PaymentStatus.Badges.vue`** (the two badges side by side; props `order` or `payment`, `compact`, `hideMoney`; hover for what each means). Test Page card.
- **Receipts:** list rows and phone cards show the two badges; the status filter lists Payment (Paid, Partly paid, Unpaid) then Confirmation (Awaiting confirmation, Confirmed, Flagged), sending `verification_status` for the latter; the summary card is "Awaiting Confirmation" ("Nothing waiting to be confirmed" when clear). Receipt details: header badges; each payment shows its confirmation ("Confirmed by Safaricom" / "Confirmed by a manager") or, for cash, its shift check; confirm / flag controls only on payments that need confirming. The export's status column reads "Paid · Awaiting confirmation" and its filter is grouped the same way.
- **Checkout receipt:** a typed-in M-PESA reads "Sale Completed · Payment Awaiting Confirmation" (the sale is complete; only the confirmation waits), not "Order Recorded · Pending Verification".
- **Checked** in the browser as the Arsenal owner (receipts list, details, Test Page card); build passes.

### 27 Nov 2026 - Review fixes: shift pill, PaySol logo, Home shortcuts, look, branch-aware screens
- **Why:** Kelvin's 27 Nov review (backend `docs/HANDOFF.md` items 5, 7, 8 and the follow-ups from the backend fixes). Backend: README 120th and 121st.
- **Shift pill (`components/Shifts/HeaderShiftWidget.vue`, `stores/shift.js`):** shows sales this shift (`total_sales_amount`), not the opening float that read KES 0.00 all shift; float and sale count in the tooltip; never wraps.
- **Home (`pages/Home/Home.vue`):** the "land here as they are built" line is replaced by shortcuts to the pages this role can open (roles as in the router). The setup checklist ticks "Record a first sale" now that the API does.
- **PaySol logo:** header (`layouts/Header.vue`), error pages and the Add Product watermark use PaySol's own logo and mark (`assets/images/paysol-logo.png`, `paysol-logo-inverse.png`, `paysol-mark.png`, copied from the console's Settings › Logos) instead of the admin template's "cs payments" image.
- **Look:** document palettes darken a brand colour that is too light for white text to the nearest readable shade (`utils/brandColors.js` `readableOnWhite`, 4.5:1; `utils/documentPalettes.js`); the brand fallback colour is PaySol green `#157A60` (Sidebar, Choose business); Business Details shows its header stats from xl only and its tab row scrolls (new `custom.css` section "Scrollable tab row", `.nav-tabs-scroll`) instead of clipping the last tabs at 1024 px; invoice templates' `<img src="">` placeholders (each reloaded the page) are icons.
- **Business Details:** the header shows the county from `ward.county`; the address pickers fill from the business's ward ids instead of calling `/geo/locate` with a ward id (422).
- **Branch-aware:** the Receipts export offers Email to owners and managers only, with plain messages for 403 and 429 (5 a minute); the shift store offers only the person's own branches (`/auth/me` branches); the Staff forms say managers see every branch.
- **`PLAYBOOK.md`** added (product and behavioural design playbook, same file in every repo), with a pointer in `AGENTS.md` and this README's reading list.
- **Checked** in the browser at 1024 px as the Arsenal test owner (temporary proxy, removed; signed out). Build passes.

### 26 Nov 2026 - Unified 3-Panel Document Preview & Designer
- **Reusable Document Designer (`src/components/Documents/DocumentDesignerModal.vue`, `src/components/Reports/ReportDocumentPreview.vue`)**:
  - Three-panel PDF/print preview inspired by modern PDF editors: collapsible **Left Panel** (synchronized multi-page thumbnails), **Centre Panel** (paginated A4 Portrait/Landscape canvas with Zoom In/Out, Fit Width, Fit Page, and Page X of Y navigation), and collapsible **Right Panel** (**Choose Design** visual thumbnail grid + **Customize** tab).
  - **Typography (`src/utils/documentFonts.js`):** 7 curated Figma font pairings (*Inter + Krub*, *Montserrat + Karla*, *Playfair Display + Lato*, *Roboto + Lora*, *Nunito + PT Sans*, *Raleway + Merriweather*, *Space Mono + Plus Jakarta Sans*) with visual preview cards, row density controls (`Compact` / `Standard` / `Comfortable`), and unified font loading across browser preview and print/PDF output (`src/utils/documentPrint.js`).
  - **Brand-Derived Colour Palettes (`src/utils/documentPalettes.js`):** generates 5 approved high-contrast palettes directly from the tenant's existing branding guide without mutating it.
  - **Bottom Message, Persistence & Entitlements:** editable bottom message with presets, tenant-level **Save Defaults** via `PATCH /api/v1/tenant/business`, and config-driven subscription-tier gating (`Free` / `Standard` / `Gold` / `Enterprise`).
- **Integrated Across:** `ReceiptsExportModal.vue` (POS Receipts Reports), `Business.Details.vue` (*Documents & Printing → Report Headers & PDFs* with live micro-thumbnails), and the **Component Test Page** (`src/components/testing.vue`, demonstrating single-page, 42-row multi-page, wide landscape, brand presets, and plan tiers).

### 26 Nov 2026 - Receipt Management (`/sell/receipts`), Multi-Format Printing & Post-Checkout Hardening
- **Receipt Management Page (`src/pages/Sell/Receipts.List.vue`, `src/api/sales.js`, `src/nav/manageMenu.js`, `src/router/index.js`)**:
  - Activated **Receipts** (`/sell/receipts`) in the sidebar under *Selling* for all POS roles (`owner`, `manager`, `cashier`, `waiter`), and fixed **Counter** (`/sell`) active-link matching in `manageMenu.js` so `/sell/tabs`, `/sell/tables`, and `/sell/receipts` no longer highlight Counter.
  - 4-card KPI strip styled identically to **Open Tabs & Bills** (`Tabs.List.vue`): **Total Receipts**, **Cash Transactions**, **M-PESA Transactions**, and **Pending Verification** (clickable to filter unconfirmed M-PESA/bank transactions).
  - Shared `DateRangePicker` (`datePicker.facebookstyle.vue`) defaulting to **Last 30 days**, responsive Skote `.search-box` + `< xl` circular filter menu with active `.filter-dot`, **Payment Method**, **Order Type** (color-coded badges with icons via `src/utils/orderTypes.js`), **Cashier** (`Mine`), **Payment Status**, compact `items_preview` ellipsis with `+N` overflow badge & tooltip, **click-to-sort table headers**, **Columns** visibility control, and pagination.
  - **Corporate Report Export & Email (`src/pages/Sell/components/ReceiptsExportModal.vue`)**: export filtered receipts as **Corporate A4 PDF** (organization logo/monogram header, executive KPI summary strip, outlined table, `"Powered by PaySol"` footer with `color-log0.svg`, and `Page X of Y` numbering), **Excel `.xlsx`**, or **CSV**, with custom **DateRangePicker**, auto-predicted editable **Document Title**, **Column picker**, and **Send to Email** delivery (`POST /tenant/sales/orders/export-email`).
  - Owner/Manager inline **Mark Verified** and **Flag** actions inside `ReceiptDetailsModal.vue` (`POST /tenant/sales/orders/{id}/payments/{paymentId}/verify`) for M-PESA / electronic payments (`Auto-Verified` / `Manager Verified` / `Pending Check` / `Flagged`; Cash shows `Paid`).
- **Reusable Receipt Viewer & Printer (`src/pages/Sell/components/ReceiptDetailsModal.vue`)**:
  - Displays full business info, transaction metadata, delivery/rider details, itemized breakdown, split payment allocations, discounts, tax, change, and footer.
  - Supports **Thermal 58mm**, **Thermal 80mm**, **A4 Official**, and **Download PDF** via `src/utils/printerDetection.js`, logging non-financial reprints via `POST /tenant/sales/orders/{id}/reprint`.
- **Post-Checkout Reliability (`src/pages/Sell/Counter.vue`, `src/pages/Sell/components/SellingAside.vue`)**:
  - Clears cart immediately on checkout success (`onSaleCompleted`), silently refreshes product stock, open tabs, and active shift totals; preserves cart and displays error toast cleanly on checkout failure.

### 26 Nov 2026 - POS Tab Audit Timeline, Counter Open Tab Filters & Checkout Polish
- **Tab Audit Timeline (`src/pages/Sell/components/TabDetailsModal.vue`, `src/api/tabs.js`)**:
  - Added `tabsApi.timeline(id)` calling `GET /api/v1/tenant/tabs/{id}/timeline`.
  - Upgraded `TabDetailsModal.vue` with a **Bill Details | Timeline** view switcher (with live event count badge and refresh button).
  - Renders a vertical chronological audit timeline with `SkeletonLoader`, status-coded Remix Icon (`ri:*`) badges per event type (`opened`, `items_added`, `item_voided`, `payment_recorded`, `settled`, `joint_settled`, `split_out`, `split_created`, `merged_into`, `merged_from`), staff actor attribution, relative & exact timestamps, itemized round breakdowns, void reasons, payment/order/joint-tab chips, running totals, and a subtle banner when reconstructed for pre-existing legacy tabs.
  - Automatically refreshes the timeline when new item additions are saved from the modal.
- **Split Bill Modal (`src/pages/Sell/components/SplitTabModal.vue`, `src/pages/Sell/Tabs.List.vue`, `src/api/tabs.js`)**:
  - Replaced placeholder `prompt()` split with a full **Split Bill** modal: pick items and partial quantities (e.g. 2 of 5 drinks), preview **Stays on Original Tab** vs. **New Split Bill** totals live, and either **Split Only** or **Split & Pay** straight into Counter Checkout (`/sell?tab_id=<newTab>&checkout=1`).
  - Table-view row actions in `Tabs.List.vue` now use PaySol’s white outlined button (`btn-white`), and `TabDetailsModal.vue` uses standard underline `nav-tabs-custom` navigation with subtle `#edf0f5` section borders.
- **Counter Open Tabs Toolbar & Card Actions (`src/pages/Sell/Counter.vue`)**:
  - Added PaySol-styled Customer, Cashier, and Sort dropdown buttons + urgency/payment pills (`All`, `Overdue`, `Aging`, `Fresh`, `Partial Paid`, `Mine`) with **Mine** enabled by default (and switching to `All Cashiers` when opening **View Customer Bills**).
  - Aligned `Manage All` height uniformly with adjacent toolbar dropdown buttons via `align-items-stretch`.
  - Added visible card-footer quick actions (**Pay**, **Split** with explanatory tooltip, **+ Joint**), a top-right three-dots (`⋮`) menu, right-click support, and **touch long-press (480ms)** context menu exposing **Bill Details**, **Timeline & Audit**, **Resume in Cart**, **Complete Payment**, **Split Bill**, **Add/Remove Joint Pay**, and **Copy Tab #** directly inside Counter (`/sell`) via `TabDetailsModal` and `SplitTabModal`.
- **Checkout Offcanvas Header (`src/pages/Sell/components/SellingAside.vue`)**:
  - Concise **`Settling N Tabs`** badge for joint settlements (full tab list in hover tooltip and directly below in the Joint Tab Settlement card) with overflow/truncation guards so the close button is never overlapped.

### 20 Nov 2026 - Stock module alignment: Movements, Receive, Adjustments, Transfers
- Aligned all sub-pages under Stock (`/stock/movements`, `/stock/receive`, `/stock/adjust`, `/stock/transfers`) strictly to Kelvin's front-end design standard (`AGENTS.md` §0, §5, §7) and the model established in `Stock.List.vue`:
  - Standard Skote `page-title-box` with breadcrumb trail (`Home › Products & stock › ...`).
  - Standard toolbar with refresh avatar button, search form with submit button + clear icon, responsive mobile filter dropdown (`d-lg-none`), desktop columns toggle (`d-lg-flex d-none`), and active filter chips bar (`chips`).
  - Blog Articles style filter pills with status indicator dots (`mdi mdi-record`).
  - Standard Catalogue `doc-table` layout with sub-table header count (`Showing X of Y`), sortable table headers, and status badges styled with subtle tints and status dots.
  - Dual-layout 375px mobile responsiveness: full table on tablets/desktop (`d-none d-md-block`) and responsive product cards on mobile phones (`d-md-none`).
  - `ImageToast` integration at page level for copy, receive, adjust, and transfer feedback.
  - Updated `AGENTS.md` §12 and `README.md` §8 table with `/tenant/stock/movements`, `/tenant/stock/transfers`, `/tenant/stock/transfers` dispatch, and `/tenant/stock/transfers/{id}/receive`.

### 18 Nov 2026 - Suppliers & Vendor Directory Management (`/suppliers`)
- **Suppliers Backend (`C:\xampp\htdocs\Paysol-Laravel-Backend`)**:
  - Database migration `2026_11_18_230000_create_tenant_suppliers_table.php`: `tenant_suppliers` with soft deletes, ULID primary key, KRA tax PIN, contact details, payment terms, and foreign `supplier_id` on `stock_movements`.
  - Eloquent model `App\Models\TenantSupplier` with relationships to `Tenant`, creator `User`, and `StockMovement`s.
  - API Controller `App\Http\Controllers\Api\Tenant\SupplierController`: `index`, `store`, `show`, `update`, `destroy` with tenant activity logging and full delivery statistics.
  - Updated `StockController::receive` and `StockService::receiveStock` to link `supplier_id` and auto-resolve supplier name.
  - Feature test suite `tests/Feature/Tenant/TenantSupplierTest.php`: 7 tests passing covering CRUD, role checks, and delivery tracking.
- **Suppliers API Client (`src/api/suppliers.js`)**:
  - Wraps `/suppliers` endpoints for listing, details, registration, updates, and removal.
- **Suppliers List Page (`src/pages/Suppliers/Suppliers.List.vue`)**:
  - Built following Kelvin's front-end rules (`Staff.List.vue` and `Banks.List.vue` design system).
  - Summary KPI cards: Total Registered, Active Suppliers, Total Deliveries Logged.
  - Search toolbar with real-time debounce, clear button, and keyword search across company name, contact person, phone, email, and KRA PIN.
  - Status filter pills (`active`, `all`, `inactive`) and customizable column toggles.
  - Data table with vendor initials circle, KRA PIN, click-to-call/email, location, payment terms badge, delivery counts & KES spent, status badge, and action buttons.
  - Responsive mobile cards view with zero horizontal scroll.
- **Modals & Drawers (`src/pages/Suppliers/components/`)**:
  - `SupplierForm.modal.vue`: Add & Edit supplier modal with KRA Tax PIN, contact info, payment terms datalist suggestions, and active status toggle.
  - `SupplierDetails.aside.vue`: Offcanvas drawer displaying vendor profile, quick contact actions, delivery statistics, and latest 20 delivery movements with quick "Receive Goods" and "Edit Profile" CTAs.
  - `StockReceive.modal.vue`: Upgraded to link directly to registered suppliers with datalist search and auto-linking `supplier_id`.
- **Navigation & Component Reference**:
  - Registered route `/suppliers` in `src/router/index.js` and added under `Products & stock` in `src/nav/manageMenu.js`.
  - Added "Suppliers & Vendor Directory" reference card in `src/components/testing.vue` (`/test-page`).

### 18 Nov 2026 - Stock & Inventory Management UI (`/stock`)
- **Stock API Client (`src/api/stock.js`)**:
  - Full client covering `GET /tenant/stock`, `GET /tenant/stock/{id}`, `GET /tenant/stock/movements`, `GET /tenant/stock/transfers`, `POST /tenant/stock/receive`, `POST /tenant/stock/adjust`, `PATCH /tenant/stock/{id}/reorder-point`, and suggestion acceptance/refresh.
- **Stock & Inventory Page (`src/pages/Stock/Stock.List.vue`)**:
  - Reuses Kelvin's UI patterns from `Products.inventory.pos.table.vue` and `Products.List.vue`.
  - Branch dropdown switcher with multi-branch awareness.
  - Four top summary metric cards: Stock Valuation (KES), Needs Order count (out + low), Healthy In-Stock count, and AI Suggestions Waiting count with one-click "Accept All" & "Recalculate".
  - Status tabs: All Items, Needs Order, Out of Stock, Low Stock, In Stock, No ROL, Uncounted.
  - Table with product details, stock quantity and safe/low/critical progress bars, reorder point thresholds with inline suggestion actions, sales velocity days-left countdown, and action buttons.
- **Modals & Drawers (`src/pages/Stock/components/`)**:
  - `StockAdjust.modal.vue`: Quick physical count audit, waste/spoilage, or staff drink deduction.
  - `ReorderPoint.modal.vue`: Set or clear manual reorder point threshold or adopt velocity suggestion.
  - `StockReceive.modal.vue`: Full supplier goods delivery intake with line items, bonus units, and total cost calculation.
  - `StockHistory.aside.vue`: Offcanvas audit drawer displaying product branch balances and recent 20 movements.
- **Component Reference Card (`src/components/testing.vue`)**: Mounted sample stock health progress bars and status badges on `/test-page`.
- **Navigation & Routing**: Added `/stock` route in `src/router/index.js` and enabled "Stock Levels" in `src/nav/manageMenu.js`.

### 18 Nov 2026 - Circular Business Branding Avatar & Primary Color Fallback
- **Circular Business Branding (`src/layouts/Sidebar.vue` & `src/pages/Authentication/Auth.chooseBusiness.vue`)**:
  - Avatar container is strictly circular (`.sidebar-business-avatar`, `border-radius: 50% !important; overflow: hidden`).
  - Displays the business logo (`logo_url`) when present and valid.
  - Automatically falls back to bold uppercase initials (`initialsOf(name)`) if the logo is absent or fails to load (`@error`).
  - **Dynamic Primary Color Background**: Sets the background color of the initials badge to the business's own branding primary color (`branding.primary_color`, e.g. `#ED0208` for Arsenal Sports Bar, `#744214` for Cleo's Kitchen) with crisp white text.
  - Applied across the sidebar trigger button, sidebar dropdown header, the "Switch to" other businesses list, and the `/choose-business` login switcher.
- **Backend API (`TenantAuthController.php`)**:
  - Added `primary_color` to `login`, `selectTenant`, and `me` endpoints for both current tenant and all `other_businesses`.
- **Test Page Card (`/test-page`)**: Added reference card in `src/components/testing.vue` demonstrating circular logos and primary-color initials fallbacks.
- **Custom CSS (`src/assets/css/custom.css`)**: Added `.sidebar-business-avatar` rules to Section 15.

### 18 Nov 2026 - Replicated Platform Admin Search Results Page & Feedback System
- **Replicated Search Results Design & Behavior (`src/pages/Search/Search.Results.vue`)**:
  - Full replicate of `Paysol.Admin/src/pages/Search/Search.Results.vue` tailored to the tenant environment.
  - **Module Tabs on Page**: `All` with aggregated count (e.g. `10+`), `Products & Prices`, `Staff`, and `Activity Log` with active indicator and zero state styling.
  - **Header & Sorting**: "Showing results for “{q}”" with elapsed execution time and total hit count; Sort dropdown for "Newest first" and "Name, A to Z".
  - **Grouped Result Cards**:
    - Group head with module-colored icon tile (`.ps-tile`), record counts, descriptive note, and deep-link to full module ("Open {module} →").
    - Result rows (`.ps-row`) with product photo / staff avatar (error fallback to initials or module icon), breadcrumb hierarchy (`{business} > {module} > {title}`), search text match highlighting (`<mark class="ps-hit">`), status pills (`badgeTone`), matched field excerpt (`Barcode`, `SKU`, `Phone`, `Email`), and soft-primary action buttons.
    - Group footer with "Show {n} more in {module}" pagination expansion.
  - **Pages & Actions Shortcuts (`src/pages/Search/components/SearchDestinations.card.vue`)**:
    - Surfaces matching navigation paths, tabs, and actions directly above results and on empty search screens.
  - **Empty States & Guidance**:
    - Short query (< 2 characters) helper with keyboard shortcut badge (`Ctrl + K` / `⌘ + K`).
    - No-results layout with targeted search tips (name, barcode, phone), quick creation actions (Add product / Add staff), role-based hidden modules warning, and search feedback prompt.
  - **Sticky Filter Sidebar (`.ps-filters`)**:
    - Sticky card with filter counter badge, section/module scope dropdown, and status filter (`All`, `Active`, `Inactive`).
  - **Search Feedback Modal (`src/pages/Search/components/SearchFeedback.modal.vue`)**:
    - Replicated "How can we improve search?" modal featuring mood buttons ("Yes, found it" / "Could be better"), interactive reason chips loaded from backend, free-text comment with counter, sender context footer, and confirmation screen.
- **Backend Search & Feedback Integration**:
  - Enhanced `SearchController.php`: added `elapsed_ms`, `permissions`, `matched_field`, `matched_text`, `image_url` for products, and status filtering (`status=all|active|inactive`).
  - Added `GET /api/v1/tenant/search/feedback/options` and `POST /api/v1/tenant/search/feedback` storing feedback with tenant context (`tenant_id`, `tenant_name`, `user_id`, `user_name`).

### 18 Nov 2026 - Sidebar Business Identity & Switcher + Universal Omnibar Search
- **Sidebar Business Identity & Switcher (`src/layouts/Sidebar.vue`)**:
  - Moved business identity and switching from the top bar header to the top of the dark sidebar.
  - Features an avatar circle with the business logo or bold uppercase initials.
  - Line 1: Business name with single-line ellipsis truncation (`text-truncate`) and chevron.
  - Line 2: Business location / address (`address_line` or fallback) with single-line ellipsis truncation (`text-truncate`).
  - Dropdown menu displays the active business card, plan badge, code (`PS-00004`), and role.
  - Switcher list displays other businesses the user belongs to with role badges and switching spinner (`authApi.switchTenant()`).
  - "Add another business" item opens a modal with options to request a new business registration or enter an invitation activation code (`/activate`).
  - Fully responsive and styled for both expanded and collapsed sidebar states (`body.vertical-collpsed` shows centered avatar only).
- **Universal Omnibar Search (`src/components/search/GlobalSearch.vue`)**:
  - Added universal search omnibar in `Header.vue` (desktop expanding input and mobile search button) configured strictly for the active tenant.
  - Keyboard shortcut **`Ctrl + K`** (or **`⌘ + K`** on Mac) opens and focuses search anywhere.
  - Supports recent search history (localStorage), scope chips (`Everything`, `Products`, `Staff`, `Activity`), and query heuristics (detects barcodes or phone numbers).
  - Quick action suggestions matching available pages and actions (`destinationsFor(myRole)`).
- **Dedicated Search Results Page (`src/pages/Search/Search.Results.vue` & `/search` route)**:
  - Scoped to active tenant's products, staff, and activity feed.
  - Category tabs with live hit counts, sort dropdown, matching quick navigation shortcuts, and helpful search tips.
- **Backend Search API (`GET /api/v1/tenant/search`)**:
  - Added `App\Http\Controllers\Api\Tenant\SearchController.php` with role-based filtering and unified DTO output.
  - Enhanced `TenantAuthController.php` (`login`, `selectTenant`, `me`) to return `address_line`, `location`, `logo_url` for active tenant and other businesses.
- **Test Page Card (`/test-page`)**: Added interactive preview card for `GlobalSearch.vue` in `testing.vue` per Kelvin's front-end rule 2.
- **Custom CSS (`src/assets/css/custom.css`)**: Added Section 15 for Sidebar Business Identity & Switcher styling.

### 20 Nov 2026 - Branches Management: Google Maps, Device GPS & Boundary Auto-Resolution
- **Location-First Add/Edit Branch Flow (`BranchForm.modal.vue`)**:
  - Modelled on `Onboard.Location.step.vue` from `Paysol.Admin`. Moved map point & location selection directly to the top of the branch form (`01 · Map & Device Pin`).
  - **Device GPS Geolocation**: Added prominent `"I'm at this location"` (`mdi mdi-crosshairs-gps`) action that captures accurate latitude & longitude from the device.
  - **Google Maps Integration**:
    - Embedded interactive Google Map (`utils/googleMaps.js`, `VITE_GOOGLE_MAPS_API_KEY`) with click-to-pin, draggable marker (`dragend` event), and dynamic pan/zoom.
    - Integrated `GoogleLocationInput.vue` for street address and places autocomplete.
  - **Automatic Kenyan Boundary Pre-fill (`GET /api/v1/geo/locate`)**:
    - Pinning coordinates automatically invokes the backend boundary locator (`/geo/locate`), finding the exact containing ward from IEBC boundary outlines.
    - Cascades and auto-prefills County, Constituency, and Ward, and loads matching areas/estates without manual dropdown navigation.
    - Displays a confirmation banner: `Resolved boundary: [Ward Name] Ward · [Constituency], [County] (Auto-prefilled)`.
  - **Google Reverse Geocoding**:
    - Automatically reverse geocodes the street address into `address_line` when an unpinned location is pinned.
- **`src/api/geography.js`**: Added `locate({ lat, lng, limit })` calling `GET /api/v1/geo/locate`.
- **`GoogleLocationInput.vue`**: Enhanced event payload to pass `name`, `formatted_address`, and `place` object.
- **Build Verified**: Clean production build in 10.77s (`npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir`).

### 20 Nov 2026 - Branches Management UI & Styling Refinement
- **Kelvin's Review & Refinement**: Fixed spacing in the Branch Identity cell and redesigned the Employees and Tills columns to strictly adhere to `Banks.List.vue` in `Paysol.Admin`.
- **`Branches.List.vue`**:
  - Replaced non-existent Bootstrap classes (`gap-2.5`, `gap-1.5`, `px-1.5`, `py-0.5`) with standard `gap-3`, `gap-2`, and proper badge padding. The store avatar now has generous 16px separation from the text, and the branch name has clean 8px spacing from the `Main` badge.
  - Redesigned the Employees column: eliminated awkward gray border badges (`0 staff`). Formatted with clean typography matching the Stock column: primary bold number (`font-size-13 fw-bold text-dark`) with muted count subtitle below (`employee` / `employees`), and an elegant muted dash (`—`) when no employees are assigned.
  - Replaced inline row buttons with the standard 3-dots dropdown menu (`bx bx-dots-horizontal-rounded`) from `Banks.List.vue` and `Staff.List.vue` (View Details, Edit Branch, Set as Main, Delete Branch).
  - Adopted Kelvin's signature `doc-table` header count bar (`Showing X of Y Branches`) and table skeleton rows.
- **`BranchDetails.aside.vue`**: Cleaned up title spacing and aligned KPI card terminology to "Employees".
- **Build Verified**: Clean build in 10.91s (`npx vite build --outDir "$env:TEMP\paysol-tenant-build" --emptyOutDir`).

### 18 Nov 2026 - Refined Inactivity Auto-Logout & Session Guardian
- Refined session security and auto-logout logic for PaySol Business (`PaySol.Tenant`).
- **`src/composables/useAutoLogout.js`**: Throttled interaction tracking (`mousemove`, `mousedown`, `keydown`, `touchstart`, `scroll` throttled to 3s), configurable idle duration (defaults to 15 minutes, or user/tenant security preference), cross-tab sync via `localStorage` (`psBizLastActivity`) and `storage` event so active work in one tab resets idle timers in all tabs, and sign-out in one tab signs out all tabs.
- **`src/components/guards/SessionTimeoutModal.vue`**: Mounted globally in `App.vue`. Displays a warning modal 60 seconds before session timeout with a real-time countdown, animated progress bar, business context, "Sign out now" button, and "Stay signed in" keep-alive action (which calls `GET /auth/me` to refresh the Sanctum token). Supports demo preview on `/test-page`.
- **`src/stores/auth.js`**: Persists initial `psBizLastActivity` on sign-in and purges it on `clearAuth()`.
- **`src/main.js`**: Refined 401 interceptor with `onUnauthorized` to pass `reason: 'expired'` and the prior path as `redirect` query to `/login`.
- **`src/pages/Authentication/Auth.login.vue`**: Added responsive status banner reacting to `route.query.reason` (`inactivity` | `expired` | `logged_out`) so users understand why they were logged out, preserving their previous URL in `redirect` for seamless re-entry.
- **`/test-page` (`src/components/testing.vue`)**: Added a reference card for `SessionTimeoutModal` with preview trigger per Kelvin's front-end rule 2.
- **`src/assets/css/custom.css`**: Added section "Security & Session Timeout Guardian".

### 12 Nov 2026 - Products & Prices: barcode-first Add Product (moved from the console)
- Kelvin: "Move it to the tenant side and update the form, use the approach that was already there and remember update both API and front end to incorporate what we have learnt" (his console page `Products.POS.add.vue` plus what we learnt from Kaunta POS, project doc `claude/18-kaunta-pos.md`).
- `/products/add` (`Products.Add.vue`): Kelvin's layout kept (gradient hero, faint logo, title that turns into "New Product Registration", the pill barcode box, "OR · Add Product Without Barcode"). The lookup is now one server call: your shop → PaySol catalogue → Open Food Facts, with a step line; "You already sell this" stops a duplicate before any typing. The form is short: photo (upload or take one on a phone), name, category, Sold by chips (piece / kg / litre / metre); selling, buying (with margin) and stock now in one row; VAT chips with "price includes KSh X VAT"; packs inline; brand, size, description, barcode, SKU, reorder level, branch and search words folded under More details. A scanned crate fills the bottle as the product and the crate as its pack. No barcode → PaySol can make a printable in-store code. Summary card: details source, barcode, stock, the "shared with the PaySol catalogue" note, **Add & next** (keeps category, VAT, unit and branch; back to the barcode box; counts what was added) and **Add & view product**.
- `/products` (`Products.List.vue`, built like Staff.List): search (name, brand, barcode, SKU), Selling and Stock filters, sortable name / price / added, table on tablets, cards on phones, load more. A row opens the product modal: photo (tap to change), price, VAT, stock per branch with reorder points, packs, latest stock changes, who added it; **Stop selling / Start selling again**. `?open=id` opens one straight away.
- New: `api/products.js`, `helpers/productMeta.js`, `components/Barcode.Lookup.vue`, `Data-tools/Pack.Rows.vue` (Test Page card). custom.css: `.lookup-steps`, `.lookup-step` states, `.pack-chip`, `.pack-rows`, `.pack-row`, `.product-photo` (+ `is-small`, `is-tiny`, `-busy`), `.product-add-summary`. Menu: Products & Prices no longer "Soon".
- Fixed while testing: the whole form was disabled because `saving` starts as `''` and Vue treats `disabled=""` as on (`:disabled="!!saving"`); a photo that fails to load falls back to the icon; the lookup's alerts wrap on phones.
- Backend (same date): product, lookup, packs, photo endpoints; Open Food Facts as a monitored integration (§8 Products).
- Checked in the browser (temporary proxy, removed) as the Arsenal test owner: scanned Coca-Cola 330 ml (filled from the PaySol catalogue, Soda), priced it, added a crate of 24 and 48 in stock → saved with an opening-stock movement; scanning it again was refused; stop / start selling; a no-barcode "Nyama choma (test)" by the kilo got a PaySol code. Both test products are kept at Arsenal. The list at 375 px has no sideways scroll.
- Open: the full edit form for a product (price, packs, details) is not built; the modal only stops / starts selling and changes the photo. The business's own categories and "Scan a list" (reading an invoice photo) are parked.

### 12 Nov 2026 - Staff (user management)
- Kelvin: "could you make the users and the user management pages already", then for the profile "this page can be better similar to what we did on the user page".
- `/staff` (`Staff.List.vue`, modelled on the console's Team.List): refresh, search, Role and Status filters with counts (`meta.counts`), Columns, "Showing X of Y" with filter chips, sortable headers (name, role, status, joined, last seen), table on tablets and up, cards on phones, load more; row menu View / Edit role & access / Suspend or Reactivate / Remove. The owner and your own row have no actions.
- `/staff/add` (`Staff.Add.vue`): name, phone, email, role cards, "Works at", counter PIN with confirm; the summary says whether they start active (PIN) or invited.
- `/staff/:id` (`Staff.Details.vue`, laid out like the console's Team.Details): identity card (banner, avatar, status block, four dashed facts, contact details, Suspend / Reactivate, More Options), tabs Activity log (their own trail, `actor=user:ID`, with the Activity Log's event panel) and Role & access (name and email, role, works at, counter PIN; Save / Undo). `?tab=access` opens the second tab.
- New shared components with Test Page cards: `Role.Picker.vue`, `Branch.Scope.Picker.vue`; `StaffAction.modal.vue`; `helpers/staffMeta.js`; `api/staff.js`, `api/branches.js`. custom.css: `th.sortable`, `.staff-row`, `.staff-card`, `.detail-line`, `.role-picker*`, `.branch-scope-row`, `.access-row`, `.staff-add-summary`.
- Menu: Staff no longer "Soon". Routes `/staff`, `/staff/add`, `/staff/:id` (owner, manager).
- Backend: new read-only `GET /tenant/branches` (any role) for the branch pickers.
- Checked in the browser (temporary proxy, removed): list, Add Staff (a test cashier with a PIN at Arsenal Sports Bar, kept for testing; login in the backend's git-ignored `storage/app/dev-business-logins.txt`), suspend, reactivate, saving an email, the profile at 1366 px and the list at 375 px.
- **Filters on a person's Activity log** (Kelvin: "let the activity logs have filters"): search, Kind and the shared date range (last 30 days by default, as on the Activity Log), "Showing X of Y" with "Filters in use" chips and Clear all; the end note names the dates. Same `GET /tenant/activity` with `actor=user:ID` plus `kind`, `q`, `from`, `to`.
- Open: PaySol sends no invitation to staff added without a PIN (backend gap); managers can add other managers (the backend allows it; README §2 proposes cashiers and waiters only); no "resend invite".

### 12 Nov 2026 - First run against real data
- Ran MySQL, the API (8000) and the app (5175). Checked in the browser (through a temporary proxy, since
  removed, with a temporary owner token, since deleted): wrong sign-in shows the API's message; Home with the
  real setup checklist (Cleo's Kitchen); Activity Log with real events, PaySol staff shown as "PaySol team",
  the event panel; the Test Page and the legal prompt preview. No console errors from the app.
- `/setup?phone=…` now redirects to `/activate` (the backend's setup SMS and email link there);
  `Auth.activate.vue` also reads `?phone=` / `?email=`.
- `layouts/Footer.vue`: "© PaySol Business" and the signed-in business's name (was the admin's
  "Customer Relationship Management Dashboard" / "CS Payments").
- Still open: the sidebar logo image is the admin console's "cs payments" file (same in the console).
- **Full menu** (Kelvin: "Put all the possible links for now"): `nav/manageMenu.js` lists every planned
  page under Selling, Money, Products & stock, People, Reports, Oversight and Business, each with the
  roles from §2; pages not built carry `soon: true` and show greyed with a "Soon" tag, not clickable
  (`Sidebar.vue`; custom.css `.menu-soon`, `.menu-soon-tag`). Remove `soon` in the change that adds the route.

### 11 Nov 2026 - Converted from the admin console: sign-in, menu, Activity Log
- Kelvin copied the admin console here; converted it to the business app. Admin-only pages,
  APIs, menus, layouts and docs moved to `_admin_leftovers/` (git-ignored, not deleted).
  A few presentational pieces the Test Page shows (PlanCard, OverviewPulse, HealthMatrix,
  ActivityFilterList, legalMeta) were kept in `src/`.
- **API layer:** `api/index.js` (two clients, 401 → sign in, `withToken`), `api/auth.js`,
  `api/legal.js`, `api/activity.js`.
- **Sign-in:** `Auth.login.vue` (rewritten), new `Auth.chooseBusiness.vue` and `Auth.activate.vue`;
  `stores/auth.js` rewritten for the tenant session (`psBizToken` / `psBizSession`, role in
  `membership`, `hasRole()`); `composables/useSessionStart.js`.
- **Shell:** `Header.vue` (business switcher, person menu, sign out), `Sidebar.vue` on
  `nav/manageMenu.js` filtered by role, `App.vue` cleaned (no messenger, alert bars), router
  rewritten (7 routes, `meta.roles`, title "… | PaySol Business").
- **Pages:** `pages/Home/Home.vue` (welcome, role, setup checklist), `pages/ActivityLog/ActivityLog.List.vue`
  (built from the console's per-business Activity tab) with `helpers/businessActivity.js`.
- **Components:** `components/legal/LegalPrompt.vue` (+ Test Page card).
- **Styles:** `custom.css` section "PaySol Business (tenant app)": `.filter-dot`, `.activity-person`,
  `.setup-bar`, `.setup-step`, `.role-chip`, `.legal-prompt-item`.
- **Backend:** new `GET /tenant/activity` and `GET /tenant/activity/{event}` (owner, manager), with
  5 feature tests. §8 now 35 endpoints, 11 used.
- Port 5175 fixed (`strictPort`); `.env` keeps only the API URL and the Maps key.
- Open: an end-to-end browser test against real data (MySQL was off this session).

### 11 Nov 2026 - Project started
- Folder `PaySol.Tenant` created by Kelvin; `README.md` and `AGENTS.md` written so any agent can
  pick the project up.
- Agreed: one tenant app for both the counter (Sell) and management (Manage), with defined roles.
- Listed the 33 business-side endpoints that exist and the APIs still missing.
- `PAYSOL.md` added (what PaySol is and the full feature scope, same file in every repo).
- Kelvin's front-end rules written into `AGENTS.md` §0: the admin console's look (not
  "Evergreen"), test-page cards, `custom.css`, Bootstrap first, responsive, the "APIs used"
  table (`AGENTS.md` §12), components wherever possible, his development style.
- No code yet.
