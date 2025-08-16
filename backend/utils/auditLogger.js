const { auditLogs } = require('../data/storage');

const logFieldChange = (userId, field, oldValue, newValue) => {
  if (oldValue === newValue) return; // No change

  auditLogs.push({
    userId,
    field,
    oldValue,
    newValue,
    timestamp: new Date().toISOString(),
  });
};

// Logs all changes between old and new profile objects
const logProfileUpdate = (userId, oldProfile, newProfile) => {
  const fields = Object.keys({ ...oldProfile, ...newProfile });
  fields.forEach((field) => {
    if (oldProfile[field] !== newProfile[field]) {
      logFieldChange(userId, field, oldProfile[field], newProfile[field]);
    }
  });
};

module.exports = { logProfileUpdate, logFieldChange };