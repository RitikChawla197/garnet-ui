"use client"

import { FileDropzone } from "@/components/ui/file-dropzone"

export default function Demo() {
  return (
    <div style={{ width: "100%", maxWidth: 420 }}>
      <FileDropzone
        accept="image/*,.pdf"
        maxSize={2 * 1024 * 1024}
        maxFiles={4}
        label="Drop files or browse"
        hint="Images or PDF, up to 2 MB, 4 files max"
      />
    </div>
  )
}
