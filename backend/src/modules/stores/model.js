import mongoose from 'mongoose';

const daySchema = new mongoose.Schema({
  closed: { type: Boolean, default: false },
  open: { type: String, default: '09:00' },
  close: { type: String, default: '17:00' },
}, { _id: false });

const storeSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  slug: { type: String, required: true, lowercase: true, trim: true, maxlength: 140 },
  description: { type: String, trim: true, maxlength: 1500, default: '' },
  logo: { type: String, default: '' },
  coverImage: { type: String, default: '' },
  contact: {
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
  },
  address: {
    street: { type: String, required: true, trim: true, maxlength: 200 },
    state: { type: String, required: true, trim: true, maxlength: 100 },
    city: { type: String, required: true, trim: true, maxlength: 100 },
    area: { type: String, required: true, trim: true, maxlength: 100 },
    postalCode: { type: String, trim: true, maxlength: 20 },
    country: { type: String, trim: true, maxlength: 100, default: 'Nigeria' },
  },
  hours: {
    monday: { type: daySchema, default: () => ({}) }, tuesday: { type: daySchema, default: () => ({}) },
    wednesday: { type: daySchema, default: () => ({}) }, thursday: { type: daySchema, default: () => ({}) },
    friday: { type: daySchema, default: () => ({}) }, saturday: { type: daySchema, default: () => ({}) },
    sunday: { type: daySchema, default: () => ({}) },
  },
  timezone: { type: String, default: 'Africa/Lagos', trim: true, maxlength: 80 },
  status: { type: String, enum: ['draft', 'active', 'inactive'], default: 'draft', required: true },
}, { timestamps: true });

storeSchema.index({ slug: 1 }, { unique: true });
storeSchema.index({ owner: 1, createdAt: -1 });
storeSchema.index({ status: 1, createdAt: -1 });
storeSchema.index({ name: 'text', description: 'text', 'address.city': 'text', 'address.state': 'text' });

export default mongoose.models.Store || mongoose.model('Store', storeSchema);
