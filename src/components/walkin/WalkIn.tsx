'use client';
import Link from 'next/link';
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createBoutique } from './scene';
import { findProduct, products, type Model } from '@/data/products';
import { site } from '@/data/site';
import Logo from '../Logo';
import Hero from '../Hero';

const m = (slug: string): Model => (findProduct(slug) ?? products[0]).model;

/** Stages of the walk-through: [fade-in start, fully shown, start fading, gone] in scroll progress */
const STAGES: [number, number, number, number][] = [
  [-1, 0, 0.07, 0.13],
  [0.3, 0.36, 0.45, 0.51],
  [0.55, 0.61, 0.7, 0.76],
  [0.82, 0.9, 2, 3],
];

export default function WalkIn() {
  const section = useRef<HTMLElement>(null);
  const wrapEl = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    if (!stage.current || !section.current) return;
    let alive = true;
    let boutique: ReturnType<typeof createBoutique> | null = null;
    let raf = 0;
    let visible = true;
    let st: ScrollTrigger | null = null;
    const host = stage.current;

    const paint = (p: number) => {
      panels.current.forEach((el, i) => {
        if (!el) return;
        const [a, b, c, d] = STAGES[i];
        const o = p < a ? 0 : p < b ? (p - a) / (b - a) : p < c ? 1 : p < d ? 1 - (p - c) / (d - c) : 0;
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(1 - o) * (p < b ? 24 : -24)}px)`;
        el.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      });
      if (bar.current) bar.current.style.transform = `scaleY(${p})`;
    };
    paint(0);

    gsap.registerPlugin(ScrollTrigger);
    st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top 72px',
      end: '+=280%',
      pin: true,
      scrub: true,
      refreshPriority: 10,
      onUpdate: (self) => { boutique?.setProgress(self.progress); paint(self.progress); },
    });
    // This pin loads lazily, after pins further down the page already measured
    // themselves. Re-order and re-measure so they account for its scroll space.
    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    const start = async () => {
      try {
        const test = document.createElement('canvas');
        if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('no webgl');
        await Promise.race([
          Promise.all([document.fonts.load('400 120px "Bodoni Moda"'), document.fonts.load('italic 400 120px "Bodoni Moda"'), document.fonts.load('600 40px Manrope')]),
          new Promise((r) => setTimeout(r, 1500)),
        ]);
        if (!alive) return;
        const mobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
        boutique = createBoutique(host, {
          logo: site.logo,
          street: site.street,
          window: [m('merlot-mermaid-gown'), m('scarlet-chiffon-gown')],
          racks: mobile
            ? ['midnight-tide-maxi', 'poppy-dot-sundress', 'blush-button-midi', 'scarlet-chiffon-gown', 'ivory-lace-tulle-dress', 'rose-gold-sequin-gown'].map(m)
            : ['midnight-tide-maxi', 'poppy-dot-sundress', 'blush-button-midi', 'sage-lace-party-dress', 'ivory-lace-tulle-dress', 'rose-gold-sequin-gown', 'scarlet-chiffon-gown'].map(m),
          hero: m('bordeaux-tulle-gown'),
          mobile,
        });
        boutique.setProgress(st?.progress ?? 0);
        const loop = () => { boutique?.frame(); raf = visible ? requestAnimationFrame(loop) : 0; };
        loop();
        setLoaded(true);
      } catch {
        if (alive) setFallback(true);
      }
    };
    start();

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && boutique) { const loop = () => { boutique?.frame(); raf = visible ? requestAnimationFrame(loop) : 0; }; loop(); }
    });
    io.observe(host);
    const ro = new ResizeObserver(() => boutique?.resize());
    ro.observe(host);
    const onMove = (e: PointerEvent) => boutique?.setPointer(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    window.addEventListener('pointermove', onMove);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      st?.kill(true);
      boutique?.dispose();
    };
  }, []);

  if (fallback) return <Hero />;

  const skip = () => {
    const el = wrapEl.current;
    if (el) window.scrollTo({ top: el.getBoundingClientRect().bottom + window.scrollY - 60, behavior: 'smooth' });
  };

  return (
    <div ref={wrapEl}>{/* stable wrapper for GSAP's pin-spacer */}
      <section ref={section} className="relative h-[calc(100svh-72px)] overflow-hidden bg-[#2a2036] text-white" aria-label={`Step inside ${site.name}`}>
        <div ref={stage} className="absolute inset-0" />
        <div className={`pointer-events-none absolute inset-0 grid place-items-center bg-[#2a2036] transition-opacity duration-1000 ${loaded ? 'opacity-0' : 'opacity-100'}`}>
          <p className="h-display animate-pulse text-[44px]"><Logo accent="text-[#f0a7b4]" /></p>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.55),transparent_40%),linear-gradient(to_right,rgba(20,10,25,.55),transparent_45%)]" />

        {/* stage 1: street. Desktop: title on the left over the street; phones: at the bottom */}
        <div className="absolute inset-x-0 bottom-[5%] px-5 text-center [text-shadow:0_2px_20px_rgba(0,0,0,.5)] md:inset-x-auto md:bottom-auto md:left-[5%] md:top-[20%] md:max-w-[28rem] md:px-0 md:text-left">
          <div ref={(el) => { panels.current[0] = el; }}>
            <p className="eyebrow text-[#f6b8c4]">{site.street} · Shawnee, Kansas</p>
            <h1 className="h-display mt-3 text-[clamp(44px,min(7vw,13vh),112px)]">Come on <em className="text-[#f6b8c4]">in.</em></h1>
            <p className="mt-4 max-w-[36ch] text-[16px] leading-relaxed text-white/85 max-md:mx-auto md:text-[17px]">Gowns, party dresses and coats, hand-picked in Shawnee. Scroll to walk through our doors.</p>
            <div className="mt-6 flex items-center gap-3 max-md:justify-center">
              <span className="grid h-10 w-7 place-items-start justify-center rounded-full border border-white/60 pt-2"><span className="h-2.5 w-1 animate-bounce rounded-full bg-white" /></span>
              <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/70">Scroll</span>
            </div>
          </div>
        </div>

        {/* stage 2: the door */}
        <div ref={(el) => { panels.current[1] = el; }} className="absolute bottom-[12%] left-5 max-w-[30rem] [text-shadow:0_2px_18px_rgba(0,0,0,.55)] sm:left-10 lg:left-16">
          <p className="eyebrow text-[#f6b8c4]">Inside</p>
          <h2 className="h-display mt-3 text-[clamp(36px,4.6vw,72px)] drop-shadow-[0_4px_24px_rgba(0,0,0,.4)]">Every dress, <em>picked by hand.</em></h2>
          <p className="mt-4 text-white/85">Ball gowns, mermaids, chiffon and sequins, and coats to wear over them.</p>
        </div>

        {/* stage 3: the racks */}
        <div ref={(el) => { panels.current[2] = el; }} className="absolute bottom-[12%] right-5 max-w-[30rem] text-right [text-shadow:0_2px_18px_rgba(0,0,0,.55)] sm:right-10 lg:right-16">
          <p className="eyebrow text-[#f6b8c4]">The racks</p>
          <h2 className="h-display mt-3 text-[clamp(36px,4.6vw,72px)] drop-shadow-[0_4px_24px_rgba(0,0,0,.4)]">Pieces you won&apos;t see <em>on everyone else.</em></h2>
        </div>

        {/* stage 4: fitting room */}
        <div ref={(el) => { panels.current[3] = el; }} className="absolute inset-x-0 bottom-[7%] px-5 text-center [text-shadow:0_2px_20px_rgba(0,0,0,.6)]">
          <h2 className="h-display text-[clamp(40px,5.6vw,88px)] drop-shadow-[0_4px_24px_rgba(0,0,0,.45)]">Your fitting room <em className="text-[#f6b8c4]">is ready.</em></h2>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button onClick={() => window.dispatchEvent(new Event('styleme:open'))} className="btn bg-[#f6b8c4] text-ink hover:bg-white">Style me</button>
            <Link href="/try-on/" className="btn-light">Try on</Link>
            <Link href="/studio/" className="btn border border-white/70 text-white hover:bg-white hover:text-ink">Design yours</Link>
          </div>
        </div>

        <div className="absolute right-4 top-1/2 hidden h-40 w-px -translate-y-1/2 bg-white/25 md:block" aria-hidden="true">
          <div ref={bar} className="h-full w-px origin-top bg-[#f6b8c4]" style={{ transform: 'scaleY(0)' }} />
        </div>
        <button onClick={skip} className="absolute right-4 top-4 rounded-full bg-black/30 px-4 py-2 text-[12px] font-semibold tracking-wide text-white/90 backdrop-blur hover:bg-black/50">
          Skip the tour ↓
        </button>
      </section>
    </div>
  );
}
