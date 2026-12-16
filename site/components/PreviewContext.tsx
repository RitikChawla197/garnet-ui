"use client"

import * as React from "react"

const CanvasFullscreenContext = React.createContext(false)

export function CanvasFullscreenProvider({
  full,
  children,
}: {
  full: boolean
  children: React.ReactNode
}) {
  return (
    <CanvasFullscreenContext.Provider value={full}>
      {children}
    </CanvasFullscreenContext.Provider>
  )
}

export function useCanvasFullscreen() {
  return React.useContext(CanvasFullscreenContext)
}
