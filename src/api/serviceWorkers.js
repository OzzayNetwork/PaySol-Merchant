import { tenantClient } from "./index";

/**
 * Service providers — the people who perform services and earn commission
 * (ServiceWorkerController, /api/v1/tenant/service-workers). Owner and manager
 * only for writes. A provider is either a staff login (user_id set) or a
 * login-less worker (name + phone, no user_id).
 *
 *   list(params)       GET    /service-workers        { data: [worker], meta }
 *   get(id)            GET    /service-workers/{id}    worker + services[] + documents[]
 *   create(body)       POST   /service-workers
 *       login-linked:  { user_id, branch_id?, id_number?, job_title?, name?, phone?,
 *                        services?: [{ product_id, commission?: { type, value, basis } }] }
 *       login-less:    { name, phone, id_number?, job_title?, branch_id?, services?: [...] }
 *   update(id, body)   PATCH  /service-workers/{id}    any of the above (services replaces the set)
 *   remove(id)         DELETE /service-workers/{id}
 *   pickList()         GET    /service-workers/pick-list   workers + staff logins, for "Done by"
 *
 * services[] on get = [{ product_id, name, commission: { type (percent|fixed_kes),
 *   value, basis (excl_vat|incl_vat), source: 'default' | 'override' } }]
 * The server computes every commission; the screen only sends the choices.
 *
 * Documents (sensitive PII — stored on a PRIVATE disk, owner/manager only, every
 * download logged). Same shape for a staff login and a worker, keyed by owner:
 *   staffDocuments(id)              GET    /staff/{id}/documents
 *   uploadStaffDocument(id, doc)    POST   /staff/{id}/documents
 *   workerDocuments(id)             GET    /service-workers/{id}/documents
 *   uploadWorkerDocument(id, doc)   POST   /service-workers/{id}/documents
 *       doc = { file, doc_type (id_card|kra_pin|contract|certificate|other), label? }
 *       mimes png/jpg/webp/pdf, ≤ 5 MB
 *   downloadDocument(docId)         GET    /staff-documents/{doc}/download  (blob)
 *   removeDocument(docId)           DELETE /staff-documents/{doc}
 *
 * The services and documents endpoints 404/405 until Antigravity ships them
 * (claude/30 §5); the Add Staff page treats that as "attach once the API is
 * ready" rather than failing the whole save.
 */
function documentForm({ file, doc_type, label }) {
  const fd = new FormData();
  fd.append("file", file);
  if (doc_type) fd.append("doc_type", doc_type);
  if (label) fd.append("label", label);
  return fd;
}

export default {
  list(params = {}) {
    return tenantClient.get("/service-workers", { params });
  },
  get(id) {
    return tenantClient.get(`/service-workers/${id}`);
  },
  overview(id, params = {}) {
    return tenantClient.get(`/service-workers/${id}/overview`, { params });
  },
  create(body) {
    return tenantClient.post("/service-workers", body);
  },
  update(id, body) {
    return tenantClient.patch(`/service-workers/${id}`, body);
  },
  remove(id) {
    return tenantClient.delete(`/service-workers/${id}`);
  },
  pickList(params = {}) {
    return tenantClient.get("/service-workers/pick-list", { params });
  },

  // ---- Documents ----
  staffDocuments(id) {
    return tenantClient.get(`/staff/${id}/documents`);
  },
  uploadStaffDocument(id, doc) {
    return tenantClient.post(`/staff/${id}/documents`, documentForm(doc));
  },
  workerDocuments(id) {
    return tenantClient.get(`/service-workers/${id}/documents`);
  },
  uploadWorkerDocument(id, doc) {
    return tenantClient.post(`/service-workers/${id}/documents`, documentForm(doc));
  },
  downloadDocument(docId) {
    return tenantClient.get(`/staff-documents/${docId}/download`, { responseType: "blob" });
  },
  removeDocument(docId) {
    return tenantClient.delete(`/staff-documents/${docId}`);
  },
  uploadPhoto(id, file) {
    const form = new FormData();
    form.append("profile_photo", file);
    return tenantClient.post(`/service-workers/${id}/photo`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  deletePhoto(id) {
    return tenantClient.delete(`/service-workers/${id}/photo`);
  },
};
