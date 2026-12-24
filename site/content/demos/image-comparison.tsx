"use client"

import { ImageComparison } from "@/components/ui/image-comparison"

export default function Demo() {
  return (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <ImageComparison beforeLabel="Original" afterLabel="Graded" />
    </div>
  )
}
