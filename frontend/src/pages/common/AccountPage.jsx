import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { DashboardLayout, DashboardPanel } from '../../components/dashboard/DashboardLayout.jsx';

export default function AccountPage() {
  const { user } = useAuth();
  const navigation = [{ label: 'Account settings', to: '/account' }, { label: 'My dashboard', to: user?.role === 'super_admin' ? '/admin' : user?.role === 'community_admin' ? '/community-admin' : user?.role === 'business_owner' ? '/vendor/dashboard' : '/customer' }];
  return <DashboardLayout title="Account settings" description="Account identity and current access role." navigation={navigation}><DashboardPanel title="Your account"><dl className="grid gap-4 sm:grid-cols-2"><div><dt className="text-xs font-semibold uppercase tracking-wide text-[#879188]">Name</dt><dd className="mt-1 text-sm font-medium">{user?.firstName} {user?.lastName}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-[#879188]">Email</dt><dd className="mt-1 text-sm font-medium">{user?.email}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-[#879188]">Role</dt><dd className="mt-1 text-sm font-medium capitalize">{user?.role?.replaceAll('_', ' ')}</dd></div></dl><p className="mt-5 text-xs text-[#69776e]">Profile editing is not available in this phase.</p><Link to={navigation[1].to} className="mt-5 inline-flex rounded-full bg-[#17251d] px-5 py-3 text-sm font-semibold text-white">Return to dashboard</Link></DashboardPanel></DashboardLayout>;
}
