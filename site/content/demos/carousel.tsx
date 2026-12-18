"use client"

import { Carousel } from "@/components/ui/carousel"

export function CarouselDemo() {
  return (
    <div className="demo-center">
      <Carousel
        autoplay
        loop
        slides={[
          {
            id: "s1",
            tag: "Performance",
            metric: "0 primitives",
            title: "Lightweight TSX + CSS",
            caption: "Ships direct component files with motion/react and zero external bloat.",
          },
          {
            id: "s2",
            tag: "Governance",
            metric: "EU & SOC2",
            title: "Auditable AI controls",
            caption: "Built-in human gates, PII masking, cookie consent, and evaluation scorecards.",
          },
          {
            id: "s3",
            tag: "Developer DX",
            metric: "TSX & JSX",
            title: "Copy in your syntax",
            caption: "Inspect live dark or light contrast, tweak accent hues, and paste directly.",
          },
        ]}
      />
    </div>
  )
}

export default CarouselDemo
