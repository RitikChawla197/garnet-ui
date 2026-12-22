"use client"

import * as React from "react"
import { ColorPicker } from "@/components/ui/color-picker"

const PRESETS = ["#be123c", "#ea580c", "#ca8a04", "#15803d", "#0e7490", "#4338ca", "#a21caf", "#ededf0"]

export function ColorPickerDemo() {
  const [c, setC] = React.useState("#be123c")
  return (
    <div className="demo-center">
      <ColorPicker value={c} onChange={setC} presets={PRESETS} alpha />
    </div>
  )
}

export default ColorPickerDemo
