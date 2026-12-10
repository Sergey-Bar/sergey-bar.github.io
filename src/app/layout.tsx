import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import localFont from "next/font/local";

import { MotionDirector } from "@/components/motion-director";
import { PersonJsonLd } from "@/components/person-jsonld";
import { images } from "@/content/hero";
import { site } from "@/content/site";

import "./globals.css";

/**
 * Both faces ship as packages, so the build never fetches a font: a deploy
 * cannot fail because Google Fonts answered oddly, as one did. Geist is the
 * text face. JetBrains Mono, the variable Latin file from Fontsource (OFL), is
 * reserved for terminal output: the scan transcript, the loading line and the
 * key hint. On Apple devices the stylesheet names SF Pro and SF Mono first, so
 * these two are what every other device reads.
 */
const mono = localFont({
  src: "../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: {
    default: site.title,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: site.domain,
    siteName: site.name,
    title: site.title,
    description: site.description,
    // Static asset: GitHub Pages has no image optimisation server (§3.1).
    images: [{ url: images.og, width: 1200, height: 630, alt: site.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: [images.og],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon.svg?v=3", type: "image/svg+xml" },
      { url: "/favicon-32.png?v=3", sizes: "32x32", type: "image/png" },
      { url: "/icon-512.png?v=3", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-icon.png?v=3",
  },
};

export const viewport: Viewport = {
  // The browser's own chrome matches the light ground, the page's default.
  themeColor: "#f6f7fa",
  colorScheme: "light",
  // The composer is fixed to the bottom; the virtual keyboard must shrink the
  // layout viewport rather than cover it.
  interactiveWidget: "resizes-content",
};

/**
 * Runs before the body parses. `data-js` is the switch that lets the stylesheet
 * hold scroll-reveal targets hidden at all: without it a visitor who never runs
 * JavaScript sees the finished page. The home page's opening screen is decided
 * here too: once per browser session, never under reduced motion, never for a
 * script-less visitor (who gets no
 * `data-boot` and so never a screen that only a script would lift).
 * A reader's chosen ground (light or dark) and reading aids (larger text,
 * higher contrast, reduced motion) are restored here as well, before the first
 * paint, so the page never flashes the other state.
 *
 * A reload, or a return through history, with a section's hash in the URL
 * would have the browser restore the scroll and then glide to the fragment.
 * The hash is set aside here (the director puts it back once the page has
 * settled) so the browser restores where the reader was, and nothing moves.
 */
const motionFlag =
  'try{var d=document.documentElement;d.dataset.js="";' +
  'var L=localStorage,t=L.getItem("theme"),c=L.getItem("calm");if(t==="dark"||t==="auto")d.dataset.theme=t;' +
  'if(L.getItem("text"))d.dataset.text="large";if(L.getItem("contrast"))d.dataset.contrast="more";' +
  'if(c){d.dataset.calm="";d.dataset.motion="off"}' +
  'localStorage.removeItem("motion");' +
  'if(!c&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&' +
  'location.pathname==="/"&&!sessionStorage.getItem("booted"))' +
  '{d.dataset.boot="";sessionStorage.setItem("booted","1")}' +
  'var n=performance.getEntriesByType("navigation")[0];' +
  'if(n&&(n.type==="reload"||n.type==="back_forward")&&location.hash)' +
  '{window.__hash=location.hash;history.replaceState(history.state,"",location.pathname+location.search)}}catch(e){}';

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${mono.variable}`}>
      <body className="min-h-dvh antialiased">
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-chip)] focus:border focus:border-ink focus:bg-surface focus:px-3 focus:py-2 focus:t-small"
        >
          Skip to content
        </a>
        <PersonJsonLd />
        {children}
        <MotionDirector />
      </body>
    </html>
  );
}
