import { ArrowDown, ArrowRight, ArrowUpRight, HeartHandshake, MapPin, ShieldCheck, Store, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.js';
import SectionHeading from '../../components/common/SectionHeading.jsx';

const benefits = [
  {
    icon: MapPin,
    title: 'Good things, close by',
    copy: 'Find trusted products and services from the people and businesses around your neighbourhood.',
  },
  {
    icon: HeartHandshake,
    title: 'Every purchase matters',
    copy: 'Your everyday spending helps local makers, family shops, and independent businesses grow.',
  },
  {
    icon: ShieldCheck,
    title: 'Built on community',
    copy: 'A more personal way to shop, shaped by the people who know and support one another.',
  },
];

const categories = ['Fresh food', 'Fashion & fabric', 'Home & living', 'Beauty & care', 'Everyday services'];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute -right-36 -top-32 size-[520px] rounded-full bg-[#e8f4c9] blur-[1px]" aria-hidden="true" />
        <div className="absolute right-[20%] top-44 size-24 rounded-full border border-[#d8e6bf]" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-28">
          <div className="relative z-[1]">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#dce4d1] bg-white/70 px-3.5 py-2 text-xs font-semibold text-[#557845]">
              <span className="size-2 rounded-full bg-[#79a846]" />
              A marketplace rooted in community
            </div>
            <h1 className="max-w-2xl text-[3.4rem] font-semibold leading-[0.99] tracking-[-0.065em] text-[#17251d] sm:text-6xl lg:text-[4.5rem]">
              Your community has <span className="font-serif font-medium italic text-[#64834c]">good things.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-[#69776e] sm:text-lg sm:leading-8">
              Meet the local makers, market traders, and small businesses that make your neighbourhood feel like home.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a className="inline-flex items-center justify-center gap-2 rounded-full bg-[#17251d] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2c4635]" href="#how-it-works">
                Explore your community <ArrowRight size={17} />
              </a>
              <a className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#344439] transition hover:text-[#64834c]" href="#businesses">
                I run a business <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="mt-12 flex items-center gap-3 border-t border-[#e4e8df] pt-6">
              <div className="flex -space-x-2">
                {['bg-[#c6d9aa]', 'bg-[#e6c6a9]', 'bg-[#d0c8e7]', 'bg-[#ebd28b]'].map((color, index) => (
                  <span key={color} className={`flex size-8 items-center justify-center rounded-full border-2 border-[#f8f8f2] ${color}`}>
                    <UsersRound size={14} className="text-[#41513e]" />
                    <span className="sr-only">Community member {index + 1}</span>
                  </span>
                ))}
              </div>
              <p className="text-xs leading-5 text-[#69776e]">
                <span className="block font-semibold text-[#344439]">Made for people, not just transactions</span>
                Small steps for a stronger local economy.
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="absolute -left-7 top-14 z-[1] hidden rounded-2xl border border-[#e9ebe3] bg-white p-4 shadow-lg shadow-[#17251d]/5 sm:block">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#eff5e4] text-[#557845]"><Store size={19} /></span>
                <div>
                  <p className="text-xs font-semibold text-[#17251d]">Around your corner</p>
                  <p className="mt-1 text-[11px] text-[#7b887e]">Good things are closer</p>
                </div>
              </div>
            </div>
            <div className="relative aspect-[0.94] overflow-hidden rounded-[2rem] bg-[#d8e1c8]">
              <img
                alt="A colourful neighbourhood market stall filled with fresh fruit and vegetables"
                className="absolute inset-0 size-full object-cover"
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1100&q=85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#17251d]/75 via-transparent to-[#17251d]/5" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white sm:p-8">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-white/80"><MapPin size={14} /> Your neighbourhood, reimagined</p>
                <p className="max-w-xs text-2xl font-medium leading-tight tracking-tight">A little more local. A lot more connected.</p>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-2 flex items-center gap-2 rounded-full bg-[#d6f36a] px-4 py-3 text-xs font-bold text-[#263522] shadow-lg shadow-[#17251d]/10 sm:-right-5">
              <HeartHandshake size={16} /> Shop close, grow together
            </div>
          </div>
        </div>
        <a href="#how-it-works" className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8b978d] sm:flex">
          Scroll to discover <ArrowDown size={13} />
        </a>
      </section>

      <section className="border-y border-[#eceee7] bg-white/55 py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-5 sm:justify-between sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929c92]">Your next favourite, just around the corner</p>
          {categories.map((category) => <span className="text-xs font-medium text-[#657168]" key={category}>{category}</span>)}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            centered
            eyebrow="A better way to shop"
            title="Local feels different here."
            description="More than a marketplace, Comunity Merce brings neighbours and independent businesses closer together."
          />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, copy }, index) => (
              <article className="rounded-3xl border border-[#e9ebe3] bg-white p-7 sm:p-8" key={title}>
                <span className={`mb-7 flex size-12 items-center justify-center rounded-2xl ${index === 1 ? 'bg-[#f5eddb] text-[#94723b]' : 'bg-[#edf4e3] text-[#557845]'}`}>
                  <Icon size={21} />
                </span>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.13em] text-[#879286]">0{index + 1}</p>
                <h3 className="text-lg font-semibold tracking-tight text-[#17251d]">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#738076]">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="businesses" className="scroll-mt-20 px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] bg-[#17251d] lg:grid-cols-[1fr_auto]">
          <div className="p-8 sm:p-12 lg:p-14">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#c8e77d]">For local businesses</p>
            <h2 className="max-w-xl text-3xl font-semibold leading-tight tracking-[-0.04em] text-white sm:text-4xl">
              Your business is part of what makes this place special.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-white/65 sm:text-base">
              We&apos;re building a simpler way for neighbourhood businesses to be discovered and supported.
            </p>
            <Link className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#d6f36a] px-5 py-3 text-sm font-semibold text-[#17251d] transition hover:bg-[#e2f995]" to={ROUTES.vendor}>
              Learn about selling <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="flex min-h-48 items-center justify-center bg-[#23392c] px-10 py-8 lg:min-w-64">
            <Store size={82} strokeWidth={1} className="text-[#d6f36a]" />
          </div>
        </div>
      </section>
    </>
  );
}
