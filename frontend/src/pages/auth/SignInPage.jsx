import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api.js';
import { ROUTES } from '../../constants/routes.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { dashboardRouteForRole } from '../../utils/dashboardAccess.js';

export default function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);

    try {
      const payload = mode === 'register'
        ? form
        : { email: form.email, password: form.password };
      const response = await api.post(`/auth/${mode === 'register' ? 'register' : 'login'}`, payload);
      sessionStorage.setItem('comunity_access_token', response.data.data.accessToken);
      const { user } = response.data.data;
      let permissions = [];
      try { permissions = (await api.get('/users/permissions')).data.data.permissions; } catch { /* Role checks are still backed by the user response and API authorization. */ }
      setUser({ ...user, permissions });
      toast.success(mode === 'register' ? 'Account created.' : 'Welcome back.');
      navigate(location.state?.from || dashboardRouteForRole(user.role), { replace: true });
    } catch (error) {
      const message = error.response?.data?.message
        || (!error.response
          ? 'Cannot reach the server. Check that the API is running and try again.'
          : 'Unable to access your account.');
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-xl px-5 py-16 sm:py-24">
      <div className="rounded-[28px] border border-[#e3e7dc] bg-white p-6 shadow-[0_20px_60px_rgba(23,37,29,0.08)] sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#557845]">
          {mode === 'register' ? 'Create account' : 'Welcome back'}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#17251d]">
          {mode === 'register' ? 'Join your community.' : 'Sign in to Comunity Merce.'}
        </h1>

        <div className="mt-7 grid grid-cols-2 rounded-full bg-[#f1f3ec] p-1">
          {['login', 'register'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMode(option)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === option ? 'bg-white text-[#17251d] shadow-sm' : 'text-[#69776e]'}`}
            >
              {option === 'login' ? 'Log in' : 'Register'}
            </button>
          ))}
        </div>

        <form className="mt-7 space-y-4" onSubmit={submit}>
          {mode === 'register' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-[#33433a]">
                First name
                <input name="firstName" value={form.firstName} onChange={updateField} required maxLength={50} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3 outline-none focus:border-[#557845]" />
              </label>
              <label className="text-sm font-semibold text-[#33433a]">
                Last name
                <input name="lastName" value={form.lastName} onChange={updateField} required maxLength={50} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3 outline-none focus:border-[#557845]" />
              </label>
            </div>
          )}
          <label className="block text-sm font-semibold text-[#33433a]">
            Email
            <input type="email" name="email" value={form.email} onChange={updateField} required maxLength={254} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3 outline-none focus:border-[#557845]" />
          </label>
          <label className="block text-sm font-semibold text-[#33433a]">
            Password
            <input type="password" name="password" value={form.password} onChange={updateField} required minLength={mode === 'register' ? 12 : 1} maxLength={128} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3 outline-none focus:border-[#557845]" />
          </label>
          {mode === 'register' && <p className="text-xs leading-5 text-[#69776e]">Use at least 12 characters.</p>}
          <button disabled={loading} className="w-full rounded-full bg-[#17251d] px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60" type="submit">
            {loading ? 'Please wait...' : mode === 'register' ? 'Create account' : 'Log in'}
          </button>
        </form>
        <Link className="mt-6 block text-center text-sm font-semibold text-[#557845]" to={ROUTES.home}>Back to home</Link>
      </div>
    </section>
  );
}
