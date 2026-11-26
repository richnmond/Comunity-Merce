import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true, maxlength: 50 },
  lastName: { type: String, required: true, trim: true, maxlength: 50 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: {
    type: String,
    enum: ['customer', 'delivery_agent', 'vendor_staff', 'business_owner', 'community_admin', 'super_admin'],
    default: 'customer',
  },
  isActive: { type: Boolean, default: true },
  roleAssignedAt: Date,
  roleAssignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastLoginAt: Date,
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', userSchema);
