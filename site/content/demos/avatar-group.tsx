"use client"

import { AvatarGroup } from "@/components/ui/avatar-group"

export function AvatarGroupDemo() {
  return (
    <div className="demo-center">
      <AvatarGroup
        maxVisible={4}
        members={[
          { id: "m1", name: "Maya Lin", role: "Lead", initials: "ML", color: "#9f1239", presence: "online" },
          { id: "m2", name: "Devon Patel", role: "Security", initials: "DP", color: "#1e40af", presence: "online" },
          { id: "m3", name: "Sora Takahashi", role: "Design", initials: "ST", color: "#065f46", presence: "away" },
          { id: "m4", name: "Elena Costa", role: "Platform", initials: "EC", color: "#6b21a8", presence: "busy" },
          { id: "m5", name: "Kai Brooks", role: "Infra", initials: "KB", color: "#334155", presence: "online" },
          { id: "m6", name: "Nadia Kim", role: "QA", initials: "NK", color: "#92400e", presence: "offline" },
        ]}
      />
    </div>
  )
}

export default AvatarGroupDemo
