import mongoose from 'mongoose';

const businessSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', index: true },
  businessName: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, lowercase: true, trim: true, maxlength: 140 },
  businessType: {
    type: String,
    required: true,
    enum: ['farmer', 'retailer', 'wholesaler', 'local_business'],
  },
  description: { type: String, trim: true, maxlength: 1500, default: '' },
  contact: {
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
  },
  address: {
    street: { type: String, required: true, trim: true, maxlength: 200 },
    city: { type: String, required: true, trim: true, maxlength: 100 },
    state: { type: String, required: true, trim: true, maxlength: 100 },
    postalCode: { type: String, trim: true, maxlength: 20 },
    country: { type: String, required: true, trim: true, maxlength: 100 },
  },
  productCategories: [{ type: String, trim: true, maxlength: 50 }],
  registrationNumber: { type: String, trim: true, maxlength: 100 },
  applicationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    required: true,
  },
  rejectionReason: { type: String, trim: true, maxlength: 1000 },
  reviewedAt: Date,
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  applicationHistory: [{
    status: { type: String, enum: ['pending', 'approved', 'rejected'], required: true },
    reason: { type: String, trim: true, maxlength: 1000 },
    changedAt: { type: Date, required: true, default: Date.now },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  }],
  submittedAt: { type: Date, required: true, default: Date.now },
}, { timestamps: true });

businessSchema.index({ owner: 1, slug: 1 }, { unique: true });
businessSchema.index({ applicationStatus: 1, submittedAt: -1 });

export default mongoose.models.Business || mongoose.model('Business', businessSchema);
