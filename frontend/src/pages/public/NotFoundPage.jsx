import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.js';

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-xl px-5 py-28 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#64834c]">404 · Page not found</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#17251d]">We couldn&apos;t find that corner.</h1>
      <p className="mt-4 leading-7 text-[#69776e]">The page may have moved, or the address might be mistyped.</p>
      <Link className="mt-8 inline-flex rounded-full bg-[#17251d] px-6 py-3 text-sm font-semibold text-white" to={ROUTES.home}>Return home</Link>
    </section>
  );
}
