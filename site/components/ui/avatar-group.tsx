"use client"

import * as React from "react"
import "./avatar-group.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type AvatarPresence = "online" | "busy" | "away" | "offline"

export interface AvatarMember {
  id: string
  name: string
  role?: string
  initials: string
  color?: string
  presence?: AvatarPresence
}

export interface AvatarGroupProps {
  members: AvatarMember[]
  maxVisible?: number
  className?: string
}

const INSTANT = { duration: 0 } as const
const POP = { type: "spring" as const, duration: 0.24, bounce: 0.22 }

export function AvatarGroup({
  members,
  maxVisible = 4,
  className = "",
}: AvatarGroupProps) {
  const reduce = useReducedMotion()
  const [hoveredId, setHoveredId] = React.useState<string | null>(null)
  const [showOverflow, setShowOverflow] = React.useState(false)

  const visible = members.slice(0, maxVisible)
  const hidden = members.slice(maxVisible)
  const hoveredMember = visible.find((m) => m.id === hoveredId) ?? null

  return (
    <div className={`rg-avg ${className}`}>
      <div className="rg-avg__stack" role="group" aria-label="Collaborators">
        {visible.map((member, idx) => (
          <motion.button
            key={member.id}
            type="button"
            className="rg-avg__item"
            style={{
              zIndex: hoveredId === member.id ? 20 : visible.length - idx,
              background: member.color ?? "#262629",
            }}
            aria-label={`${member.name}${member.presence ? ` (${member.presence})` : ""}`}
            onMouseEnter={() => setHoveredId(member.id)}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => setHoveredId(member.id)}
            onBlur={() => setHoveredId(null)}
            whileHover={reduce ? undefined : { y: -3, scale: 1.08 }}
            transition={reduce ? INSTANT : POP}
          >
            <span className="rg-avg__init">{member.initials}</span>
            {member.presence && (
              <span className="rg-avg__dot" data-presence={member.presence} aria-hidden="true" />
            )}
          </motion.button>
        ))}

        {hidden.length > 0 && (
          <button
            type="button"
            className="rg-avg__more"
            aria-expanded={showOverflow}
            onClick={() => setShowOverflow((v) => !v)}
          >
            +{hidden.length}
          </button>
        )}
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        {hoveredMember ? (
          <motion.div
            key={`tip-${hoveredMember.id}`}
            className="rg-avg__pill"
            initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0 }}
            transition={reduce ? INSTANT : POP}
          >
            <span className="rg-avg__pname">{hoveredMember.name}</span>
            {hoveredMember.role && <span className="rg-avg__prole">{hoveredMember.role}</span>}
          </motion.div>
        ) : showOverflow && hidden.length > 0 ? (
          <motion.div
            key="overflow"
            className="rg-avg__pill"
            initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0 }}
            transition={reduce ? INSTANT : POP}
          >
            <span className="rg-avg__prole">
              Also in room: {hidden.map((m) => m.name).join(", ")}
            </span>
          </motion.div>
        ) : (
          <div key="idle" className="rg-avg__pill rg-avg__pill--muted">
            <span className="rg-avg__prole">{members.length} active reviewers</span>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
