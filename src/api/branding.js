import { apiClient } from "./index";

/**
 * Public platform identity & logos uploaded in PaySol Admin
 * (Settings -> Logo Assets).
 *
 * GET /api/v1/branding -> { data: { app_name, logos, usage, resolved, ... } }
 */
export default {
  get() {
    return apiClient.get("/branding");
  },
};
