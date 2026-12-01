'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { findProduct, money, type Product } from '@/data/products';

const Dress3D = dynamic(() => import('./dress/Dress3D'), { ssr: false, loading: () => <div className="h-full w-full" /> });

const FEATURED = ['bordeaux-tulle-gown', 'merlot-mermaid-gown', 'scarlet-chiffon-gown', 'lagoon-leaf-mini', 'rose-gold-sequin-gown']
  .map((s) => findProduct(s))
  .filter((p): p is Product => !!p);

const swatch = (p: Product) =>
  p.model.pattern
    ? `radial-gradient(circle at 35% 35%, ${p.model.pattern.ink} 0 22%, transparent 23%), radial-gradient(circle at 70% 68%, ${p.model.pattern.ink2 || p.model.pattern.ink} 0 18%, ${p.model.color} 19%)`
    : p.model.fabric === 'sequin'
      ? `conic-gradient(${p.model.color}, #fff, ${p.model.color}, #7b7d85, ${p.model.color})`
      : p.model.color;

/** Pinned section: scrolling the page turns the dress a full 360°. */
export default function Showcase360() {
  const section = useRef<HTMLElement>(null);
  const ext = useRef(0);
  const [active, setActive] = useState(FEATURED[0]);
  const [pct, setPct] = useState(0);

  // useLayoutEffect so the pin is undone before React removes the DOM on navigation
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: 'top 72px',
        end: '+=170%',
        pin: true,
        scrub: 0.8,
        refreshPriority: 5,
        onUpdate: (self) => {
          ext.current = self.progress * Math.PI * 2;
          setPct(Math.round(self.progress * 360));
        },
      });
      return () => st.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <div>{/* stable wrapper: GSAP's pin-spacer lives inside it, never around a React-owned parent */}
    <section ref={section} id="spin" className="relative h-[calc(100svh-72px)] overflow-hidden bg-gradient-to-b from-[#f7f2ed] to-sand">
      <div className="wrap flex h-full flex-col justify-center gap-2 py-5 lg:grid lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-10 lg:py-0">
        <div className="relative z-10">
          <p className="eyebrow text-wine">360° fitting room</p>
          <h2 className="h-display mt-3 text-[clamp(44px,6.4vw,104px)] lg:mt-5">Turn it <em className="text-wine">around.</em></h2>
          <p className="mt-4 hidden max-w-[42ch] text-[17px] leading-relaxed text-mute sm:block lg:mt-6">
            Keep scrolling and the dress turns. Drag it, click it for the next side, and see the back before you ever step into the shop.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 lg:mt-10" role="group" aria-label="Choose a dress">
            {FEATURED.map((p) => (
              <button key={p.slug} onClick={() => setActive(p)} aria-pressed={active.slug === p.slug} aria-label={p.name} title={p.name}
                className={`grid h-12 w-12 place-items-center rounded-full border transition-all ${active.slug === p.slug ? 'scale-110 border-ink' : 'border-transparent hover:border-ink/30'}`}>
                <span className="h-9 w-9 rounded-full shadow-inner ring-1 ring-black/10" style={{ background: swatch(p) }} />
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-8">
            <div>
              <p className="font-display text-[26px] leading-tight lg:text-[32px]">{active.name}</p>
              <p className="text-mute">{money(active.price)} · {active.colour}</p>
            </div>
            <Link href={`/product/${active.slug}/`} className="btn-dark hidden sm:inline-flex">View dress</Link>
          </div>
          <div className="mt-6 hidden items-center gap-4 lg:flex" aria-hidden="true">
            <div className="h-px flex-1 bg-ink/15"><div className="h-px bg-wine" style={{ width: `${(pct / 360) * 100}%` }} /></div>
            <span className="w-12 text-right text-sm tabular-nums text-mute">{pct}°</span>
          </div>
        </div>
        <div className="relative min-h-0 w-full flex-1 lg:h-[calc(100svh-120px)] lg:flex-none">
          <Dress3D model={active.model} external={ext} wheel={false} autoRotate={false} className="h-full w-full" />
        </div>
      </div>
    </section>
    </div>
  );
}
