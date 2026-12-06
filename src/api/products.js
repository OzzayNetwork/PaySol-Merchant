import { tenantClient } from "./index";

/**
 * The business's own products (ProductController, 12 Nov 2026).
 *
 *   list(params)        GET   /products        q, is_active, category_id, stock (low|out), sort_by
 *                                              (name|selling_price|created_at), sort_order, page, per_page
 *                                              any role · -> { data: [row], meta: { total, …, counts: { all, active } } }
 *   get(id)             GET   /products/{id}   any role · the row + description, keywords, stock per branch,
 *                                              latest 20 movements
 *   categories()        GET   /products/categories   any role · [{ id, name, path }]
 *   lookup(barcode)     GET   /products/lookup?barcode=   owner, manager (60 a minute)
 *                       -> { data: { barcode, valid, check_digit_ok, in_store_code,
 *                            source: shop | catalogue | openfoodfacts | openproductsfacts |
 *                                    openbeautyfacts | openpetfoodfacts | none,
 *                            source_label, verified, checked: [...], existing (shop), suggestion } }
 *   create(body)        POST  /products        owner, manager · { name, selling_price, barcode?, generate_barcode?,
 *                                              category_id?, unit (piece|kg|litre|metre), cost_price?, vat_type?,
 *                                              opening_stock?, reorder_level?, branch_id?, brand?, size_label?,
 *                                              description?, sku?, keywords?, catalogue_product_id?, lookup_source?,
 *                                              propose_to_catalogue?, packs?: [{ name, units, selling_price,
 *                                              cost_price?, barcode? }] }  -> 201 { data: product + proposed_to_catalogue }
 *   update(id, body)    PATCH /products/{id}   owner, manager · any of the above, is_active; packs replaces all
 *   remove(id, params)  DELETE /products/{id}  owner, manager · deletes unused item (or confirm_used_in_recipes=1)
 *   labels(body)        POST /products/labels  any role · { product_ids, pack_ids, size, copies } -> PDF blob
 *   uploadImage(id, f)  POST  /products/{id}/image   owner, manager · PNG / JPG / WebP ≤ 2 MB
 *
 * A barcode already on a product or pack of this business is a 422 on that field
 * ("You already sell this: …"); so is a GTIN whose last digit is wrong.
 */
