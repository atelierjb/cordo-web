# cordo-web

The website for Cordo (App Store: inCordo) — the landing page, the public Privacy Policy and Terms
of Service, and Support. Next.js 16 (App Router, static), Tailwind 4.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # every route prerenders as static HTML
```

## Where things come from

Several files mirror the iOS app, whose source (`ESP/`) is in a separate, private repository.

- **Design:** pen.dev, `ESP/Marketing/cordo-app-design-sketches.pen` › "Cordo — Website explorations" ›
  **"A++ · Sharp · Centred · StoryBrand"**. Tokens in `src/app/globals.css` mirror the board and the app's
  `Shared/DesignSystem/DSColor.swift`; the dark band re-scopes them with `.theme-dark`.
- **Type:** Untitled Sans Regular (Klim, web licence) in `src/app/fonts/`. Regular weight only — never
  add bold. The font file isn't in the repository (its licence doesn't allow redistributing it):
  `npm run dev` and `npm run build` first run `scripts/fetch-fonts.mjs`, which downloads it from
  `FONTS_BASE_URL`, a private address set on Vercel. Without that variable, put
  `untitled-sans-regular.woff2` in `src/app/fonts/` yourself.
- **Copy:** follows the app's glossary (ESP/CLAUDE.md): deposit / bank / balance, no streaks.
  The landing page's words are data: `src/content/landing.ts` is their shape (and `defineLanding`,
  which fails the build on copy the layout can't hold), `src/content/landings/home.ts` the home
  page's. `src/components/landing-page.tsx` lays out any such file; its examples also fill the hero
  phone (`src/components/hero-app/data.ts`). Numbers, dates and colours stay in the components.
- **Pages for an audience or a problem** (`/for/athletes`, `/for/impostor-syndrome`…): each is a file
  in `src/content/landings/` that starts from the home page's copy and replaces the headline, the
  problem, every example and its own questions. To add one: its file, its name in `links.ts`
  (footer, sitemap, `/llms.txt`) and a line in `index.ts`. Each page gets its
  canonical address under `siteUrl` (`src/content/site.ts`), an entry in `/sitemap.xml`, FAQ data
  (`src/components/json-ld.tsx`) and its words as Markdown at `/for/<slug>/index.md`
  (`src/content/markdown.ts`). `/llms.txt` is written from the same facts and lists
  (`src/content/llms.ts`). Keep them few and different: a page that only swaps keywords is
  what search engines treat as a doorway page.
- **The E-S-P method page** (`/esp-method`): `src/content/esp.ts` is its copy and
  `src/components/esp-page.tsx` its layout, the landing page's, with a card that tips up with the
  scroll in place of the phone (`src/components/hero-tilt.tsx`). It credits Dr. Zinsser and says
  inCordo is independent of him; keep both. It's in the sitemap, the footer and `/llms.txt`, and its
  words are at `/esp-method/index.md`.
- **Who it's for, and comparisons:** `/for` lists every `/for/` page and comparison by its own headline
  (`src/app/for/page.tsx`). `/compare/<slug>` sets inCordo beside another kind of daily practice
  (`src/content/compare.ts`, `src/components/compare-page.tsx`): a kind of tool, never a named
  product, and fair to the other side. Both are in the sitemap and `/llms.txt`.
- **Share images** (`public/og/`, 1200 × 630): one per page, drawn from its headline by
  `scripts/og-images.py` against the running site. Redraw them when a headline changes or a page is
  added; each page's metadata names its image (`shareImage` in `src/content/site.ts`).
- **Legal text** (`src/content/legal.ts`) is the public copy of the app's
  `App/Features/Onboarding/LegalDocument.swift`. App Store Connect links to `/privacy`; change both together.
- **Why it works cards** (`src/content/why.ts`) mirror `App/Features/Science/ScienceView.swift`.
- **Facts** (`src/content/site.ts`): App Store ID, trial length, legal date and the support address
  follow `ESPCore/ESPConstants.swift`. `contactEmail` is empty until `ESPConstants.feedbackEmail` is set;
  until then Support and the legal pages point to Settings › Feedback in the app.
- **Hero phone:** scrubbed by the scroll (`src/components/hero-scroll.tsx`): 132 transparent WebP
  frames in `public/hero/swivel/` — every other frame of the 264-frame render (2160×2160), cropped to
  the phone's box across all frames and scaled to 960×1328. The hero is a track with a sticky stage,
  measured from the copy: the last frame lands at 1.5× the scroll it takes the copy to leave, then holds briefly; Reduce Motion and no JavaScript get the last frame as a plain image. Re-encode from the frames folder:

  ```sh
  ffmpeg -i frame_%03d.png -vf "select='not(mod(n\,2))',crop=1280:1770:440:290,scale=960:-2:flags=lanczos" \
    -fps_mode vfr c_%03d.png
  for f in c_*.png; do n=$(printf "%03d" $((10#${f:2:3} - 1))); cwebp -q 72 -alpha_q 80 -m 6 "$f" -o public/hero/swivel/$n.webp; done
  ```

  It uses Apple's iPhone 17 Pro Max bezel, which Apple's Design Resources licence allows in marketing images.
- **Why it works deck** (`src/components/card-stack.tsx`): adapted from React Bits' Stack
  (reactbits.dev/components/stack, © David Haz, MIT + Commons Clause) on `motion` — a thrown card
  clears the pile and tucks underneath; it also autoplays (6 s, paused on hover, focus, off screen,
  a hidden tab and under Reduce Motion). The Stack section's deck (`stack-deck.tsx`) uses the same pile. The changes are listed at the top of the file.
- **E·S·P rings** use the app's indicator states (empty · current · banked).
- **Tailwind** runs through PostCSS (`postcss.config.mjs`), as in Next's CSS guide.
- **Loading screen** (`src/components/loading-screen.tsx`): the app's compound loop, ported 1:1 from
  `ESP/Packages/CordoMark` into `src/components/cordo-motion.ts` (geometry, easing, `handOff`, the
  carve-out renderer). Change both together. It plays once per session (`sessionStorage`), only with
  JavaScript, always finishes on the logo at rest, and pulses instead under Reduce Motion.

## Licence

This repository is public so the code can be read and learned from, but it isn't licensed for reuse: all rights reserved. The copy, legal texts, design and images belong to inCorso.dev ApS, the font to Klim Type Foundry, and the adapted Stack component keeps its original licence (see `src/components/card-stack.tsx`).
