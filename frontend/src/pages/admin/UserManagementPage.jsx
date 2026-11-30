import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { DashboardLayout, DashboardNotice, DashboardPanel } from '../../components/dashboard/DashboardLayout.jsx';
import api from '../../services/api.js';

const navigation = [{ label: 'Dashboard', to: '/admin' }, { label: 'User management', to: '/admin/users' }, { label: 'Communities', to: '/admin/management#communities' }, { label: 'Vendor applications', to: '/admin/management#vendors' }, { label: 'Stores', to: '/admin/stores' }, { label: 'Audit logs', to: '/admin/audit-logs' }, { label: 'Account settings', to: '/account' }];
const roles = ['customer', 'business_owner', 'vendor_staff', 'delivery_agent', 'community_admin', 'super_admin'];

export default function UserManagementPage() {
  const [users, setUsers] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const response = await api.get('/users'); setUsers(response.data.data.users); } catch (e) { setError(e.response?.data?.message || 'Unable to load users.'); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  async function changeRole(user, role) {
    if (role === user.role || !window.confirm(`Change ${user.firstName} ${user.lastName}'s role to ${role.replaceAll('_', ' ')}?`)) return;
    try { const response = await api.patch(`/users/${user.id}/role`, { role }); setUsers((items) => items.map((item) => item.id === user.id ? response.data.data.user : item)); toast.success('User role updated.'); }
    catch (e) { toast.error(e.response?.data?.message || 'Unable to update user role.'); }
  }
  async function toggleStatus(user) {
    const next = !user.isActive;
    if (!window.confirm(`${next ? 'Reactivate' : 'Deactivate'} ${user.firstName} ${user.lastName}'s account?`)) return;
    try { const response = await api.patch(`/users/${user.id}/status`, { isActive: next }); setUsers((items) => items.map((item) => item.id === user.id ? response.data.data.user : item)); toast.success(`Account ${next ? 'reactivated' : 'deactivated'}.`); }
    catch (e) { toast.error(e.response?.data?.message || 'Unable to update account status.'); }
  }
  return <DashboardLayout title="User management" description="Manage platform roles and account access. Role changes take effect on subsequent authenticated requests." navigation={navigation}><DashboardPanel title={`${users.length} registered users`}><DashboardNotice loading={loading} error={error} onRetry={load} empty={!loading && !error && !users.length ? 'No users registered.' : undefined} />{!loading && !error && <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="text-xs uppercase tracking-wide text-[#778178]"><tr><th className="py-3 pr-4">User</th><th className="py-3 pr-4">Role</th><th className="py-3 pr-4">Status</th><th className="py-3">Account access</th></tr></thead><tbody className="divide-y divide-[#edf0e9]">{users.map((user) => <tr key={user.id}><td className="py-4 pr-4"><p className="font-semibold text-[#26352b]">{user.firstName} {user.lastName}</p><p className="text-xs text-[#69776e]">{user.email}</p></td><td className="py-4 pr-4"><select value={user.role} onChange={(event) => changeRole(user, event.target.value)} className="rounded-lg border border-[#dfe4d8] bg-white px-2 py-2 text-xs">{roles.map((role) => <option key={role} value={role}>{role.replaceAll('_', ' ')}</option>)}</select></td><td className="py-4 pr-4 capitalize">{user.isActive ? 'Active' : 'Inactive'}</td><td className="py-4"><button onClick={() => toggleStatus(user)} className="rounded-full border border-[#dfe4d8] px-3 py-2 text-xs font-semibold">{user.isActive ? 'Deactivate' : 'Reactivate'}</button></td></tr>)}</tbody></table></div>}</DashboardPanel></DashboardLayout>;
}
