import { tenantClient } from "./index";

/**
 * Identity verification via Safaricom Phone-to-ID KYC (IdentityController).
 * Owner and manager only (`tenant.role:owner,manager`).
 */
export function getPhoneIdStatusMeta(verification) {
  const status = verification?.status || "unverified";
  switch (status) {
    case "verified":
      return {
        status,
        label: "Verified",
        buttonLabel: "Phone verified",
        icon: "ri:shield-check-fill",
        iconClass: "text-success",
        badgeClass: "bg-success-subtle text-success",
        buttonClass: "btn-soft-success border border-success-subtle",
      };
    case "mismatch":
      return {
        status,
        label: "Mismatch",
        buttonLabel: "ID mismatch",
        icon: "ri:close-circle-fill",
        iconClass: "text-danger",
        badgeClass: "bg-danger-subtle text-danger",
        buttonClass: "btn-soft-danger border border-danger-subtle",
      };
    case "stale":
      return {
        status,
        label: "Needs re-check",
        buttonLabel: "Re-verify phone",
        icon: "ri:alert-fill",
        iconClass: "text-warning",
        badgeClass: "bg-warning-subtle text-warning",
        buttonClass: "btn-soft-warning border border-warning-subtle",
      };
    case "failed":
      return {
        status,
        label: "Check failed",
        buttonLabel: "Retry verify",
        icon: "ri:error-warning-line",
        iconClass: "text-warning",
        badgeClass: "bg-warning-subtle text-warning",
        buttonClass: "btn-soft-warning border border-warning-subtle",
      };
    default:
      return {
        status: "unverified",
        label: "Not verified",
        buttonLabel: "Verify phone & ID",
        icon: "ri:shield-check-line",
        iconClass: "text-primary",
        badgeClass: "bg-light text-muted border",
        buttonClass: "btn-soft-primary border border-primary-subtle",
      };
  }
}

export default {
  verifyPhoneId(body) {
    return tenantClient.post("/identity/verify-phone-id", body);
  },
};
