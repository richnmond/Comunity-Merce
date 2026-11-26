import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Store from './model.js';
import Business from '../businesses/model.js';

const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const storageDir = fileURLToPath(new URL('../../../storage/store-images/', import.meta.url));
const fail = (message, statusCode) => Object.assign(new Error(message), { statusCode });
function connected() { if (mongoose.connection.readyState !== 1) throw fail('Store service is unavailable because MongoDB is disconnected.', 503); }
function currentlyOpen(store, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: store.timezone, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const schedule = store.hours?.[value.weekday.toLowerCase()];
  const time = `${value.hour}:${value.minute}`;
  return store.status === 'active' && Boolean(schedule && !schedule.closed && schedule.open <= time && time < schedule.close);
}
function present(store) {
  return { id: String(store._id), ownerId: String(store.owner), businessId: String(store.business), name: store.name, slug: store.slug,
    description: store.description, logo: store.logo, coverImage: store.coverImage, contact: store.contact, address: store.address,
    hours: store.hours, timezone: store.timezone, status: store.status, isOpen: currentlyOpen(store), createdAt: store.createdAt, updatedAt: store.updatedAt };
}
function ownedQuery(id, ownerId) {
  if (!mongoose.isValidObjectId(id)) throw fail('Store not found.', 404);
  return Store.findOne({ _id: id, owner: ownerId });
}
export async function createStore(input, ownerId) {
  connected();
  const business = await Business.findOne({ _id: input.businessId, owner: ownerId, applicationStatus: 'approved' }).select('_id');
  if (!business) throw fail('An approved business profile owned by you is required to create a store.', 403);
  const { businessId, name, slug, description, email, phone, street, state, city, area, postalCode, country, hours, timezone } = input;
  const store = await Store.create({ owner: ownerId, business: businessId, name, slug, description, contact: { email, phone }, address: { street, state, city, area, postalCode, country }, hours, timezone, status: 'draft' });
  return present(store);
}
export async function listOwnedStores(ownerId) {
  connected(); return (await Store.find({ owner: ownerId }).sort({ createdAt: -1 })).map(present);
}
export async function getOwnedStore(id, ownerId) {
  connected(); const store = await ownedQuery(id, ownerId); if (!store) throw fail('Store not found.', 404); return present(store);
}
export async function updateOwnedStore(id, input, ownerId) {
  connected(); const store = await ownedQuery(id, ownerId); if (!store) throw fail('Store not found.', 404);
  for (const key of ['name', 'slug', 'description', 'hours', 'timezone']) if (input[key] !== undefined) store[key] = input[key];
  for (const key of ['email', 'phone']) if (input[key] !== undefined) store.contact[key] = input[key];
  for (const key of ['street', 'state', 'city', 'area', 'postalCode', 'country']) if (input[key] !== undefined) store.address[key] = input[key];
  await store.save(); return present(store);
}
export async function setStoreStatus(id, status, ownerId) {
  connected(); const store = await ownedQuery(id, ownerId); if (!store) throw fail('Store not found.', 404);
  store.status = status; await store.save(); return present(store);
}
export async function listPublicStores({ search = '', state, city, limit = 24 }) {
  connected(); const filter = { status: 'active' };
  if (search) filter.$text = { $search: search };
  if (state) filter['address.state'] = new RegExp(`^${state.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  if (city) filter['address.city'] = new RegExp(`^${city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  const rows = await Store.find(filter).sort({ createdAt: -1 }).limit(limit);
  return rows.map((row) => { const item = present(row); delete item.ownerId; delete item.businessId; delete item.contact; return item; });
}
export async function replaceStoreImage(id, ownerId, { image, contentType, kind }) {
  connected(); const store = await ownedQuery(id, ownerId); if (!store) throw fail('Store not found.', 404);
  const buffer = Buffer.from(image.replace(/^data:[^;]+;base64,/, ''), 'base64');
  if (!buffer.length || buffer.length > 5 * 1024 * 1024) throw fail('Image must be no larger than 5 MB.', 400);
  const signatures = { 'image/jpeg': [[0xff, 0xd8, 0xff]], 'image/png': [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]], 'image/gif': [[0x47, 0x49, 0x46, 0x38]], 'image/webp': [[0x52, 0x49, 0x46, 0x46]] };
  if (!signatures[contentType].some((signature) => signature.every((byte, index) => buffer[index] === byte)) || (contentType === 'image/webp' && buffer.toString('ascii', 8, 12) !== 'WEBP')) throw fail('Image content does not match its declared file type.', 400);
  const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp' }[contentType];
  await mkdir(storageDir, { recursive: true });
  const filename = `${randomUUID()}.${extension}`;
  await writeFile(path.join(storageDir, filename), buffer, { flag: 'wx' });
  const previous = store[kind === 'logo' ? 'logo' : 'coverImage'];
  store[kind === 'logo' ? 'logo' : 'coverImage'] = `/uploads/stores/${filename}`;
  try { await store.save(); } catch (error) { await unlink(path.join(storageDir, filename)).catch(() => {}); throw error; }
  if (previous?.startsWith('/uploads/stores/')) await unlink(path.join(storageDir, path.basename(previous))).catch(() => {});
  return present(store);
}
