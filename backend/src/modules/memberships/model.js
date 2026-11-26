import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', required: true },
  status: {
    type: String,
    enum: ['pending', 'active', 'rejected', 'left'],
    required: true,
    default: 'pending',
  },
  role: {
    type: String,
    enum: ['customer', 'business_owner', 'vendor_staff', 'delivery_agent', 'community_admin'],
    default: 'customer',
  },
  requestedAt: { type: Date, required: true, default: Date.now },
  reviewedAt: Date,
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: { type: String, trim: true, maxlength: 500 },
  leftAt: Date,
}, { timestamps: true });

membershipSchema.index({ user: 1, community: 1 }, { unique: true });
membershipSchema.index({ community: 1, status: 1, requestedAt: 1 });
membershipSchema.index({ user: 1, status: 1 });

export default mongoose.models.Membership || mongoose.model('Membership', membershipSchema);