export default {
  // Branch-aware single-call Counter catalogue feed with ETag/304 & precomputed stocks (28 Nov 2026)
  counterCatalogue(params = {}) {
    return tenantClient.get("/counter/catalogue", { params });
  },
  // Branch-aware bulk export feed for Customer Menus and Management Price Lists (1 Dec 2026)
  exportCatalogue(params = {}) {
    return tenantClient.get("/products/export", { params });
  },
  list(params = {}) {
    return tenantClient.get("/products", { params });
  },
  get(id) {
    return tenantClient.get(`/products/${id}`);
  },
  categories() {
    return tenantClient.get("/products/categories");
  },
  lookup(barcode) {
    return tenantClient.get("/products/lookup", { params: { barcode } });
  },
  create(body) {
    return tenantClient.post("/products", body);
  },
  update(id, body) {
    return tenantClient.patch(`/products/${id}`, body);
  },
  remove(id, params = {}) {
    return tenantClient.delete(`/products/${id}`, { params });
  },
  labels(body) {
    return tenantClient.post("/products/labels", body, { responseType: "blob" });
  },
  uploadImage(id, file) {
    const fd = new FormData();
    fd.append("file", file);
    return tenantClient.post(`/products/${id}/image`, fd);
  },
  // Extra gallery images (multiple). The plural endpoint doesn't exist yet — the
  // details page falls back to uploadImage (primary) when this 404s/405s. When
  // Antigravity adds POST /products/{id}/images, this lights up with no frontend change.
  addImage(id, file) {
    const fd = new FormData();
    fd.append("file", file);
    return tenantClient.post(`/products/${id}/images`, fd);
  },
  removeImage(id, imageId) {
    return tenantClient.delete(`/products/${id}/images/${imageId}`);
  },

  // ---- Products redesign (28 Nov 2026) ----
  // The business's own categories (CategoryController): [{ id, name, parent_id, catalogue_category_id, product_count }]
  businessCategories() {
    return tenantClient.get("/categories");
  },
  // owner, manager · { name, parent_id?, catalogue_category_id? }
  createCategory(body) {
    return tenantClient.post("/categories", body);
  },
  // The shop's own packaging sizes ("Chupa ndogo = 30 ml", "Tot = 25 ml")
  packagingSizes() {
    return tenantClient.get("/packaging-sizes");
  },
  // owner, manager · { name, quantity, unit (ml|g|pcs|l|kg), container_product_id? }
  createPackagingSize(body) {
    return tenantClient.post("/packaging-sizes", body);
  },
  // Pack types reference (Prompt 20, 1 Dec 2026): merged PaySol list + this shop's own/overrides.
  // Each row: { id, tenant_pack_type_id, name, units, hint, aliases, source: 'paysol'|'own',
  //             pack_type_id, changed, paysol_units, is_hidden }. ?all=1 includes hidden.
  packTypes(params = {}) {
    return tenantClient.get("/pack-types", { params });
  },
  // owner / can_manage_products · add own type { name, units, hint?, sort_order?, is_hidden? }
  createPackType(body) {
    return tenantClient.post("/pack-types", body);
  },
  // Edit own type (ulid id) OR override/hide a PaySol type (numeric id): { units?, hint?, is_hidden? }
  updatePackType(id, body) {
    return tenantClient.patch(`/pack-types/${id}`, body);
  },
  // Delete own type (ulid) OR drop a PaySol override so its default count applies again (numeric)
  deletePackType(id) {
    return tenantClient.delete(`/pack-types/${id}`);
  },
  // Which family a new product belongs to: { action: attach, family } | { action: create, suggested_name, matching_products }
  suggestFamily(params) {
    return tenantClient.get("/product-families/suggest", { params });
  },
  // One family with its sizes, prices and stock
  family(id) {
    return tenantClient.get(`/product-families/${id}`);
  },
  // owner, manager · { name, brand?, tenant_category_id?, catalogue_group_key?, product_ids? }
  createFamily(body) {
    return tenantClient.post("/product-families", body);
  },
  // Workers and staff who can be picked as "Done by"
  workersPickList() {
    return tenantClient.get("/service-workers/pick-list");
  },

  // ---- Products & Prices list and Family Map (28 Nov 2026) ----
  // Families: [{ id, name, brand, tenant_category, member_count, price_range { min, max }, total_stock }]
  families(params = {}) {
    return tenantClient.get("/product-families", { params });
  },
  // owner, manager · { name?, brand?, tenant_category_id? }
  updateFamily(id, body) {
    return tenantClient.patch(`/product-families/${id}`, body);
  },
  // Standalone products that look like sizes of one product: [{ signature, suggested_name, product_ids, products }]
  familySuggestions() {
    return tenantClient.get("/product-families/suggestions");
  },
  // owner, manager · { name, product_ids (2+) } → makes the family
  acceptFamilySuggestion(body) {
    return tenantClient.post("/product-families/suggestions/accept", body);
  },
  // owner, manager · { product_ids } → never suggested again
  dismissFamilySuggestion(body) {
    return tenantClient.post("/product-families/suggestions/dismiss", body);
  },

  // ---- Products summary and family map (Prompt 21, QA PL; live 29 Nov 2026) ----
  // If one ever answers 404 / 405 the page shows "Waiting for the API" in its place.
  //   summary  GET /products/summary?branch_id → { data: { products, services, bundles, supplies, stopped,
  //            low_stock, out_of_stock, stock_value (null without cost rights), no_cost, expiring_30,
  //            families, sizes, sold_as_tots } }, each { value, previous } (previous = 30 days ago)
  //   familyMap GET /product-families/map?days=30&branch_id → { data: [{ category, families: [{ id, name,
  //            units_sold, stock_value, sizes: [{ id, label, units_sold, stock_state, price_per_100 }] }] }] }
  summary(params = {}) {
    return tenantClient.get("/products/summary", { params });
  },
  familyMap(params = {}) {
    return tenantClient.get("/product-families/map", { params });
  },

  // ---- Item history & audit (29 Nov 2026; Prompt 23, QA IH) ----
  // Price-change log (exists today): GET /products/{id}/price-history ->
  //   { data: [{ id, scope, old_price, new_price, pack_name, branch, changed_by, created_at }] }
  priceHistory(id) {
    return tenantClient.get(`/products/${id}/price-history`);
  },
  // The merged timeline (owner/manager): price + stock + edits + refused + composition.
  //   GET /products/{id}/history?types=&before=&per_page -> { data: [entry], meta: { next_before } }
  // Until Antigravity ships it this 404s and the History tab falls back to priceHistory + the
  // product's movements. entry = { id, at, type, title, lines?[{label,from,to}], text?, actor, branch, result, reason }
  history(id, params = {}) {
    return tenantClient.get(`/products/${id}/history`, { params });
  },
  // Shop-wide logs feed for the Products & Prices "Logs" tab (Prompt 23, QA IH): the same merged
  // timeline across every product, each entry carrying its product. 404s until Antigravity ships it,
  // then the tab falls back to the business activity feed filtered to product events.
  //   GET /products/history?types=&q=&before=&per_page -> { data: [entry + product{id,name}], meta: { next_before } }
  shopHistory(params = {}) {
    return tenantClient.get(`/products/history`, { params });
  },
  // Fallback source that already exists: the business activity log filtered to product events.
  //   GET /activity?kind=products&q=&per_page&page -> { data: [{ at, verb, what, changes[], who, result, reason,
  //                                                               subject_type, subject_id }], meta: { current_page, last_page } }
  activityLogs(params = {}) {
    return tenantClient.get(`/activity`, { params });
  },

  // ---- Product details page (30 Nov 2026; Prompt 24/25, QA EP) ----
  // These 404 until Antigravity ships them; the page falls back to what the detail
  // endpoint + /history already give (recent movements, stock per branch).
  //   stats         GET /products/{id}/stats -> { units_sold, avg_per_day, popularity_score,
  //                 popularity_rank, stock_cover_days, trend }
  //   sales         GET /products/{id}/sales?from=&to=&group_by=day|weekday|pack|branch
  //   stockCalendar GET /products/{id}/stock-calendar?from=&to= -> per-day { date, opening,
  //                 closing, received, sold, adjusted, net }
  //   boughtWith    GET /products/{id}/bought-with?days=&limit= -> [{ id/product_id, name,
  //                 price, image_url, bills_count }]
  stats(id) {
    return tenantClient.get(`/products/${id}/stats`);
  },
  sales(id, params = {}) {
    return tenantClient.get(`/products/${id}/sales`, { params });
  },
  stockCalendar(id, params = {}) {
    return tenantClient.get(`/products/${id}/stock-calendar`, { params });
  },
  boughtWith(id, params = {}) {
    return tenantClient.get(`/products/${id}/bought-with`, { params });
  },
};
