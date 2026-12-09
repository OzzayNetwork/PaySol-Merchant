// ---------------------------------------------------------------
// Quotation status metadata — label, tone colour and Iconify icon.
// Statuses mirror the backend Quotation::STATUSES. `effective_status`
// already folds "past valid_until" into "expired" for draft/sent.
// ---------------------------------------------------------------

export const QUOTATION_STATUSES = [
  "draft",
  "sent",
  "accepted",
  "declined",
  "expired",
  "converted",
];

const STATUS_META = {
  draft: { label: "Draft", tone: "#64748b", icon: "ri:draft-line" },
  sent: { label: "Sent", tone: "#2164f3", icon: "ri:send-plane-line" },
  accepted: { label: "Accepted", tone: "#16a34a", icon: "ri:checkbox-circle-line" },
  declined: { label: "Declined", tone: "#ef4444", icon: "ri:close-circle-line" },
  expired: { label: "Expired", tone: "#f59e0b", icon: "ri:time-line" },
  converted: { label: "Converted", tone: "#8b5cf6", icon: "ri:exchange-funds-line" },
};

export function statusMeta(status) {
  const key = String(status || "draft").toLowerCase();
  return STATUS_META[key] || STATUS_META.draft;
}

// A quotation can be edited only while draft or sent (and not expired).
export function isEditable(q) {
  const s = String(q?.effective_status || q?.status || "").toLowerCase();
  return s === "draft" || s === "sent";
}
