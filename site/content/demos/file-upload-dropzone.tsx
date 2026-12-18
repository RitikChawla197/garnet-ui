"use client"

import { FileUploadDropzone } from "@/components/ui/file-upload-dropzone"

export function FileUploadDropzoneDemo() {
  return (
    <div className="demo-center">
      <FileUploadDropzone
        initialFiles={[
          { id: "seed-1", name: "policy-rules.json", size: 48200, progress: 100, status: "done" },
          { id: "seed-2", name: "audit-batch.pdf", size: 912000, progress: 54, status: "error", error: "Timeout" },
        ]}
      />
    </div>
  )
}

export default FileUploadDropzoneDemo
