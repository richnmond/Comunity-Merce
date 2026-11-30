import { useCallback, useEffect, useState } from 'react';
import { DashboardLayout, DashboardNotice, DashboardPanel } from '../../components/dashboard/DashboardLayout.jsx';
import api from '../../services/api.js';

const navigation = [{ label: 'Dashboard', to: '/admin' }, { label: 'User management', to: '/admin/users' }, { label: 'Communities', to: '/admin/management#communities' }, { label: 'Vendor applications', to: '/admin/management#vendors' }, { label: 'Stores', to: '/admin/stores' }, { label: 'Audit logs', to: '/admin/audit-logs' }, { label: 'Account settings', to: '/account' }];
export default function PlatformStoresPage() {
  const [stores, setStores] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const response = await api.get('/admin/stores'); setStores(response.data.data.stores); } catch (e) { setError(e.response?.data?.message || 'Unable to load platform stores.'); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  return <DashboardLayout title="Platform stores" description="Review store ownership, locations, and publishing state across the platform." navigation={navigation}><DashboardPanel title={`${stores.length} stores`}><DashboardNotice loading={loading} error={error} onRetry={load} empty={!loading && !error && !stores.length ? 'No stores have been created.' : undefined} />{!loading && !error && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{stores.map((store) => <article key={store.id} className="rounded-xl border border-[#edf0e9] p-4"><div className="flex items-center justify-between gap-2"><h2 className="font-semibold text-[#26352b]">{store.name}</h2><span className="rounded-full bg-[#f1f3ec] px-2.5 py-1 text-xs capitalize">{store.status}</span></div><p className="mt-2 text-sm text-[#69776e]">{store.city}, {store.state}</p><p className="mt-2 text-xs text-[#69776e]">Owner: {store.owner ? `${store.owner.firstName} ${store.owner.lastName} · ${store.owner.email}` : 'Account unavailable'}</p></article>)}</div>}</DashboardPanel></DashboardLayout>;
}
