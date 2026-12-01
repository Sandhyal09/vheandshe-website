'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useBag } from './BagProvider';
import { site } from '@/data/site';
import Logo from './Logo';
import { useAuth } from '@/lib/auth/AuthProvider';

const nav = [
  { href: '/shop/', label: 'Shop all' },
  { href: '/shop/?c=new', label: 'New in' },
  { href: '/try-on/', label: 'Try on' },
  { href: '/studio/', label: 'Studio' },
  { href: '/#visit', label: 'Visit' },
];

export default function Header() {
  const { count, setOpen } = useBag();
  const { user } = useAuth();
  const acctHref = user ? '/account/' : '/account/sign-in/';
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const countRef = useRef<HTMLSpanElement>(null);
  const prev = useRef(count);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (count > prev.current && countRef.current) {
      gsap.fromTo(countRef.current, { scale: 1.8 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,0.5)' });
    }
    prev.current = count;
  }, [count]);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
  }, [menu]);

  return (
    <>
      <div className="bg-ink text-white">
        <p className="wrap py-2.5 text-center text-[12px] tracking-[0.12em]">
          Reserve online, try on in store · {site.street}, Shawnee
        </p>
      </div>
      <header className={`sticky top-0 z-40 bg-white/90 backdrop-blur-md transition-shadow duration-300 ${scrolled ? 'shadow-[0_1px_0_#0000001a]' : ''}`}>
        <div className="wrap grid h-[72px] grid-cols-[1fr_auto_1fr] items-center gap-4">
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {nav.slice(0, 3).map((n) => (
              <Link key={n.href} href={n.href} className="link-u text-[13px] font-medium tracking-wide">{n.label}</Link>
            ))}
          </nav>
          <button className="flex h-11 w-11 items-center lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>
            <span className="block h-[1.5px] w-6 bg-ink shadow-[0_6px_0_#141112,0_-6px_0_#141112]" />
          </button>
          <Link href="/" className="font-display text-[30px] leading-none tracking-[-0.02em] sm:text-[34px]" aria-label={`${site.name}, home`}>
            <Logo />
          </Link>
          <div className="flex items-center justify-end gap-4 xl:gap-6">
            {nav.slice(3).map((n) => (
              <Link key={n.href} href={n.href} className="link-u hidden text-[13px] font-medium tracking-wide lg:inline">{n.label}</Link>
            ))}
            <button onClick={() => window.dispatchEvent(new Event('styleme:open'))} className="hidden h-10 items-center rounded-full bg-wine px-4 text-[12px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-ink sm:flex">Style me</button>
            <Link href={acctHref} aria-label={user ? `My account (${user.name})` : 'Sign in or create an account'} className="flex min-h-11 items-center gap-2 text-[13px] font-medium tracking-wide">
              {user ? (
                <span className="grid h-8 w-8 place-items-center rounded-full bg-ink font-display text-[15px] text-white">{(user.name[0] || '?').toUpperCase()}</span>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.3-4 4.4-6 8-6s6.7 2 8 6" /></svg>
              )}
              <span className="hidden xl:inline">{user ? 'Account' : 'Sign in'}</span>
            </Link>
            <button onClick={() => setOpen(true)} className="flex min-h-11 items-center gap-2 text-[13px] font-medium tracking-wide" aria-label={`Open bag, ${count} items`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
              <span className="hidden sm:inline">Bag</span>
              <span ref={countRef} className="grid h-6 min-w-6 place-items-center rounded-full bg-wine px-1.5 text-[11px] font-bold text-white">{count}</span>
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white px-6 pb-10 pt-6 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex items-center justify-between">
            <span className="font-display text-[30px]"><Logo /></span>
            <button onClick={() => setMenu(false)} className="h-11 w-11 text-3xl" aria-label="Close menu">&times;</button>
          </div>
          <nav className="mt-12 flex flex-col gap-5" aria-label="Mobile">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setMenu(false)} className="font-display text-[44px] leading-none">{n.label}</Link>
            ))}
            <Link href="/studio/" onClick={() => setMenu(false)} className="font-display text-[44px] leading-none">Design studio</Link>
            <Link href={acctHref} onClick={() => setMenu(false)} className="font-display text-[44px] leading-none">{user ? 'My account' : 'Sign in'}</Link>
            <button onClick={() => { setMenu(false); window.dispatchEvent(new Event('styleme:open')); }} className="btn-dark mt-4 self-start">Style me</button>
          </nav>
          <p className="mt-auto text-sm text-mute">{site.street}, {site.city}</p>
        </div>
      )}
    </>
  );
}
