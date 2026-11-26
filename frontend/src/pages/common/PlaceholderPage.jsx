import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.js';

export default function PlaceholderPage({ audience, description }) {
  return (
    <section className="mx-auto max-w-2xl px-5 py-24 text-center sm:py-32">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#557845]">{audience} space</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#17251d]">{audience} tools are on the way.</h1>
      <p className="mt-4 leading-7 text-[#69776e]">{description}</p>
      <Link className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#17251d] px-6 py-3 text-sm font-semibold text-white" to={ROUTES.home}>
        <ArrowLeft size={16} /> Back to home
      </Link>
    </section>
  );
}
