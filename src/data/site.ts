// Store details used across the site. Edit here.
export const site = {
  // ── Store name: change these three parts and the whole site updates ──
  // The middle part is drawn in the accent colour in the logo.
  logo: ['vhe', '&', 'she'] as [string, string, string],
  get name() { return this.logo.join(' '); },
  instagram: 'vheandshe',
  instagramUrl: 'https://www.instagram.com/vheandshe',
  street: '6435 Quivira Rd',
  city: 'Shawnee, KS 66216',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=6435+Quivira+Rd+Shawnee+KS+66216',
  mapsEmbed: 'https://www.google.com/maps?q=6435+Quivira+Rd,+Shawnee,+KS+66216&output=embed',
};

/** Build an Unsplash (imgix) URL. Swap these for your own photos by
 *  replacing `img` in products.ts with a full URL or a /public path. */
export function photo(id: string, w = 1200, opts = '') {
  if (id.startsWith('/') || id.startsWith('http')) return id;
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80${opts}`;
}

/** Real customer accounts and form submissions use Supabase (free plan).
 *  Add these two values as Environment Variables in Vercel (or a .env.local file):
 *    NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
 *  Without them the site runs accounts in demo mode (stored only in that browser). */
export const supabaseConfig =
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ? { url: process.env.NEXT_PUBLIC_SUPABASE_URL, anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY }
    : null;
