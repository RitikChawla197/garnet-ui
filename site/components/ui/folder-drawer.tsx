"use client"

import * as React from "react"
import "./folder-drawer.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface FolderFile {
  id: string
  name: string
  size: string
}

export interface FolderDrawerProps {
  /** Folder label printed on the minimal cover. */
  label?: string
  files?: FolderFile[]
  defaultOpen?: boolean
  onSelectFile?: (file: FolderFile) => void
  className?: string
}

const DEFAULT_FILES: FolderFile[] = [
  { id: "f1", name: "motion.ts", size: "4.2 KB" },
  { id: "f2", name: "tokens.css", size: "2.8 KB" },
  { id: "f3", name: "schema.json", size: "1.9 KB" },
]

const FLAP_SPRING = { type: "spring", stiffness: 360, damping: 26, mass: 0.72 } as const
const INSTANT = { duration: 0 } as const

/**
 * Interactive 3D File Folder — Hairline folder silhouette whose sheets fan upward
 * on hover and tilt open into an interactive file list on click.
 */
export function FolderDrawer({
  label = "design-system",
  files = DEFAULT_FILES,
  defaultOpen = false,
  onSelectFile,
  className = "",
}: FolderDrawerProps) {
  const reduced = Boolean(useReducedMotion())
  const [hovered, setHovered] = React.useState(false)
  const [open, setOpen] = React.useState(defaultOpen)
  const [picked, setPicked] = React.useState<string>(files[0]?.id ?? "")

  const lift = open || hovered

  return (
    <div className={`rg-fld ${className}`.trim()} data-open={open ? "on" : undefined}>
      <div
        className="rg-fld__stage"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Back folder tab + pocket */}
        <div className="rg-fld__back" aria-hidden="true">
          <span className="rg-fld__tab" />
        </div>

        {/* Peeking fanned file sheets */}
        <div className="rg-fld__sheets" aria-hidden="true">
          {files.slice(0, 3).map((file, idx) => {
            const rot = (idx - 1) * 6.5
            const tx = (idx - 1) * 10
            const ty = open ? -26 - idx * 4 : hovered ? -15 - idx * 2 : -3 - idx
            return (
              <motion.div
                key={file.id}
                className="rg-fld__sheet"
                animate={
                  reduced
                    ? undefined
                    : {
                        y: ty,
                        x: lift ? tx : 0,
                        rotate: lift ? rot : 0,
                        scale: lift ? 1 : 0.94,
                      }
                }
                transition={reduced ? INSTANT : FLAP_SPRING}
              >
                <span className="rg-fld__sheet-line" />
                <span className="rg-fld__sheet-line rg-fld__sheet-line--short" />
              </motion.div>
            )
          })}
        </div>

        {/* Translucent interactive front flap */}
        <motion.button
          type="button"
          className="rg-fld__front"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          animate={
            reduced
              ? undefined
              : {
                  rotateX: open ? -34 : hovered ? -16 : 0,
                }
          }
          transition={reduced ? INSTANT : FLAP_SPRING}
        >
          <span className="rg-fld__front-top">
            <span className="rg-fld__gem" aria-hidden="true" />
            <span className="rg-fld__count">{files.length} files</span>
          </span>
          <span className="rg-fld__label">{label}</span>
        </motion.button>
      </div>

      {/* Expandable clean file list below folder */}
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="list"
            className="rg-fld__list"
            initial={reduced ? undefined : { opacity: 0, y: 6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduced ? undefined : { opacity: 0, y: -4, filter: "blur(4px)" }}
            transition={reduced ? INSTANT : FLAP_SPRING}
          >
            {files.map((f) => {
              const isSel = f.id === picked
              return (
                <button
                  key={f.id}
                  type="button"
                  className="rg-fld__item"
                  data-active={isSel ? "on" : undefined}
                  onClick={() => {
                    setPicked(f.id)
                    onSelectFile?.(f)
                  }}
                >
                  <span>{f.name}</span>
                  <span className="rg-fld__size">{f.size}</span>
                </button>
              )
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default FolderDrawer
