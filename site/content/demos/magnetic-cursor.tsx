"use client"

import { MagneticCursor } from "@/components/ui/magnetic-cursor"

export function MagneticCursorDemo() {
  return (
    <div className="demo-center">
      <MagneticCursor
        targets={[
          { id: "t1", label: "Explore docs" },
          { id: "t2", label: "Copy CLI" },
          { id: "t3", label: "Star repo" },
        ]}
      />
    </div>
  )
}

export default MagneticCursorDemo
