// One place for the facts the site states. Keep them in step with the app:
// ESPCore/ESPConstants.swift (IDs, trial length, legal version, feedback address) and Brand.swift.

/** The app's name as the copy (and the site's title) says it: its App Store name. */
export const brand = "inCordo";
/** The App Store listing's name (Cordo was taken), used for the wordmark. */
export const storeName = "inCordo";

/** The company that makes the app. */
export const maker = { name: "inCorso.dev ApS", url: "https://incorso.dev" };

/** The site's canonical address: incordo.app redirects to it. */
export const siteUrl = "https://www.incordo.app";

/** A page's share image (public/og/<name>.png, 1200 × 630: scripts/og-images.py draws them). */
export const shareImage = (name: string) => ({ url: `/og/${name}.png`, width: 1200, height: 630 });

export const appStoreId = "6822337256";
export const appStoreUrl = `https://apps.apple.com/app/id${appStoreId}`;

/** The App Store listing: the oldest iOS it runs on, and its category (for the site's structured data). */
export const minimumIos = "26";
export const appStoreCategory = "LifestyleApplication";

export const freeTrialMonths = 1; // App Store Connect: "Free, 1 month" (Apple has no 30-day option)

/** ESPConstants.currentLegalVersion — the date both legal documents were last changed. */
export const legalUpdated = "2026-10-13";

/**
 * Mirrors ESPConstants.feedbackEmail: the Support page's mail button and the legal pages' contact.
 * If it's ever emptied, they point to the in-app Feedback page instead, as the app's LegalDocument does.
 */
export const contactEmail = "info@incordo.app";

/** sessionStorage key: the loading screen has played this session (read before paint in layout.tsx). */
export const loaderSeenKey = "cordo-loader";
