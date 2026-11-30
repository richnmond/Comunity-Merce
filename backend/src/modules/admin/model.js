import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  action: { type: String, required: true, trim: true, maxlength: 120 },
  resourceType: { type: String, required: true, trim: true, maxlength: 80 },
  resourceId: { type: mongoose.Schema.Types.ObjectId },
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', index: true },
  outcome: { type: String, enum: ['success', 'failure'], required: true },
  statusCode: { type: Number, required: true },
  context: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ resourceType: 1, createdAt: -1 });

export default mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
