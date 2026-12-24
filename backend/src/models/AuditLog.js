const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  action: { type: String, required: true, trim: true, maxlength: 120 },
  resource: { type: String, required: true, trim: true, maxlength: 80 },
  resourceId: { type: String, default: '', maxlength: 120 },
  actor: { type: String, default: 'admin-console', maxlength: 160 },
  method: { type: String, required: true, maxlength: 12 },
  changedFields: { type: [String], default: [] },
  route: { type: String, required: true, maxlength: 300 }
}, { timestamps: true });

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ resource: 1, createdAt: -1 });

module.exports = mongoose.model('AuditLog', AuditLogSchema);
