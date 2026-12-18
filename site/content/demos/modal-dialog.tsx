"use client"

import { ModalDialog } from "@/components/ui/modal-dialog"

export function ModalDialogDemo() {
  return (
    <div className="demo-center">
      <ModalDialog
        triggerLabel="Open deployment check"
        title="Promote revision #42?"
        description="Shifts 100% of production traffic onto the verified build with automatic rollback."
        confirmLabel="Promote"
      >
        Region: us-east-1 · Error rate: 0.01%
      </ModalDialog>
    </div>
  )
}

export default ModalDialogDemo
