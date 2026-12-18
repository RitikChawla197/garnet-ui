"use client"

import { QuotaRateLimit } from "@/components/ui/quota-rate-limit"

export function QuotaRateLimitDemo() {
  return (
    <div className="demo-center">
      <QuotaRateLimit limit={100} defaultRemaining={20} resetSeconds={42} />
    </div>
  )
}

export default QuotaRateLimitDemo
