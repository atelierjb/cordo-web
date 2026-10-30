// One place for the facts the site states. Keep them in step with the app:
// ESPCore/ESPConstants.swift (IDs, trial length, legal version, feedback address) and Brand.swift.

export const brand = "Cordo";
/** The App Store listing's name (Cordo was taken), used for the wordmark. */
export const storeName = "inCordo";

export const appStoreId = "6822337256";
export const appStoreUrl = `https://apps.apple.com/app/id${appStoreId}`;

export const freeTrialDays = 30;

/** ESPConstants.currentLegalVersion — the date both legal documents were last changed. */
export const legalUpdated = "2026-10-13";

/**
 * ESPConstants.feedbackEmail. Empty until the support address exists; the legal pages and Support
 * then point to the in-app Feedback page instead, exactly as the app's LegalDocument does.
 */
export const contactEmail = "";

/** sessionStorage key: the loading screen has played this session (read before paint in layout.tsx). */
export const loaderSeenKey = "cordo-loader";
