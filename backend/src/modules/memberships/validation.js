import { z } from 'zod';

export const requestMembershipSchema = z.object({
  communityId: z.string().regex(/^[a-f\d]{24}$/i, 'A valid community ID is required.'),
});

export const decideMembershipSchema = z.object({
  status: z.enum(['active', 'rejected']),
  role: z.enum(['customer', 'business_owner', 'vendor_staff', 'delivery_agent']).optional(),
  rejectionReason: z.string().trim().max(500).optional(),
}).refine(
  (value) => value.status !== 'rejected' || Boolean(value.rejectionReason?.trim()),
  { path: ['rejectionReason'], message: 'A reason is required when rejecting a membership request.' },
);
