import { tenantClient } from "./index";

/**
 * Authoritative business role & permission catalog (RoleController, 6 Dec 2026).
 * Owner and manager only (`tenant.role:owner,manager`).
 */
export default {
  roles() {
    return tenantClient.get("/roles");
  },
  permissions() {
    return tenantClient.get("/permissions");
  },
};
