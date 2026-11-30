import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout, DashboardNotice, DashboardPanel, StatCard } from '../../components/dashboard/DashboardLayout.jsx';
import api from '../../services/api.js';

const navigation = [
  { label: 'Dashboard', to: '/admin' }, { label: 'User management', to: '/admin/users' },
  { label: 'Communities', to: '/admin/management#communities' }, { label: 'Vendor applications', to: '/admin/management#vendors' },
  { label: 'Stores', to: '/admin/stores' }, { label: 'Audit logs', to: '/admin/audit-logs' }, { label: 'Account settings', to: '/account' },
];
const statLabels = [['users', 'Registered users'], ['communities', 'Communities'], ['businesses', 'Businesses'], ['approvedBusinesses', 'Approved businesses'], ['pendingApplications', 'Pending applications'], ['rejectedApplications', 'Rejected applications'], ['stores', 'Stores']];

export default function PlatformDashboardPage() {
  const [data, setData] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const response = await api.get('/admin/overview'); setData(response.data.data); } catch (e) { setError(e.response?.data?.message || 'Unable to load platform statistics.'); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  return <DashboardLayout title="Platform overview" description="Platform-wide activity and administration. Statistics are loaded from the secured reporting API." navigation={navigation}>
    <DashboardNotice loading={loading} error={error} onRetry={load} />
    {!loading && !error && <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{statLabels.map(([key, label]) => <StatCard key={key} label={label} value={data?.stats?.[key]} />)}</div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <DashboardPanel title="Recent vendor registrations" action={<Link className="text-sm font-semibold text-[#557845]" to="/admin/management#vendors">Review queue</Link>}>
          <DashboardNotice empty={!data?.recentVendorRegistrations?.length && 'No business registrations yet.'} />
          <div className="divide-y divide-[#edf0e9]">{data?.recentVendorRegistrations?.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><div><p className="text-sm font-semibold text-[#26352b]">{item.name}</p><p className="mt-1 text-xs text-[#69776e]">{item.owner?.firstName} {item.owner?.lastName} · {item.community?.name || 'No community'}</p></div><span className="rounded-full bg-[#f1f3ec] px-3 py-1 text-xs capitalize">{item.status}</span></div>)}</div>
        </DashboardPanel>
        <DashboardPanel title="Recent platform activities" action={<Link className="text-sm font-semibold text-[#557845]" to="/admin/audit-logs">All audit logs</Link>}>
          <DashboardNotice empty={!data?.recentActivities?.length && 'Activity will appear here as administrative actions are recorded.'} />
          <div className="divide-y divide-[#edf0e9]">{data?.recentActivities?.map((item) => <div key={item.id} className="py-3"><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold text-[#26352b]">{item.action.replaceAll('.', ' · ')}</p><span className={`text-xs capitalize ${item.outcome === 'failure' ? 'text-[#a04737]' : 'text-[#557845]'}`}>{item.outcome}</span></div><p className="mt-1 text-xs text-[#69776e]">{item.actor ? `${item.actor.firstName} ${item.actor.lastName}` : 'Unauthenticated request'} · {new Date(item.createdAt).toLocaleString()}</p></div>)}</div>
        </DashboardPanel>
      </div>
    </>}
  </DashboardLayout>;
}
