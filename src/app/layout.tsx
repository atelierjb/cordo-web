import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { LoadingScreen } from "@/components/loading-screen";
import { MesurerMount } from "@/components/mesurer-mount";
import { SiteFooter, SiteNav } from "@/components/site-chrome";
import { appStoreId, loaderSeenKey, storeName } from "@/content/site";
import "./globals.css";

// Untitled Sans Regular from Klim (web licence, order [removed]) — the app's only face. One weight,
// so nothing is ever synthesised bold.
const untitled = localFont({
  src: "./fonts/untitled-sans-regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-untitled",
  adjustFontFallback: "Arial",
});

const description =
  "A daily confidence practice. Bank what you did across Effort, Success and Progress, watch your balance grow, and flip back through the proof on a doubting day.";

export const metadata: Metadata = {
  title: { default: `${storeName} — A daily confidence practice`, template: `%s · ${storeName}` },
  description,
  applicationName: storeName,
  openGraph: { title: `${storeName} — A daily confidence practice`, description, type: "website" },
  // Shows the App Store banner in Safari on iPhone.
  other: { "apple-itunes-app": `app-id=${appStoreId}` },
};

export const viewport: Viewport = {
  themeColor: "#ededE9",
};

// Runs before the first paint: marks that JavaScript is on (the loader only shows with it), hides the
// loader if this session has already seen it, and on the landing page starts the ground at night
// under the hero (hero-backdrop.tsx takes it from there).
const loaderGate = `(function(){var d=document.documentElement;d.classList.add("js");if(location.pathname==="/")d.style.setProperty("--page-bg","var(--color-night)");try{if(sessionStorage.getItem("${loaderSeenKey}"))d.classList.add("loader-seen")}catch(e){}})()`;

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
        {/* Design tools (Mesurer), in development only */}
        <MesurerMount />
      </body>
    </html>
  );
}
