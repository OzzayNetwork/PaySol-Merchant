import { tenantClient } from "./index";

/**
 * Tenant Quotations API Client (Sales Documents phase 1, 8 Dec 2026).
 * Priced, non-binding offers. Totals are computed server-side (same
 * PricingService + DiscountService as the Counter).
 *
 *   list(params)        GET    /quotations?search=&status=&customer_id=&from=&to=&limit=&page=
 *                              -> { data: [row], meta: { current_page,… }, summary: {…} }
 *   get(id)             GET    /quotations/{id}        -> { quotation: { …, items: [] } }
 *   create(data)        POST   /quotations             -> { quotation }
 *   update(id, data)    PATCH  /quotations/{id}        (draft / sent only)
 *   send(id)            POST   /quotations/{id}/send
 *   accept(id)          POST   /quotations/{id}/accept
 *   decline(id)         POST   /quotations/{id}/decline
 *   convert(id, body)   POST   /quotations/{id}/convert  -> { quotation, order }
 *   remove(id)          DELETE /quotations/{id}
 *   printed(id, body)   POST   /quotations/{id}/printed  { signature } (logs the print for History, 9 Dec 2026)
 *
 * Line item shape for create/update:
 *   { product_id?, name, description?, unit?, quantity, unit_price?, tax_rate?,
 *     tax_inclusive?, discount?: { type: 'percent'|'fixed_kes', value } }
 * Order discount: order_discount: { type: 'percent'|'fixed_kes', value }
 */
export default {
  list(params = {}) {
    return tenantClient.get("/quotations", { params });
  },

  get(id) {
    return tenantClient.get(`/quotations/${id}`);
  },

  create(data) {
    return tenantClient.post("/quotations", data);
  },

  update(id, data) {
    return tenantClient.patch(`/quotations/${id}`, data);
  },

  send(id) {
    return tenantClient.post(`/quotations/${id}/send`);
  },

  accept(id) {
    return tenantClient.post(`/quotations/${id}/accept`);
  },

  decline(id) {
    return tenantClient.post(`/quotations/${id}/decline`);
  },

  convert(id, body = {}) {
    return tenantClient.post(`/quotations/${id}/convert`, body);
  },

  remove(id) {
    return tenantClient.delete(`/quotations/${id}`);
  },

  // Record a print so it shows in the quotation's History (9 Dec 2026)
  printed(id, body = {}) {
    return tenantClient.post(`/quotations/${id}/printed`, body);
  },
};
