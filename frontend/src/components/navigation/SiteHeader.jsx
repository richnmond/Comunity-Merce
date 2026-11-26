import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.js';
import BrandMark from '../common/BrandMark.jsx';

const links = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'For businesses', href: '#businesses' },
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-10 border-b border-[#e9ebe3] bg-[#f8f8f2]">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <BrandMark />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {links.map((link) => (
            <a key={link.href} className="text-sm font-medium text-[#68746c] transition hover:text-[#17251d]" href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-5 md:flex">
          <Link className="text-sm font-semibold text-[#33433a] hover:text-[#557845]" to={ROUTES.signIn}>
            Log in
          </Link>
          <a className="inline-flex items-center gap-2 rounded-full bg-[#17251d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2c4635]" href="#businesses">
            Join the community <ArrowUpRight size={16} />
          </a>
        </div>
        <button
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          className="flex size-10 items-center justify-center rounded-full border border-[#e4e7df] md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {menuOpen && (
        <nav className="absolute inset-x-0 top-full flex flex-col gap-5 border-b border-[#e9ebe3] bg-[#f8f8f2] px-5 py-6 shadow-lg md:hidden" aria-label="Mobile navigation">
          {links.map((link) => (
            <a key={link.href} className="text-sm font-medium text-[#68746c]" href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </a>
          ))}
          <Link className="text-sm font-semibold text-[#33433a]" to={ROUTES.signIn} onClick={() => setMenuOpen(false)}>
            Log in
          </Link>
          <a className="inline-flex w-fit items-center gap-2 rounded-full bg-[#17251d] px-5 py-3 text-sm font-semibold text-white" href="#businesses" onClick={() => setMenuOpen(false)}>
            Join the community <ArrowUpRight size={16} />
          </a>
        </nav>
      )}
    </header>
  );
}
