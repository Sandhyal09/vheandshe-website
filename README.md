# vhe & she — boutique website

Next.js 14 · TypeScript · Tailwind CSS · GSAP. Exports to plain static HTML.

**Store dashboard (/admin), live products and reservation emails:** see [SETUP-STORE.md](SETUP-STORE.md).

## Deploy to Vercel

**Option A, from your computer (no GitHub needed):**
```bash
cd vheandshe-site
npx vercel            # log in, accept the defaults: it detects Next.js
npx vercel --prod     # gives you the live link, e.g. https://vheandshe.vercel.app
```
**Option B, GitHub:** push this folder to a GitHub repo, then at vercel.com → Add New → Project → Import it → Deploy.
No settings to change: Vercel detects Next.js and builds it.

## Customer accounts (Supabase, free plan)

Sign up / sign in with **email + password**, **Google**, or a **one-click email link** (no password),
forgot-password with a reset page, and a full **My account** page (`/account/`): overview, reservations
with pickup tracking, wishlist, saved looks from Try on, size profile (pre-selects sizes site-wide),
addresses, profile & security (change password, sign-in methods, delete account) and email preferences.

With Supabase connected, the website's forms also **reach the boutique** (Supabase → Table Editor):
- `reservations`: every "Reserve for pickup" (guests and members). Change `status` to `ready` or
  `picked-up` and the customer sees it in their account.
- `newsletter`: email sign-ups.  `look_requests`: "Ask us for this look" from the Design studio.

Without Supabase keys the site runs accounts in **demo mode** (stored only in that browser, no emails sent).

### Connect Supabase (free, about 15 minutes)
1. **supabase.com** → sign up → **New project** (Free plan). Pick a region near Kansas (e.g. US East/Central).
2. **SQL Editor** → New query → paste all of `supabase/setup.sql` → **Run**.
3. **Authentication → URL Configuration**: set **Site URL** to your Vercel link
   (e.g. `https://vheandshe.vercel.app`) and add `https://vheandshe.vercel.app/**` and
   `http://localhost:3000/**` under **Redirect URLs**.
4. **Authentication → Sign In / Providers**: Email is on by default.
   For **Google**: create a free OAuth client in Google Cloud Console (APIs & Services → Credentials →
   OAuth client ID → Web application), add the callback URL Supabase shows you as an authorized redirect URI,
   then paste the Client ID and Secret into Supabase and enable Google. Finally add
   `NEXT_PUBLIC_GOOGLE_AUTH=on` to the environment variables so the Google button appears.
5. **Project Settings → API**: copy the **Project URL** and the **anon / publishable key**.
6. **Vercel** → your project → Settings → Environment Variables → add
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` → **Redeploy**.

Free-plan notes: Supabase pauses free projects after a week with no activity (restore it from the dashboard);
its built-in email sender is meant for getting started and only sends a small number of emails per hour,
which is fine for a demo. Both are lifted by upgrading or adding your own email service later; nothing in
the code needs to change.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site written to /out
npm start          # preview /out at http://localhost:3000
```

Deploy `/out` to any static host (Vercel, Netlify, Cloudflare Pages, or any web server).
On Vercel you can also just import the repo; no settings needed.

## Make it theirs

| What | Where |
| --- | --- |
| **Store name** (logo, shop sign, titles, footer) | `logo` in `src/data/site.ts` |
| Dresses, prices, descriptions, photos | `src/data/products.ts` |
| Address, Instagram, map | `src/data/site.ts` |
| Home page copy | `src/components/Hero.tsx`, `src/components/HomeSections.tsx` |
| Colors and fonts | `tailwind.config.ts` |

Every product's name, colour, description and 3D model was matched to what its photo actually shows.
Photos: each product's `img` can be an Unsplash photo id, a full image URL, or a file you drop
into `/public` (e.g. `img: '/dresses/bordeaux.jpg'`). Portrait 3:4 photos look best.

## Signature experiences

- **Walk into the boutique** (home page opening): a 3D dusk storefront on Quivira Rd. Scrolling walks
  through the door, past the racks, to the fitting room. Files: `src/components/walkin/`.
  Devices without 3D support automatically get the photo hero (`Hero.tsx`) instead.
- **Style me** (button in the header): three taps (occasion, vibe, color), then the rack shuffles and picks
  their dress. Scoring lives in `src/components/StyleMe.tsx`; each dress's `vibe` and `tone` tags are in `products.ts`.
  Wedding guests are never shown white dresses.
- **Design studio** (`/studio/`): restyle any dress in 3D (length, fabric, color, print, details),
  see the closest dress actually in stock, and send the design to the boutique.

- **Virtual try-on** (`/try-on/`): the model wears a dress; arrows (or ← →) swap the garment with a twirl,
  tabs filter All / Dresses / Outerwear, coats layer over the dress, and size + Add to bag opens the cart
  on the same page. "Add the full look" adds dress and coat together. Product pages link in with `?item=slug`.
  Outerwear 3D settings are the `outer` field in `products.ts`.

## 360° view

Every dress has a real-time 3D version on a dress form (`model` in `src/data/products.ts`:
cut, neckline, fabric, colour, pattern, belt, buttons). Click = next side, drag = spin,
mouse wheel = spin, page scroll = spin on the home page "Turn it around" section.

When the boutique photographs a dress from every angle, add the photos as `views`
(front first, going clockwise). 4 photos = front / side / back / side; 24–36 photos = smooth spin.
Those photos then replace the 3D dress automatically for that product.

## Before going live

- The "Reserve for pickup" form and the newsletter signup show a confirmation but don't send anything yet.
  Connect them to email (e.g. Formspree, Resend) or the shop's POS.
- The example photos are from Unsplash (free to use). Replace them with the boutique's own product shots.
- Add store hours to `src/components/HomeSections.tsx` (Visit section) once confirmed.
