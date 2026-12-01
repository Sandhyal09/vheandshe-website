'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import ProductCard from './ProductCard';
import { categories } from '@/data/products';
import { useCatalog } from '@/lib/catalog';

const filters = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New in' },
  ...categories.map((c) => ({ key: c.toLowerCase(), label: c })),
  { key: 'everyday', label: 'Everyday' },
  { key: 'date-night', label: 'Date night' },
];
const sorts = { featured: 'Featured', low: 'Price: low to high', high: 'Price: high to low' } as const;

export default function ShopGrid() {
  const [f, setF] = useState('all');
  const [sort, setSort] = useState<keyof typeof sorts>('featured');
  const grid = useRef<HTMLDivElement>(null);
  const { products } = useCatalog();

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('c');
    if (c) setF(c === 'evening' ? 'evening' : c);
  }, []);

  const list = useMemo(() => {
    const l = products.filter((p) =>
      f === 'all' ? true : f === 'new' ? p.isNew : p.category.toLowerCase() === f || p.occasion === f,
    );
    if (sort === 'low') return [...l].sort((a, b) => a.price - b.price);
    if (sort === 'high') return [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [f, sort, products]);

  useEffect(() => {
    if (!grid.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(grid.current.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: 'expo.out' });
  }, [list]);

  const choose = (k: string) => {
    setF(k);
    const url = new URL(window.location.href);
    if (k === 'all') url.searchParams.delete('c'); else url.searchParams.set('c', k);
    window.history.replaceState(null, '', url);
  };

  return (
    <>
      <div className="sticky top-[72px] z-30 border-y border-ink/10 bg-white/95 backdrop-blur">
        <div className="wrap flex items-center justify-between gap-4 py-3">
          <div className="no-bar -mx-1 flex gap-1 overflow-x-auto px-1" role="group" aria-label="Filter dresses">
            {filters.map((x) => (
              <button key={x.key} onClick={() => choose(x.key)} aria-pressed={f === x.key}
                className={`h-10 shrink-0 rounded-full px-4 text-[13px] font-medium transition-colors ${f === x.key ? 'bg-ink text-white' : 'hover:bg-sand'}`}>{x.label}</button>
            ))}
          </div>
          <label className="hidden shrink-0 items-center gap-2 text-[13px] md:flex">
            <span className="text-mute">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)} className="h-10 border border-ink/15 bg-white px-3 text-[13px]">
              {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="wrap py-12">
        <p className="mb-8 text-sm text-mute">{list.length} {list.length === 1 ? 'dress' : 'dresses'}</p>
        {list.length === 0 ? (
          <p className="py-20 text-center font-display text-3xl">Nothing here yet. Check back soon.</p>
        ) : (
          <div ref={grid} className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
            {list.map((p, i) => <ProductCard key={p.slug} p={p} priority={i < 4} />)}
          </div>
        )}
      </div>
    </>
  );
}
