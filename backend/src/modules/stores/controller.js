import { createStore, getOwnedStore, listOwnedStores, listPublicStores, replaceStoreImage, setStoreStatus, updateOwnedStore } from './service.js';

export async function createStoreController(req, res) { const store = await createStore(req.body, req.user._id); res.locals.auditResourceId = store.id; res.status(201).json({ success: true, data: { store } }); }
export async function listOwnedStoresController(req, res) { const stores = await listOwnedStores(req.user._id); res.json({ success: true, data: { stores } }); }
export async function getOwnedStoreController(req, res) { const store = await getOwnedStore(req.params.id, req.user._id); res.json({ success: true, data: { store } }); }
export async function updateOwnedStoreController(req, res) { const store = await updateOwnedStore(req.params.id, req.body, req.user._id); res.locals.auditResourceId = store.id; res.json({ success: true, data: { store } }); }
export async function setStoreStatusController(req, res) { const store = await setStoreStatus(req.params.id, req.body.status, req.user._id); res.locals.auditResourceId = store.id; res.json({ success: true, data: { store } }); }
export async function uploadStoreImageController(req, res) { const store = await replaceStoreImage(req.params.id, req.user._id, req.body); res.locals.auditResourceId = store.id; res.json({ success: true, data: { store } }); }
export async function listPublicStoresController(req, res) {
  const rawLimit = Number.parseInt(req.query.limit, 10);
  const stores = await listPublicStores({ search: String(req.query.search || '').slice(0, 100), state: req.query.state, city: req.query.city, limit: Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 50) : 24 });
  res.json({ success: true, data: { stores } });
}
