import type { Metadata } from "next"
import { Archivo, Inter, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import "./garnet.css"
import { SiteChrome } from "@/components/SiteChrome"
import { MotionProvider } from "@/components/Motion"

const fontDisplay = Archivo({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-garnet-display",
})

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-garnet-sans",
})

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-garnet-mono",
})

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://garnet-ui-lime.vercel.app"

const WEBSITE_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Garnet UI",
  alternateName: ["GarnetUI", "garnet-ui"],
  url: SITE_URL,
})

/**
 * Runs before paint.
 *
 * Component CSS in this library uses two different conventions for light
 * styling — `html.light .rg-x` in some files, `[data-theme="light"] .rg-x`
 * in others — so both have to be set together or components disagree with
 * each other.
 *
 * A template showcase is a fixed design, not something the visitor themes:
 * Chronicle is dark whatever the site preference is. Setting the page theme
 * from the template itself keeps both conventions pointing the same way.
 * Doing it here rather than in React avoids a flash of the wrong theme.
 */
const LIGHT_TEMPLATES = [
  "culio", "galileo", "lightbox", "meeting-iq",
  "prodexa", "reframe", "spherule", "zel",
]

const THEME_INIT = `(function(){try{
var d=document.documentElement;
var setLight=function(){d.classList.add('light');d.style.colorScheme='light';d.setAttribute('data-theme','light');};
var setDark=function(){d.classList.remove('light');d.style.colorScheme='dark';d.setAttribute('data-theme','dark');};
var m=location.pathname.match(/^\\/templates\\/([^\\/?#]+)/);
if(m){ (${JSON.stringify(LIGHT_TEMPLATES)}.indexOf(m[1])>-1?setLight:setDark)(); }
else { var t=localStorage.getItem('garnet-theme'); (t!=='dark'?setLight:setDark)();
  var a=localStorage.getItem('garnet-accent');
  if(a&&/^#[0-9a-fA-F]{6}$/.test(a)){d.style.setProperty('--accent',a);
    /* Same choice as lib/contrast readableInk, inlined because this runs
       before any bundle loads. A themed button whose label is unreadable
       for one paint is still a flash of unreadable text. */
    var lum=function(h){var c=[1,3,5].map(function(i){var v=parseInt(h.substr(i,2),16)/255;
      return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});
      return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];};
    var bg=lum(a), ink='#09090b';
    var cand=['#ffffff','#15151a','#09090b'];
    for(var i=0;i<cand.length;i++){var cl=lum(cand[i]);
      var hi=Math.max(bg,cl), lo=Math.min(bg,cl);
      if((hi+0.05)/(lo+0.05)>=4.5){ink=cand[i];break;}}
    d.style.setProperty('--accent-ink',ink);} }
}catch(e){}})();`

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" },
  title: "Garnet UI — The interface details nobody ships",
  description:
    "OTP inputs, toasts, tooltips, AI tool calls, reasoning streams and agent timelines. Free, open source, installed one file at a time with the shadcn CLI.",
  icons: {
    icon: [
      { url: "/icon", type: "image/png", sizes: "96x96" },
      { url: "/garnet-favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-icon", type: "image/png", sizes: "180x180" }],
  },
  openGraph: {
    siteName: "Garnet UI",
    url: SITE_URL,
    title: "Garnet UI",
    description: "The interface details nobody ships.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Garnet UI",
    description: "The interface details nobody ships.",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fontDisplay.variable} ${fontSans.variable} ${fontMono.variable}`}
    >
      <head suppressHydrationWarning>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <script
          suppressHydrationWarning
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: WEBSITE_JSON_LD }}
        />
      </head>
      <body>
        <MotionProvider>
          <SiteChrome>{children}</SiteChrome>
        </MotionProvider>
      </body>
    </html>
  )
}
