import { z } from 'zod';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour HH:MM time.');
const day = z.object({ closed: z.boolean(), open: time, close: time }).superRefine((value, ctx) => {
  if (!value.closed && value.open >= value.close) ctx.addIssue({ code: 'custom', path: ['close'], message: 'Closing time must be later than opening time.' });
});
const hours = z.object(Object.fromEntries(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((d) => [d, day])));
const fields = {
  name: z.string().trim().min(2).max(120), slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(140),
  description: z.string().trim().max(1500), businessId: z.string().regex(/^[a-f\d]{24}$/i),
  email: z.email().trim().toLowerCase().max(254), phone: z.string().trim().min(7).max(30),
  street: z.string().trim().min(2).max(200), state: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100), area: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().max(20).optional(), country: z.string().trim().min(2).max(100),
  hours, timezone: z.string().trim().min(1).max(80).refine((value) => {
    try { new Intl.DateTimeFormat('en', { timeZone: value }); return true; } catch { return false; }
  }, 'Enter a valid IANA timezone.'),
};
export const createStoreSchema = z.object({ ...fields, description: fields.description.default(''), country: fields.country.default('Nigeria'), timezone: fields.timezone.default('Africa/Lagos') });
export const updateStoreSchema = z.object({
  name: fields.name.optional(), slug: fields.slug.optional(), description: fields.description.optional(),
  email: fields.email.optional(), phone: fields.phone.optional(), street: fields.street.optional(),
  state: fields.state.optional(), city: fields.city.optional(), area: fields.area.optional(),
  postalCode: fields.postalCode, country: fields.country.optional(), hours: fields.hours.optional(), timezone: fields.timezone.optional(),
}).refine((value) => Object.values(value).some((item) => item !== undefined), 'Provide at least one store field to update.');
export const statusSchema = z.object({ status: z.enum(['active', 'inactive', 'draft']) });
export const imageSchema = z.object({ image: z.string().min(1), contentType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/gif']), kind: z.enum(['logo', 'cover']) });
