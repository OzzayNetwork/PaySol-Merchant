import { tenantClient } from "./index";

/**
 * Tenant Customers API Client (22 Nov 2026; summary + update 8 Dec 2026).
 *
 *   list(params)        GET    /customers?search=&risk_tier=&customer_type=&gender=&birth_month=&attention=1
 *   summary()           GET    /customers/summary     whole-book stat-card figures
 *   create(data)        POST   /customers
 *   get(id)             GET    /customers/{id}
 *   update(id, data)    PATCH  /customers/{id}        profile only (never balances/loyalty)
 */
export default {
  list(params = {}) {
    return tenantClient.get("/customers", { params });
  },

  summary() {
    return tenantClient.get("/customers/summary");
  },

  // Insights tab charts. params: { from, to } (yyyy-mm-dd, from the shared date picker; grouped by
  // month) or { months } (3–24, the older form). Walk-ins, buyers, cohorts, staff, owed, mix, birthdays.
  insights(params = { months: 12 }) {
    return tenantClient.get("/customers/insights", { params: typeof params === "number" ? { months: params } : params });
  },

  create(data) {
    return tenantClient.post("/customers", data);
  },

  get(id) {
    return tenantClient.get(`/customers/${id}`);
  },

  update(id, data) {
    return tenantClient.patch(`/customers/${id}`, data);
  },
};
