"use client"

import * as React from "react"
import { SkeletonLoader } from "@/components/ui/skeleton-loader"

export function SkeletonLoaderDemo() {
  const [loading, setLoading] = React.useState(true)
  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <SkeletonLoader loading={loading} variant="profile">
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <strong style={{ fontSize: 12 }}>Maya Lin · Staff Engineer</strong>
          <span style={{ fontSize: 11, opacity: 0.72 }}>
            Loaded workspace permissions, audit stream, and active deployment keys.
          </span>
        </div>
      </SkeletonLoader>
      <button type="button" className="ctl" data-on={!loading ? "on" : undefined} onClick={() => setLoading((v) => !v)}>
        {loading ? "Reveal loaded state" : "Show skeleton shimmer"}
      </button>
    </div>
  )
}

export default SkeletonLoaderDemo
