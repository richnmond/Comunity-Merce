import { Heart } from 'lucide-react';
import BrandMark from '../common/BrandMark.jsx';

export default function SiteFooter() {
  return (
    <footer className="bg-[#14251d] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <BrandMark light />
        <p className="flex items-center gap-1.5 text-sm text-white/60">
          Made for communities, with <Heart size={14} className="fill-[#d6f36a] text-[#d6f36a]" /> in Nigeria.
        </p>
        <p className="text-xs text-white/40">© {new Date().getFullYear()} Comunity Merce</p>
      </div>
    </footer>
  );
}
