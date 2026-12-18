import type { MetadataRoute } from "next"
import { ENTRIES } from "@/content/catalogue"
import { TEMPLATES } from "@/content/templates"

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://garnet-ui-lime.vercel.app"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/components`, changeFrequency: "weekly", priority: 0.9 },
    ...ENTRIES.map((e) => ({
      url: `${BASE_URL}/components/${e.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: `${BASE_URL}/templates`, changeFrequency: "weekly" as const, priority: 0.9 },
    ...TEMPLATES.map((t) => ({
      url: `${BASE_URL}/templates/${t.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ]
}
