import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout, DashboardNotice, DashboardPanel, StatCard } from '../../components/dashboard/DashboardLayout.jsx';
import api from '../../services/api.js';

const navigation = [
  { label: 'Dashboard', to: '/vendor/dashboard' }, { label: 'My business', to: '/vendor' },
  { label: 'Business profile', to: '/vendor' }, { label: 'My store', to: '/vendor/stores' },
  { label: 'Store settings', to: '/vendor/stores' }, { label: 'Account settings', to: '/account' },
];

export default function BusinessDashboardPage() {
  const [data, setData] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const result = await api.get('/admin/business/overview'); setData(result.data.data); } catch (e) { setError(e.response?.data?.message || 'Unable to load your business dashboard.'); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  const businesses = data?.businesses || []; const stores = data?.stores || [];
  return <DashboardLayout title="Business dashboard" description="Your verification status, business profiles, and stores." navigation={navigation}>
    <DashboardNotice loading={loading} error={error} onRetry={load} />
    {!loading && !error && <>
      <div className="grid gap-3 sm:grid-cols-3"><StatCard label="Businesses" value={businesses.length} /><StatCard label="Approved businesses" value={businesses.filter((item) => item.applicationStatus === 'approved').length} /><StatCard label="Stores" value={stores.length} /></div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <DashboardPanel title="My business profiles" action={<Link to="/vendor" className="text-sm font-semibold text-[#557845]">Manage business</Link>}>
          <DashboardNotice empty={!businesses.length && 'No business applications yet. Start from the business registration page.'} />
          <div className="divide-y divide-[#edf0e9]">{businesses.map((business) => <article key={business.id} className="py-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold text-[#26352b]">{business.businessName}</h3><span className="rounded-full bg-[#f1f3ec] px-3 py-1 text-xs capitalize">{business.applicationStatus}</span></div><p className="mt-1 text-sm text-[#69776e]">{business.community?.name || 'Community not listed'} · {business.address?.city}, {business.address?.state}</p>{business.rejectionReason && <p className="mt-2 text-sm text-[#8a4d39]">Review feedback: {business.rejectionReason}</p>}</article>)}</div>
        </DashboardPanel>
        <DashboardPanel title="My stores" action={<Link to="/vendor/stores" className="text-sm font-semibold text-[#557845]">Manage stores</Link>}>
          <DashboardNotice empty={!stores.length && 'Create a store after your business profile is approved.'} />
          <div className="divide-y divide-[#edf0e9]">{stores.map((store) => <article key={store.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><h3 className="font-semibold text-[#26352b]">{store.name}</h3><p className="mt-1 text-sm text-[#69776e]">{store.address?.city}, {store.address?.state} · {store.timezone}</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-[#f1f3ec] px-3 py-1 text-xs capitalize">{store.status}</span><Link to={`/vendor/stores/${store.id}`} className="text-sm font-semibold text-[#557845]">Edit</Link></div></article>)}</div>
        </DashboardPanel>
      </div>
      {businesses.some((item) => item.applicationStatus !== 'approved') && <p className="mt-5 rounded-xl border border-[#eadfc3] bg-[#fffaf0] p-4 text-sm text-[#755d2f]">Store creation and vendor-only workflows are available after business approval. Product and inventory tools are outside this phase.</p>}
    </>}
  </DashboardLayout>;
}
