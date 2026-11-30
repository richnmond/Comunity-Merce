import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api.js';

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const blankHours = Object.fromEntries(dayNames.map((day) => [day.toLowerCase(), { closed: day === 'Sunday', open: '09:00', close: '17:00' }]));
const blank = { name: '', slug: '', description: '', businessId: '', email: '', phone: '', street: '', state: '', city: '', area: '', postalCode: '', country: 'Nigeria', timezone: 'Africa/Lagos', hours: blankHours };
const fields = [['name', 'Store name'], ['slug', 'Store slug'], ['email', 'Business email'], ['phone', 'Contact phone'], ['street', 'Street address'], ['state', 'State'], ['city', 'City'], ['area', 'Area / neighbourhood'], ['postalCode', 'Postal code (optional)'], ['country', 'Country']];
const inputClass = 'mt-2 w-full rounded-xl border border-[#dfe4d8] bg-white px-4 py-3 text-sm outline-none focus:border-[#557845]';
const resolveAssetUrl = (value) => value?.startsWith('/uploads/') ? `${(import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/api\/v1\/?$/, '')}${value}` : value;

export default function StoreManagementPage() {
  const { id } = useParams(); const navigate = useNavigate(); const isNew = useLocation().pathname.endsWith('/new');
  const [stores, setStores] = useState([]); const [businesses, setBusinesses] = useState([]);
  const [form, setForm] = useState(blank); const [store, setStore] = useState(null);
  const [logo, setLogo] = useState(null); const [cover, setCover] = useState(null);
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false);
  const editing = Boolean(id);

  async function reload() {
    setLoading(true);
    try {
      const [mine, businessResult] = await Promise.all([api.get('/stores/mine'), api.get('/businesses/mine')]);
      setStores(mine.data.data.stores.map((item) => ({ ...item, logo: resolveAssetUrl(item.logo), coverImage: resolveAssetUrl(item.coverImage) }))); setBusinesses(businessResult.data.data.businesses.filter((business) => business.applicationStatus === 'approved'));
      if (id) {
        const result = await api.get(`/stores/${id}`); const current = result.data.data.store; setStore(current);
        setForm({ ...blank, ...current, logo: resolveAssetUrl(current.logo), coverImage: resolveAssetUrl(current.coverImage), businessId: current.businessId, email: current.contact.email, phone: current.contact.phone,
          street: current.address.street, state: current.address.state, city: current.address.city, area: current.address.area,
          postalCode: current.address.postalCode || '', country: current.address.country || 'Nigeria', hours: current.hours });
      }
    } catch (error) { toast.error(error.response?.data?.message || 'Unable to load stores.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { reload(); }, [id]);
  function setField(event) {
    const { name, value } = event.target;
    setForm((previous) => name === 'name' && !editing
      ? { ...previous, name: value, slug: value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
      : { ...previous, [name]: value });
  }
  function setDay(day, property, value) {
    setForm((previous) => ({ ...previous, hours: { ...previous.hours, [day]: { ...previous.hours[day], [property]: value } } }));
  }
  async function uploadImage(storeId, file, kind) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size > 5 * 1024 * 1024) throw new Error(`${kind === 'logo' ? 'Logo' : 'Cover'} must be JPG, PNG, WEBP or GIF and at most 5 MB.`);
    const image = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('Could not read the selected image.')); reader.readAsDataURL(file); });
    await api.post(`/stores/${storeId}/images`, { image, contentType: file.type, kind });
  }
  async function save(event) {
    event.preventDefault(); setSaving(true);
    try {
      let storeId = id;
      const payload = { ...form, postalCode: form.postalCode || undefined };
      if (editing) { await api.patch(`/stores/${id}`, payload); }
      else { const created = await api.post('/stores', payload); storeId = created.data.data.store.id; }
      await uploadImage(storeId, logo, 'logo'); await uploadImage(storeId, cover, 'cover');
      setLogo(null); setCover(null);
      toast.success(editing ? 'Store updated.' : 'Store created as a draft.'); navigate('/vendor/stores');
    } catch (error) { toast.error(error.response?.data?.message || error.message || 'Unable to save store.'); }
    finally { setSaving(false); }
  }
  async function changeStatus(target, storeId = id) {
    if (!window.confirm(`${target === 'active' ? 'Activate' : target === 'inactive' ? 'Deactivate' : 'Return to draft'} this store?`)) return;
    try { const result = await api.patch(`/stores/${storeId}/status`, { status: target }); if (storeId === id) setStore(result.data.data.store); toast.success(`Store ${target === 'active' ? 'activated' : target === 'inactive' ? 'deactivated' : 'saved as draft'}.`); await reload(); }
    catch (error) { toast.error(error.response?.data?.message || 'Unable to update store status.'); }
  }

  if (loading) return <section className="mx-auto max-w-6xl px-5 py-12 text-sm text-[#69776e]">Loading your stores...</section>;
  if (!editing && !isNew) return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#557845]">Seller workspace</p><h1 className="mt-2 text-3xl font-semibold">My stores</h1><p className="mt-2 text-sm text-[#69776e]">Manage your storefronts, branding, hours, and visibility.</p></div><Link to="/vendor/stores/new" className="rounded-full bg-[#17251d] px-5 py-3 text-sm font-semibold text-white">Create a store</Link></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{stores.map((item) => <article key={item.id} className="overflow-hidden rounded-[22px] border border-[#e3e7dc] bg-white">{item.coverImage ? <img src={item.coverImage} alt="" className="h-36 w-full object-cover" /> : <div className="h-36 bg-[#e8eddf]" />}<div className="p-5"><div className="flex items-center justify-between gap-2"><h2 className="font-semibold">{item.name}</h2><span className="rounded-full bg-[#f1f3ec] px-3 py-1 text-xs capitalize">{item.status}</span></div><p className="mt-2 text-sm text-[#69776e]">{item.address.city}, {item.address.state} · {item.isOpen ? 'Open now' : 'Closed'}</p><div className="mt-4 flex gap-2"><Link to={`/vendor/stores/${item.id}`} className="rounded-full border border-[#dfe4d8] px-4 py-2 text-sm font-semibold">Manage</Link>{item.status === 'active' ? <button onClick={() => changeStatus('inactive', item.id)} className="rounded-full border border-[#dfe4d8] px-4 py-2 text-sm">Deactivate</button> : <button onClick={() => changeStatus('active', item.id)} className="rounded-full bg-[#557845] px-4 py-2 text-sm font-semibold text-white">Activate</button>}</div></div></article>)}{stores.length === 0 && <div className="rounded-[22px] border border-dashed border-[#cfd8c8] p-10 text-sm text-[#69776e] sm:col-span-2 lg:col-span-3">You have no stores yet. Create one to start setting up your storefront.</div>}</div>
    </section>
  );

  if (isNew) return (
    <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8"><Link to="/vendor/stores" className="text-sm font-semibold text-[#557845]">← My stores</Link><h1 className="mt-4 text-3xl font-semibold">Create a store</h1><p className="mt-2 text-sm text-[#69776e]">New stores begin in draft status and stay private until activated.</p>
      {businesses.length === 0 ? <div className="mt-8 rounded-2xl border border-[#e3e7dc] bg-white p-6 text-sm">An approved business profile is required before creating a store. <Link className="font-semibold text-[#557845] underline" to="/vendor">Manage business applications</Link></div> : <StoreForm form={form} setField={setField} setDay={setDay} businesses={businesses} logo={logo} cover={cover} setLogo={setLogo} setCover={setCover} save={save} saving={saving} editing={false} />}
    </section>
  );
  if (!store) return <section className="mx-auto max-w-4xl px-5 py-12"><h1 className="text-2xl font-semibold">Store not found</h1><Link to="/vendor/stores" className="mt-4 inline-block text-[#557845]">Return to My Stores</Link></section>;
  return <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8"><Link to="/vendor/stores" className="text-sm font-semibold text-[#557845]">← My stores</Link><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-semibold">{store.name}</h1><p className="mt-1 text-sm text-[#69776e]">{store.isOpen ? 'Open now' : 'Closed'} · <span className="capitalize">{store.status}</span></p></div><button onClick={() => changeStatus(store.status === 'active' ? 'inactive' : 'active')} className="rounded-full bg-[#557845] px-5 py-3 text-sm font-semibold text-white">{store.status === 'active' ? 'Deactivate store' : 'Activate store'}</button></div><StoreForm form={form} setField={setField} setDay={setDay} businesses={businesses} logo={logo} cover={cover} setLogo={setLogo} setCover={setCover} save={save} saving={saving} editing /></section>;
}

function StoreForm({ form, setField, setDay, businesses, logo, cover, setLogo, setCover, save, saving, editing }) {
  const logoPreview = useMemo(() => logo ? URL.createObjectURL(logo) : '', [logo]);
  const coverPreview = useMemo(() => cover ? URL.createObjectURL(cover) : '', [cover]);
  useEffect(() => () => { if (logoPreview) URL.revokeObjectURL(logoPreview); if (coverPreview) URL.revokeObjectURL(coverPreview); }, [logoPreview, coverPreview]);
  return <form onSubmit={save} className="mt-7 grid gap-5 rounded-[24px] border border-[#e3e7dc] bg-white p-5 sm:grid-cols-2 sm:p-7">
    {!editing && <label className="text-sm font-semibold sm:col-span-2">Approved business profile<select className={inputClass} name="businessId" value={form.businessId} onChange={setField} required><option value="">Select a business</option>{businesses.map((b) => <option key={b.id} value={b.id}>{b.businessName}</option>)}</select></label>}
    {fields.map(([name, label]) => <label key={name} className={`text-sm font-semibold ${['street'].includes(name) ? 'sm:col-span-2' : ''}`}>{label}<input className={inputClass} name={name} value={form[name] || ''} onChange={setField} required={!['postalCode'].includes(name)} type={name === 'email' ? 'email' : name === 'phone' ? 'tel' : 'text'} readOnly={name === 'slug' && !editing} maxLength={name === 'slug' ? 140 : undefined} /></label>)}
    <label className="text-sm font-semibold sm:col-span-2">Store description<textarea className={inputClass} rows="3" name="description" value={form.description} onChange={setField} maxLength="1500" /></label>
    <label className="text-sm font-semibold">Timezone<input className={inputClass} name="timezone" value={form.timezone} onChange={setField} required placeholder="Africa/Lagos" /></label>
    {['logo', 'cover'].map((kind) => { const src = kind === 'logo' ? logoPreview || form.logo : coverPreview || form.coverImage; return <label key={kind} className="text-sm font-semibold capitalize">Store {kind} (JPG, PNG, WEBP or GIF · max 5 MB)<input className={`${inputClass} p-2`} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => (kind === 'logo' ? setLogo(e.target.files[0]) : setCover(e.target.files[0]))} />{src && <img className={`mt-3 ${kind === 'logo' ? 'size-24 rounded-2xl' : 'h-28 w-full rounded-xl'} object-cover`} src={src} alt={`${kind} preview`} />}</label>; })}
    <fieldset className="sm:col-span-2"><legend className="text-sm font-semibold">Operating hours</legend><div className="mt-3 divide-y divide-[#edf0e9] rounded-xl border border-[#e3e7dc] px-4">{dayNames.map((label) => { const day = label.toLowerCase(); const hours = form.hours?.[day] || blankHours[day]; return <div key={day} className="grid items-center gap-3 py-3 sm:grid-cols-[100px_1fr_1fr_100px]"><span className="text-sm font-medium">{label}</span><label className="text-xs text-[#69776e]">Opens<input className="ml-2 rounded-lg border border-[#dfe4d8] px-2 py-1 text-sm text-[#17251d]" type="time" value={hours.open} disabled={hours.closed} onChange={(e) => setDay(day, 'open', e.target.value)} /></label><label className="text-xs text-[#69776e]">Closes<input className="ml-2 rounded-lg border border-[#dfe4d8] px-2 py-1 text-sm text-[#17251d]" type="time" value={hours.close} disabled={hours.closed} onChange={(e) => setDay(day, 'close', e.target.value)} /></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={hours.closed} onChange={(e) => setDay(day, 'closed', e.target.checked)} />Closed</label></div>; })}</div></fieldset>
    <div className="flex flex-wrap gap-3 sm:col-span-2"><button disabled={saving} className="rounded-full bg-[#17251d] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">{saving ? 'Saving...' : editing ? 'Save changes' : 'Create draft store'}</button><Link to="/vendor/stores" className="rounded-full border border-[#dfe4d8] px-6 py-3 text-sm font-semibold">Cancel</Link></div>
  </form>;
}
