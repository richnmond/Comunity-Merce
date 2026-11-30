import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout, DashboardNotice, DashboardPanel, StatCard } from '../../components/dashboard/DashboardLayout.jsx';
import api from '../../services/api.js';

const navigation = [
  { label: 'Dashboard', to: '/community-admin' }, { label: 'Community members', to: '/admin/management#memberships' },
  { label: 'Membership requests', to: '/admin/management#memberships' }, { label: 'Vendor applications', to: '/admin/management#vendors' },
  { label: 'Community businesses', to: '/admin/management#vendors' }, { label: 'Community settings', to: '/admin/management#communities' },
  { label: 'Profile settings', to: '/account' },
];
const cards = [['totalMembers', 'Active members'], ['pendingMemberships', 'Pending join requests'], ['businesses', 'Businesses'], ['approvedBusinesses', 'Approved businesses'], ['pendingApplications', 'Pending applications'], ['rejectedApplications', 'Rejected applications']];

export default function CommunityDashboardPage() {
  const [communities, setCommunities] = useState([]); const [selected, setSelected] = useState('');
  const [data, setData] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const loadCommunities = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await api.get('/communities'); const rows = response.data.data.communities; setCommunities(rows); const chosen = rows.find((row) => row.id === selected)?.id || rows[0]?.id || ''; setSelected(chosen); if (!chosen) { setData(null); setLoading(false); return; } const dashboard = await api.get(`/admin/community/${chosen}/overview`); setData(dashboard.data.data); }
    catch (e) { setError(e.response?.data?.message || 'Unable to load your assigned community.'); }
    finally { setLoading(false); }
  }, [selected]);
  const loadSelected = useCallback(async () => {
    if (!selected) return;
    setLoading(true); setError('');
    try { const response = await api.get(`/admin/community/${selected}/overview`); setData(response.data.data); }
    catch (e) { setError(e.response?.data?.message || 'Unable to load this community dashboard.'); }
    finally { setLoading(false); }
  }, [selected]);
  useEffect(() => { loadCommunities(); }, []);
  useEffect(() => { if (selected && communities.some((item) => item.id === selected)) loadSelected(); }, [selected]);

  return <DashboardLayout title={data?.community?.name || 'Community dashboard'} description="Membership and business activity for communities assigned to your administrator account." navigation={navigation}>
    <div className="mb-5 flex flex-col gap-2 sm:max-w-md"><label className="text-sm font-semibold text-[#33433a]" htmlFor="community-choice">Assigned community</label><select id="community-choice" value={selected} onChange={(event) => setSelected(event.target.value)} className="rounded-xl border border-[#dfe4d8] bg-white px-4 py-3 text-sm"><option value="">Choose a community</option>{communities.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
    <DashboardNotice loading={loading} error={error} onRetry={loadCommunities} empty={!loading && !error && !communities.length ? 'No community is assigned to your account. Ask a Super Admin to assign one.' : undefined} />
    {!loading && !error && data && <>
      <div className="mb-5 rounded-[20px] border border-[#e3e7dc] bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-[#17251d]">/{data.community.slug}</h2><p className="mt-1 text-sm text-[#69776e]">{[data.community.location?.city, data.community.location?.state].filter(Boolean).join(', ') || data.community.description || 'Community information'}</p></div><span className="rounded-full bg-[#edf2e7] px-3 py-1 text-xs font-semibold text-[#35572f]">{data.community.isActive ? 'Active' : 'Inactive'}</span></div></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{cards.map(([key, label]) => <StatCard key={key} label={label} value={data.stats?.[key]} />)}</div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2"><DashboardPanel title="Recent community activity"><DashboardNotice empty={!data.recentActivities?.length && 'No recent administrative activity for this community.'} /><div className="divide-y divide-[#edf0e9]">{data.recentActivities?.map((item) => <div key={item.id} className="py-3"><p className="text-sm font-semibold text-[#26352b]">{item.action.replaceAll('.', ' · ')}</p><p className="mt-1 text-xs text-[#69776e]">{item.actor ? `${item.actor.firstName} ${item.actor.lastName}` : 'Unknown actor'} · {new Date(item.createdAt).toLocaleString()}</p></div>)}</div></DashboardPanel><DashboardPanel title="Community administration"><p className="text-sm leading-6 text-[#69776e]">Review requests and vendor applications only within this assigned community.</p><div className="mt-4 flex flex-wrap gap-2"><Link to="/admin/management#memberships" className="rounded-full bg-[#17251d] px-4 py-2 text-sm font-semibold text-white">Manage members</Link><Link to="/admin/management#vendors" className="rounded-full border border-[#dfe4d8] px-4 py-2 text-sm font-semibold">Review vendors</Link></div></DashboardPanel></div>
    </>}
  </DashboardLayout>;
}
