# Abundance — Chloe N. Graham

A premium **multi-page** marketing site for the book *Abundance — A guide for those ready to receive more*.
Editorial-monochrome aesthetic (white canvas, whisper-light type, photography-led, pill radii, hairline borders, no shadows/decorative gradients) with a cinematic, conversion-focused layer on top.

## Two entry points (by design)
The richer multi-page site is for **organic / brand** visitors. For **paid ads**, send traffic to the dedicated low-friction landing page — a single focused page lowers Cost Per Acquisition (CPA) by removing browse choices between the click and checkout.

- `lp.html` — **Ad landing page** (point your ads here): a long-form direct-response sales page (hook → agitate → reframe → solution → what's inside → before/after → proof → author → offer/value-stack → FAQ → urgency/close). No browse nav, one repeated CTA (digital $9.99), exit-intent `STAY10` discount. `noindex`. Low-friction = one path, not a short page.

## Multi-page site
- `index.html` — **Home**: full-bleed parallax hero, teasers for the book / chapters / reviews / about, funnels to Buy
- `book.html` — **The Book**: what it is, full 6-chapter breakdown (`#inside`), a sample (`#sample`)
- `about.html` — **About Chloe**: story + bio + "why I wrote it"
- `buy.html` — **Buy**: digital ($9.99, featured) + paperback ($18.99), trust row, reviews (`#reviews`), FAQ

## Shared assets
- `styles.css` — full design system + all components (shared by every page)
- `main.js` — shared behaviour (see below)
- `images/` — hero.jpg, book.jpg, author.jpg, ritual.jpg (AI-generated placeholders)

## Conversion / immersive features
- **Persistent sticky "Buy the book" bar** on every page (appears after the hero, hides over the pricing/footer zones).
- **Slim top promo strip** (20% off) — dismissible per session.
- **Exit-intent + idle discount popup**: offers code **`STAY10`** for an extra 10% off. Fires when the cursor leaves toward the top of the window, or after ~25s idle — **once per visit** (sessionStorage). Has a copy-code button.
- **Cinematic motion**: parallax hero/quote photography, scroll-reveal, hero load animation, and fade page-transitions between pages. All disabled under `prefers-reduced-motion`.

## Run locally
The dev server is already configured:

```
npm run dev      # live-reload server on http://localhost:5180 (opens browser)
```

(Plain static site — you can also just open `index.html` directly.)
> Note: port is **5180** to avoid a clash with another local project on 5173.

## ✦ Wire up checkout (required before launch)
Buttons are checkout-ready but not yet connected. Open **`main.js`** and fill in the `CHECKOUT` object at the top:

```js
const CHECKOUT = {
  digital: "",      // $9.99 Digital Guide checkout URL
  paperback: "",    // $18.99 Paperback pre-order checkout URL
  digitalPromo: "", // (optional) checkout URL with STAY10 pre-applied; falls back to `digital`
  sample: ""        // (optional) free sample chapter PDF/page
};
```

- **Shopify Buy Button:** create the product → *Buy Button* sales channel → copy the checkout/permalink URL.
- **Stripe Payment Link:** create a Payment Link per product → paste the `https://buy.stripe.com/...` URL.
- For `digitalPromo`, create a checkout/Payment Link that already includes the extra-10% discount so the modal's "Claim it" button lands on a pre-discounted page.

Until a URL is set, clicking a Buy button shows a small on-brand notice instead of a dead link.

The discount code itself (`STAY10`) and timing live in the `PROMO` object in `main.js`.

## Replace placeholder content
- **Imagery** (`images/`) — swap AI placeholders for real photos. Keep ratios: hero/ritual 16:9, book/author 4:5.
- **Author bio** — `about.html` (marked with an HTML comment).
- **Testimonials** — `index.html` and `buy.html` (marked with HTML comments) — replace with real verified reviews.
- **Promo** — the 20%-off "limited time" copy is hardcoded; update or remove when the promo ends.

## Deploy
Static site — drag the folder into **Netlify**, **Vercel**, or push to **GitHub Pages**. No build step.

## Type note
Uses **Hanken Grotesk** (Google Fonts) as a whisper-light stand-in for Patreon's "Oracle". To use the real Oracle/Söhne, add the @font-face and update `--font` in `styles.css`.
