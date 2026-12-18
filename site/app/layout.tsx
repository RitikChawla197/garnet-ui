import type { Metadata } from "next"
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { SiteNav } from "@/components/SiteNav"
import { MotionProvider } from "@/components/Motion"

const fontDisplay = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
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

const THEME_INIT = `(function(){try{var t=localStorage.getItem('garnet-theme');if(t==='light'){document.documentElement.classList.add('light');document.documentElement.style.colorScheme='light';}var a=localStorage.getItem('garnet-accent');if(a&&/^#[0-9a-fA-F]{6}$/.test(a)){document.documentElement.style.setProperty('--accent',a);}}catch(e){}})();`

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
          <SiteNav />
          {children}
        </MotionProvider>
      </body>
    </html>
  )
}
