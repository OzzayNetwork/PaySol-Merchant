import { tenantClient } from "./index";

/**
 * Tenant Sales Orders & Checkout API Client (22 Nov 2026).
 *
 *   create(data)        POST   /sales/orders
 *   list(params)        GET    /sales/orders
 *   get(id)             GET    /sales/orders/{id}
 */
export default {
  quote(data) {
    return tenantClient.post("/pricing/quote", data);
  },

  create(data) {
    return tenantClient.post("/sales/orders", data);
  },

  list(params = {}) {
    return tenantClient.get("/sales/orders", { params });
  },

  get(id) {
    return tenantClient.get(`/sales/orders/${id}`);
  },

  update(id, data) {
    return tenantClient.patch(`/sales/orders/${id}`, data);
  },

  reprint(id, format = "thermal_58") {
    return tenantClient.post(`/sales/orders/${id}/reprint`, { format });
  },

  verifyPayment(orderId, paymentId, action = "verify", note = null) {
    return tenantClient.post(`/sales/orders/${orderId}/payments/${paymentId}/verify`, {
      action,
      note,
    });
  },

  emailReport(payload) {
    return tenantClient.post("/sales/orders/export-email", payload);
  },

  issueCreditNote(orderId, payload) {
    return tenantClient.post(`/sales/orders/${orderId}/credit-notes`, payload);
  },
};
