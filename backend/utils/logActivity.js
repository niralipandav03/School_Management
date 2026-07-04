const Activity = require("../models/Activity");

const logActivity = async (action, performedBy, entity, entityId, details) => {
  try {
    await Activity.create({ action, performedBy, entity, entityId, details });
  } catch {
    // non-blocking
  }
};

module.exports = logActivity;
