"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Tooltip } from "@/components/ui/tooltip"

export function ThemeToggle() {
  const [light, setLight] = React.useState(false)
  const reduce = useReducedMotion()

  React.useEffect(() => {
    setLight(document.documentElement.classList.contains("light"))
  }, [])

  const toggle = () => {
    const next = !light
    setLight(next)
    const root = document.documentElement
    root.classList.toggle("light", next)
    root.style.colorScheme = next ? "light" : "dark"
    // component CSS keys its light rules off [data-theme], not the class
    root.setAttribute("data-theme", next ? "light" : "dark")
    try {
      localStorage.setItem("garnet-theme", next ? "light" : "dark")
    } catch {}
  }

  return (
    <Tooltip content={light ? "Dark mode" : "Light mode"} side="bottom">
      <button
        type="button"
        className="snav__theme"
        onClick={toggle}
        aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      >
      <AnimatePresence mode="wait" initial={false}>
        {light ? (
          <motion.svg
            key="moon"
            viewBox="0 0 16 16"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            initial={reduce ? false : { rotate: -45, scale: 0.7, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { rotate: 45, scale: 0.7, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <path d="M13.5 9.8A5.5 5.5 0 0 1 6.2 2.5a5.5 5.5 0 1 0 7.3 7.3Z" />
          </motion.svg>
        ) : (
          <motion.svg
            key="sun"
            viewBox="0 0 16 16"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            initial={reduce ? false : { rotate: -45, scale: 0.7, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { rotate: 45, scale: 0.7, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <circle cx="8" cy="8" r="3" />
            <path d="M8 1.5v1.3M8 13.2v1.3M3.4 3.4l.9.9M11.7 11.7l.9.9M1.5 8h1.3M13.2 8h1.3M3.4 12.6l.9-.9M11.7 4.3l.9-.9" />
          </motion.svg>
        )}
      </AnimatePresence>
    </button>
    </Tooltip>
  )
}
