import { z } from 'zod';

export const createCommunitySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string()
    .trim()
    .toLowerCase()
    .transform((value) => value.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''))
    .pipe(z.string().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use letters and numbers separated by hyphens.'))
    .optional(),
  description: z.string().trim().max(1000).default(''),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
});

export const updateCommunitySchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(1000).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
}).refine((value) => Object.keys(value).length > 0, 'Provide at least one field to update.');

export const statusCommunitySchema = z.object({
  isActive: z.boolean(),
});

export const assignAdministratorSchema = z.object({
  userId: z.string().regex(/^[a-f\d]{24}$/i, 'A valid MongoDB user ID is required.'),
});
