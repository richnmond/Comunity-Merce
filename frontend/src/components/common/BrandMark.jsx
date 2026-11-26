import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.js';

export default function BrandMark({ light = false }) {
  return (
    <Link
      to={ROUTES.home}
      className={`inline-flex items-center gap-2.5 font-bold tracking-tight ${light ? 'text-white' : 'text-[#17251d]'}`}
      aria-label="Comunity Merce home"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-[#d6f36a] text-[#17251d]">
        <ShoppingBag size={19} strokeWidth={2.2} />
      </span>
      <span className="text-[17px]">comunity<span className="text-[#4d773a]">merce</span></span>
    </Link>
  );
}
