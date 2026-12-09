import { tenantClient } from "./index";

/**
 * Tenant Credit Notes & Returns API Client (8 Dec 2026).
 * Owner & Manager access only.
 *
 *   list(params)                  GET  /credit-notes
 *   get(id)                       GET  /credit-notes/{id}
 *   create(payload)               POST /credit-notes
 *   createForOrder(orderId, body) POST /sales/orders/{id}/credit-notes
 */
export default {
  list(params = {}) {
    return tenantClient.get("/credit-notes", { params });
  },

  get(id) {
    return tenantClient.get(`/credit-notes/${id}`);
  },

  create(payload) {
    return tenantClient.post("/credit-notes", payload);
  },

  createForOrder(orderId, payload) {
    return tenantClient.post(`/sales/orders/${orderId}/credit-notes`, payload);
  },
};
