import type { Metadata } from "next"
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { SiteNav } from "@/components/SiteNav"
import { MotionProvider } from "@/components/Motion"

const fontDisplay = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
})

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const THEME_INIT = `(function(){try{var t=localStorage.getItem('garnet-theme');if(t==='light'){document.documentElement.classList.add('light');document.documentElement.style.colorScheme='light';}var a=localStorage.getItem('garnet-accent');if(a&&/^#[0-9a-fA-F]{6}$/.test(a)){document.documentElement.style.setProperty('--accent',a);}}catch(e){}})();`

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://garnet-ui-lime.vercel.app"),
  alternates: { canonical: "./" },
  title: "Garnet UI — the AI interface components nobody ships",
  description:
    "Tool calls, reasoning, citations, agent timelines, diff proposals and token meters. Free, open source, installed one file at a time with the shadcn CLI.",
  icons: { icon: "/garnet-favicon.svg" },
  openGraph: {
    title: "Garnet UI",
    description: "The AI interface components nobody ships.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Garnet UI",
    description: "The AI interface components nobody ships.",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${fontDisplay.variable} ${fontSans.variable} ${fontMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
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
