let activeScrollRaf = 0

function cancelActiveScroll() {
  if (activeScrollRaf) {
    window.cancelAnimationFrame(activeScrollRaf)
    activeScrollRaf = 0
  }
}

export function smoothScrollTo(targetY: number, durationMs?: number) {
  if (typeof window === "undefined") return
  cancelActiveScroll()

  const clampedTarget = Math.max(0, Math.round(targetY))
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const startY = window.scrollY || document.documentElement.scrollTop || 0
  const distance = clampedTarget - startY

  if (reduced || Math.abs(distance) < 4) {
    window.scrollTo({ top: clampedTarget, behavior: "instant" as ScrollBehavior })
    return
  }

  const dur = durationMs ?? Math.min(900, Math.max(520, Math.abs(distance) * 0.28))
  const startTime = performance.now()

  const interrupt = () => {
    cancelActiveScroll()
    cleanup()
  }

  const cleanup = () => {
    window.removeEventListener("wheel", interrupt)
    window.removeEventListener("touchstart", interrupt)
    window.removeEventListener("pointerdown", interrupt)
  }

  window.addEventListener("wheel", interrupt, { passive: true, once: true })
  window.addEventListener("touchstart", interrupt, { passive: true, once: true })
  window.addEventListener("pointerdown", interrupt, { passive: true, once: true })

  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / dur)
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    window.scrollTo({ top: startY + distance * eased, behavior: "instant" as ScrollBehavior })
    if (t < 1) {
      activeScrollRaf = window.requestAnimationFrame(step)
    } else {
      activeScrollRaf = 0
      cleanup()
    }
  }

  activeScrollRaf = window.requestAnimationFrame(step)
}

export function smoothScrollToTop() {
  smoothScrollTo(0)
}

export function smoothScrollToId(id: string, offset = 96) {
  if (typeof window === "undefined") return
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + (window.scrollY || document.documentElement.scrollTop) - offset
  smoothScrollTo(top, 480)
}
