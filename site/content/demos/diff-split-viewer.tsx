"use client"

import * as React from "react"
import { DiffSplitViewer } from "@/components/ui/diff-split-viewer"

const BEFORE = `export function rateLimit(req: Request) {
  const key = req.headers.get("x-api-key")
  const bucket = buckets.get(key)
  if (!bucket) {
    return { ok: true }
  }
  if (bucket.tokens <= 0) {
    return { ok: false, retryAfter: 60 }
  }
  bucket.tokens -= 1
  return { ok: true }
}`

const AFTER = `export function rateLimit(req: Request) {
  const key = req.headers.get("x-api-key")
  if (!key) return { ok: false, reason: "missing key" }

  const bucket = buckets.get(key) ?? createBucket(key)
  if (bucket.tokens <= 0) {
    return { ok: false, retryAfter: bucket.resetIn }
  }
  bucket.tokens -= 1
  bucket.lastSeen = Date.now()
  return { ok: true }
}`

export function DiffSplitViewerDemo() {
  return (
    <div className="demo-center">
      <DiffSplitViewer
        before={BEFORE}
        after={AFTER}
        title="lib/rate-limit.ts"
        beforeLabel="main"
        afterLabel="pr #412"
      />
    </div>
  )
}

export default DiffSplitViewerDemo
