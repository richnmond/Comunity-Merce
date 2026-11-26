import { z } from 'zod';

const profileFields = {
  businessName: z.string().trim().min(2).max(120),
  communityId: z.string().regex(/^[a-f\d]{24}$/i, 'Choose a valid community.'),
  businessType: z.enum(['farmer', 'retailer', 'wholesaler', 'local_business']),
  description: z.string().trim().max(1500),
  email: z.email().trim().toLowerCase().max(254),
  phone: z.string().trim().min(7).max(30),
  street: z.string().trim().min(2).max(200),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().max(20).optional(),
  country: z.string().trim().min(2).max(100),
  productCategories: z.array(z.string().trim().min(1).max(50)).min(1).max(20),
  registrationNumber: z.string().trim().max(100).optional(),
};

export const createBusinessSchema = z.object({
  ...profileFields,
  description: profileFields.description.default(''),
});

export const updateBusinessSchema = z.object({
  businessName: profileFields.businessName.optional(),
  businessType: profileFields.businessType.optional(),
  description: profileFields.description.optional(),
  email: profileFields.email.optional(),
  phone: profileFields.phone.optional(),
  street: profileFields.street.optional(),
  city: profileFields.city.optional(),
  state: profileFields.state.optional(),
  postalCode: profileFields.postalCode,
  country: profileFields.country.optional(),
  productCategories: profileFields.productCategories.optional(),
  registrationNumber: profileFields.registrationNumber,
}).refine((value) => Object.keys(value).length > 0, 'Provide at least one profile field to update.');

export const reviewBusinessSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  rejectionReason: z.string().trim().min(5).max(1000).optional(),
}).refine(
  (value) => value.status !== 'rejected' || Boolean(value.rejectionReason?.trim()),
  { path: ['rejectionReason'], message: 'A reason is required when rejecting an application.' },
);
