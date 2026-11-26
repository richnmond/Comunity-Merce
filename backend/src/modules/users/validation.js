import { z } from 'zod';

export const roleSchema = z.object({
  role: z.enum([
    'customer',
    'delivery_agent',
    'vendor_staff',
    'business_owner',
    'community_admin',
    'super_admin',
  ]),
});

export const statusSchema = z.object({
  isActive: z.boolean(),
});
