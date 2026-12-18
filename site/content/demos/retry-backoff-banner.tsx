"use client"

import { RetryBackoffBanner } from "@/components/ui/retry-backoff-banner"

export function RetryBackoffBannerDemo() {
  return (
    <div className="demo-center">
      <RetryBackoffBanner attempt={2} maxAttempts={4} delaySeconds={4} />
    </div>
  )
}

export default RetryBackoffBannerDemo
