# cordo-web

The website for Cordo (App Store: inCordo) — the landing page, the public Privacy Policy and Terms
of Service, and Support. Next.js 16 (App Router, static), Tailwind 4.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # every route prerenders as static HTML
```

## Where things come from

- **Design:** pen.dev, `ESP/Marketing/cordo-app-design-sketches.pen` › "Cordo — Website explorations" ›
  **"A++ · Sharp (edited)"**. Tokens in `src/app/globals.css` mirror the board and the app's
  `Shared/DesignSystem/DSColor.swift`; the dark band re-scopes them with `.theme-dark`.
- **Type:** Untitled Sans Regular (Klim, web licence, order [removed]) in `src/app/fonts/`. Regular
  weight only — never add bold.
- **Copy:** follows the app's glossary (ESP/CLAUDE.md): deposit / bank / balance, no streaks, never
  "only goes up".
- **Legal text** (`src/content/legal.ts`) is the public copy of the app's
  `App/Features/Onboarding/LegalDocument.swift`. App Store Connect links to `/privacy`; change both together.
- **Why it works cards** (`src/content/why.ts`) mirror `App/Features/Science/ScienceView.swift`.
- **Facts** (`src/content/site.ts`): App Store ID, trial length, legal date and the support address
  follow `ESPCore/ESPConstants.swift`. `contactEmail` is empty until `ESPConstants.feedbackEmail` is set;
  until then Support and the legal pages point to Settings › Feedback in the app.
- **Hero phone:** the swivel is 156 PNG frames (2160×3840, transparent) played at 60 fps, encoded twice
  with alpha into `public/hero/` — VP9 for Chrome/Firefox, HEVC for Safari and iOS — and its last frame
  (`src/assets/home-phone.png`) is the still for Reduce Motion and fallbacks. Re-encode from the frames folder:

  ```sh
  ffmpeg -framerate 60 -i frame_%03d.png -vf scale=1080:1920:flags=lanczos -c:v libvpx-vp9 \
    -pix_fmt yuva420p -b:v 0 -crf 30 -row-mt 1 -auto-alt-ref 0 -an public/hero/swivel.webm
  ffmpeg -framerate 60 -i frame_%03d.png -vf scale=1080:1920:flags=lanczos,format=bgra \
    -c:v hevc_videotoolbox -alpha_quality 0.9 -q:v 65 -tag:v hvc1 -movflags +faststart -an public/hero/swivel-hevc.mov
  ```

  It uses Apple's iPhone 17 Pro Max bezel, which Apple's Design Resources licence allows in marketing images.
- **Why it works deck** (`src/components/card-stack.tsx`): adapted from React Bits' Stack
  (reactbits.dev/components/stack, © David Haz, MIT + Commons Clause) on `motion` — a thrown card
  clears the pile and tucks underneath; it also autoplays (6 s, paused on hover, focus, off screen,
  a hidden tab and under Reduce Motion). The changes are listed at the top of the file.
- **E·S·P rings** use the app's indicator states (empty · current · banked).
- **Tailwind** runs through PostCSS (`postcss.config.mjs`), as in Next's CSS guide.
- **Loading screen** (`src/components/loading-screen.tsx`): the app's compound loop, ported 1:1 from
  `ESP/Packages/CordoMark` into `src/components/cordo-motion.ts` (geometry, easing, `handOff`, the
  carve-out renderer). Change both together. It plays once per session (`sessionStorage`), only with
  JavaScript, always finishes on the logo at rest, and pulses instead under Reduce Motion.
