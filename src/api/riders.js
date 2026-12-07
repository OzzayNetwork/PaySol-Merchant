import { tenantClient } from "./index";

/**
 * Reusable Riders, Vehicles & Delivery Providers API client.
 */
export default {
  list(params = {}) {
    return tenantClient.get("/riders", { params });
  },

  show(riderId) {
    return tenantClient.get(`/riders/${riderId}`);
  },

  create(data) {
    return tenantClient.post("/riders", data);
  },

  update(riderId, data) {
    return tenantClient.patch(`/riders/${riderId}`, data);
  },

  addVehicle(riderId, data) {
    return tenantClient.post(`/riders/${riderId}/vehicles`, data);
  },

  setPrimaryVehicle(riderId, vehicleId) {
    return tenantClient.patch(`/riders/${riderId}/vehicles/${vehicleId}/primary`);
  },

  removeVehicle(riderId, vehicleId) {
    return tenantClient.delete(`/riders/${riderId}/vehicles/${vehicleId}`);
  },

  providers() {
    return tenantClient.get("/delivery-providers");
  },

  createProvider(name) {
    return tenantClient.post("/delivery-providers", { name });
  },
};
