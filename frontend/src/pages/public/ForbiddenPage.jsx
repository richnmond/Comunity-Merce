import { Link } from 'react-router-dom';

export default function ForbiddenPage() {
  return <section className="mx-auto max-w-xl px-5 py-24 text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#557845]">403 · Access denied</p><h1 className="mt-3 text-3xl font-semibold text-[#17251d]">You don't have access to this page.</h1><p className="mt-3 text-sm leading-6 text-[#69776e]">Sign in with an account that has the right role, or return to a page available to you.</p><Link to="/" className="mt-7 inline-flex rounded-full bg-[#17251d] px-6 py-3 text-sm font-semibold text-white">Return home</Link></section>;
}
