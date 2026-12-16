"use client"

import * as React from "react"
import "./dock.css"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"

export interface DockItem {
  id: string
  label: string
  icon: React.ReactNode
  active?: boolean
  onClick?: () => void
  href?: string
}

export interface DockProps {
  items: DockItem[]
  /** Base tile diameter in pixels. Defaults to 42. */
  baseSize?: number
  /** Peak magnified size on pointer hover. Defaults to 62. */
  maxSize?: number
  /** Horizontal pointer falloff radius in pixels. Defaults to 110. */
  distance?: number
  className?: string
}

const MAG_SPRING = { mass: 0.14, stiffness: 220, damping: 16 } as const
const TIP_SPRING = { type: "spring" as const, duration: 0.32, bounce: 0.2 }

function DockTile({
  item,
  mouseX,
  baseSize,
  maxSize,
  distance,
  reduced,
}: {
  item: DockItem
  mouseX: MotionValue<number>
  baseSize: number
  maxSize: number
  distance: number
  reduced: boolean
}) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [hovered, setHovered] = React.useState(false)

  const distFromMouse = useTransform(mouseX, (val) => {
    const el = ref.current
    if (!el || val === Infinity) return distance + 1
    const rect = el.getBoundingClientRect()
    return val - (rect.left + rect.width / 2)
  })

  const rawSize = useTransform(
    distFromMouse,
    [-distance, 0, distance],
    [baseSize, maxSize, baseSize],
  )
  const size = useSpring(rawSize, MAG_SPRING)
  const iconScale = useTransform(size, [baseSize, maxSize], [1, 1.24])

  const tileContent = (
    <>
      <motion.span className="rg-dock__icon" style={reduced ? undefined : { scale: iconScale }}>
        {item.icon}
      </motion.span>
      {item.active && <span className="rg-dock__dot" aria-hidden="true" />}
    </>
  )

  return (
    <motion.div
      ref={ref}
      className="rg-dock__slot"
      style={reduced ? { width: baseSize, height: baseSize } : { width: size, height: size }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <AnimatePresence>
        {hovered && (
          <motion.span
            role="tooltip"
            className="rg-dock__tip"
            initial={reduced ? false : { opacity: 0, y: 4, scale: 0.9, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.92, filter: "blur(3px)" }}
            transition={reduced ? { duration: 0 } : TIP_SPRING}
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      {item.href ? (
        <a
          href={item.href}
          className="rg-dock__tile"
          data-active={item.active ? "on" : undefined}
          aria-label={item.label}
          onClick={item.onClick}
        >
          {tileContent}
        </a>
      ) : (
        <button
          type="button"
          className="rg-dock__tile"
          data-active={item.active ? "on" : undefined}
          aria-label={item.label}
          aria-pressed={item.active}
          onClick={item.onClick}
        >
          {tileContent}
        </button>
      )}
    </motion.div>
  )
}

export function Dock({
  items,
  baseSize = 42,
  maxSize = 62,
  distance = 110,
  className = "",
}: DockProps) {
  const mouseX = useMotionValue(Infinity)
  const reduce = Boolean(useReducedMotion())

  return (
    <nav
      aria-label="Dock"
      className={`rg-dock ${className}`}
      style={{ ["--dk-base" as string]: `${baseSize}px` }}
      onMouseMove={(e) => {
        if (!reduce) mouseX.set(e.clientX)
      }}
      onMouseLeave={() => mouseX.set(Infinity)}
    >
      {items.map((item) => (
        <DockTile
          key={item.id}
          item={item}
          mouseX={mouseX}
          baseSize={baseSize}
          maxSize={maxSize}
          distance={distance}
          reduced={reduce}
        />
      ))}
    </nav>
  )
}

export default Dock
