# TAVOLA — Italian Restaurant Menu & Tap-to-Order

An **original rebuild** inspired by the SmartDuke Technologies Facebook
reel "Tap to Order" (reel 16 in the SmartDuke catalog, 293 views): a full
restaurant menu website for ordering ("viral menu now full website").

**Honest caveat:** the reel was only visible as a cover frame — Facebook's
login wall blocked watching it in full — so this is a faithful
interpretation of that kind of site (an elegant Italian restaurant menu
with tap-to-order), not a frame-by-frame copy of the reel. No source code,
assets, or branding from SmartDuke were copied — all code, copy, and
visuals here are original.

## What it is

Elegant Italian restaurant "Tavola" (cream / terracotta / olive, Fraunces
display type + Manrope): 20 dishes across Antipasti, Pasta, Pizza,
Desserts and Drinks, with demo prices in $ (Bruschetta $9, Burrata $14,
Tagliatelle al Tartufo $24, Margherita $16, Tiramisu $11, Aperol Spritz $12).

## Key interactions (all working)

- **Menu** — category tabs (All / Antipasti / Pasta / Pizza / Desserts /
  Drinks) plus live search in the header and on mobile; vegetarian, spicy
  and popular badges; every dish card shows a CSS/SVG plate illustration.
- **Tap to Order** — tapping a dish adds it to the order; in-cart dishes
  show a quantity stepper with a live line total. A floating order bar
  shows the live count and total; the order drawer shows quantities,
  remove, subtotal/total, and a validated demo checkout (name + phone +
  dine-in table choice or pickup) with a demo order confirmation number
  (TVL-######). No payment is taken — labelled demo throughout. The order
  persists in `localStorage`.
- **Chef's specials carousel** — auto-advances every 5 seconds, with
  manual arrows and dots; 4 specials with taglines and prices, addable to
  the order straight from the carousel.
- **Table reservation** — date (min today), time slots, guests 1–12 with a
  stepper, name/phone, inline validation, confirmation with a demo
  reference (RSV-######), and a persisted "My reservations" list with
  cancel.
- **Bilingual EN/AR** — full RTL for Arabic, language preference saved to
  `localStorage` under `tavola-lang`, 131 locale keys with exact EN/AR
  parity (verified by script).
- **Header** — language switcher EN/عربي, order badge with pop animation
  on every add, working search.
- All visuals are CSS/SVG only — no external photos.

## Run

```sh
npm run build   # tsc + vite build
npm run dev     # local preview
```

`node_modules` is symlinked from the sibling `hangar-shopify-rail`
project (no `npm install` needed); the build was verified locally
(dist + locales + zero `{{` in built JS).
