import { Menu, X, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export function DashboardLayout({ title, description, navigation, children }) {
  const [open, setOpen] = useState(false);
  const { user, setUser } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  async function logout() {
    try { await api.post('/auth/logout'); } catch { /* Local session is cleared even when the API is unreachable. */ }
    sessionStorage.removeItem('comunity_access_token'); setUser(null); navigate('/sign-in', { replace: true }); toast.success('You have signed out.');
  }
  return <div className="mx-auto grid min-h-[calc(100vh-150px)] max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:px-8 lg:py-8">
    <aside className="h-fit rounded-[24px] border border-[#e3e7dc] bg-white p-4 lg:sticky lg:top-6">
      <div className="flex items-center justify-between lg:mb-5"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#557845]">Workspace</p><p className="mt-1 text-sm font-semibold text-[#17251d]">{user?.firstName} {user?.lastName}</p></div><button type="button" onClick={() => setOpen((value) => !value)} className="rounded-lg border border-[#e3e7dc] p-2 lg:hidden" aria-label={open ? 'Close navigation' : 'Open navigation'}>{open ? <X size={18} /> : <Menu size={18} />}</button></div>
      <nav className={`${open ? 'grid' : 'hidden'} gap-1 lg:grid`} aria-label="Dashboard navigation">{navigation.map((item) => { const active = location.pathname === item.to; return <Link onClick={() => setOpen(false)} key={item.label} to={item.to} className={`rounded-xl px-3 py-2.5 text-sm font-medium ${active ? 'bg-[#edf2e7] text-[#35572f]' : 'text-[#526057] hover:bg-[#f6f7f2]'}`}>{item.label}</Link>; })}<button onClick={logout} type="button" className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#7b5148] hover:bg-[#faf3f1]"><LogOut size={16} />Sign out</button></nav>
    </aside>
    <main className="min-w-0"><header className="mb-6 rounded-[24px] border border-[#e3e7dc] bg-white p-5 sm:p-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#557845]">Comunity Merce</p><h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#17251d] sm:text-3xl">{title}</h1>{description && <p className="mt-2 max-w-3xl text-sm leading-6 text-[#69776e]">{description}</p>}</header>{children}</main>
  </div>;
}

export function StatCard({ label, value, hint }) {
  return <article className="rounded-[20px] border border-[#e3e7dc] bg-white p-5"><p className="text-sm font-medium text-[#69776e]">{label}</p><p className="mt-3 text-3xl font-semibold tracking-tight text-[#17251d]">{value ?? '—'}</p>{hint && <p className="mt-1 text-xs text-[#879188]">{hint}</p>}</article>;
}

export function DashboardPanel({ title, action, children }) {
  return <section className="rounded-[22px] border border-[#e3e7dc] bg-white p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-lg font-semibold text-[#17251d]">{title}</h2>{action}</div>{children}</section>;
}

export function DashboardNotice({ loading, error, empty, onRetry }) {
  if (loading) return <p role="status" className="py-5 text-sm text-[#69776e]">Loading dashboard data...</p>;
  if (error) return <div role="alert" className="rounded-xl bg-[#fff4f0] p-4 text-sm text-[#874a3c]">{error}{onRetry && <button onClick={onRetry} className="ml-3 font-semibold underline">Retry</button>}</div>;
  if (empty) return <p className="py-5 text-sm text-[#69776e]">{empty}</p>;
  return null;
}
