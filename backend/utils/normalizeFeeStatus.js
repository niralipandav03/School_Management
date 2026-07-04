const STATUS_MAP = {
  unpaid: "pending",
  pending: "pending",
  partial: "partial",
  paid: "paid",
  overdue: "overdue",
};

const normalizeFeeStatus = (status) => {
  if (!status) return "pending";
  return STATUS_MAP[String(status).toLowerCase()] ?? null;
};

module.exports = normalizeFeeStatus;
