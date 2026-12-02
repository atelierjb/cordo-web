import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { LoadingScreen } from "@/components/loading-screen";
import { MesurerMount } from "@/components/mesurer-mount";
import { SiteFooter, SiteNav } from "@/components/site-chrome";
import { home } from "@/content/landings/home";
import { appStoreId, brand, loaderSeenKey, shareImage, siteUrl, storeName } from "@/content/site";
import "./globals.css";

// Untitled Sans Regular from Klim (web licence) — the app's only face. One weight,
// so nothing is ever synthesised bold.
const untitled = localFont({
  src: "./fonts/untitled-sans-regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-untitled",
  adjustFontFallback: "Arial",
});

// The site's title and description are the home page's (content/landings/home.ts).
const { tagline, description } = home.meta;

export const metadata: Metadata = {
  // Relative addresses in metadata (each page's canonical) are under the canonical host.
  metadataBase: new URL(siteUrl),
  title: { default: `${brand} — ${tagline}`, template: `%s · ${brand}` },
  description,
  applicationName: storeName,
  // The home page's share image; a page with its own sets it in its own openGraph.
  openGraph: { title: `${brand} — ${tagline}`, description, type: "website", images: [shareImage("home")] },
  // A large picture on X too (it takes the Open Graph image).
  twitter: { card: "summary_large_image" },
  // Shows the App Store banner in Safari on iPhone.
  other: { "apple-itunes-app": `app-id=${appStoreId}` },
};

export const viewport: Viewport = {
  themeColor: "#ededE9",
};

// Runs before the first paint: marks that JavaScript is on (the loader only shows with it), skips the
// loader if this session has already seen it or on a phone-sized screen, and on a landing page
// (the home page and /for/…: links.ts › isLandingPath)
// starts the ground at night under the hero (hero-backdrop.tsx takes it from there). Skipped from the
// start (`loader-skipped`), the hero comes in on its own first frames, in CSS (globals.css), rather
// than after the script: on a phone over a slow connection the loader and the wait for the script held
// the hero's copy back for seconds.
const loaderGate = `(function(){var d=document.documentElement;d.classList.add("js");if(location.pathname==="/"||location.pathname.indexOf("/for/")===0||location.pathname==="/esp-method")d.style.setProperty("--page-bg","var(--color-night)");try{if(sessionStorage.getItem("${loaderSeenKey}")||matchMedia("(max-width: 639px)").matches)d.classList.add("loader-seen","loader-skipped")}catch(e){}})()`;

// Plausible Analytics counts visits — no cookies, nothing that identifies anyone (the privacy policy
// says so: legal.ts). On the live site only, not in development or on preview deployments. Its
// script and the events it sends go through this site's own address (next.config.ts › rewrites).
const analytics = process.env.VERCEL_ENV === "production";
const plausibleInit = `window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init({endpoint:"/api/event"})`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The gate script changes <html>'s classes before React hydrates.
    // data-scroll-behavior: Next turns the smooth scroll (globals.css) off while it changes pages,
    // so a new page still opens at its top at once; only in-page links (the nav) glide.
    <html lang="en" className={untitled.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: loaderGate }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <LoadingScreen />
        <SiteNav />
        <main className="flex-1 overflow-x-clip">{children}</main>
        <SiteFooter />
        {analytics && (
          <>
            <Script id="plausible-init" strategy="afterInteractive">
              {plausibleInit}
            </Script>
            <Script src="/js/script.js" strategy="afterInteractive" />
          </>
        )}
        {/* Design tools (Mesurer), in development only */}
        <MesurerMount />
      </body>
    </html>
  );
}
