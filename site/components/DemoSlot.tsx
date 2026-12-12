"use client"

import { DEMOS } from "@/content/demos"

export function DemoSlot({ slug }: { slug: string }) {
  const Demo = DEMOS[slug]
  if (!Demo) return null
  return <Demo />
}
