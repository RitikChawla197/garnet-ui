"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "./citation.css";

export interface CitationSource {
  title: string;
  url: string;
  snippet?: string;
}

export interface CitedTextProps {
  text: string;
  sources: CitationSource[];
  className?: string;
}

const CARD_WIDTH = 288;
const VIEWPORT_PAD = 12;
const POP = { type: "spring" as const, stiffness: 460, damping: 28, mass: 0.7 };

function getHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

interface ChipProps {
  num: number;
  source: CitationSource;
}

function Chip({ num, source }: ChipProps) {
  const reduced = Boolean(useReducedMotion());
  const chipRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const cardId = useId();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number; place: "top" | "bottom" }>({
    left: 0,
    top: 0,
    place: "top",
  });

  useEffect(() => {
    setMounted(true);
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    };
  }, []);

  const clearTimer = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearTimer();
    closeTimer.current = window.setTimeout(() => setOpen(false), 120);
  }, [clearTimer]);

  const updatePosition = useCallback(() => {
    const el = chipRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const center = rect.left + rect.width / 2;
    const left = Math.max(VIEWPORT_PAD, Math.min(vw - CARD_WIDTH - VIEWPORT_PAD, center - CARD_WIDTH / 2));
    const roomAbove = rect.top;
    const place: "top" | "bottom" = roomAbove > 170 || roomAbove > vh - rect.bottom ? "top" : "bottom";
    const top = place === "top" ? rect.top - 8 : rect.bottom + 8;
    setCoords({ left, top, place });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const onMove = () => updatePosition();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, updatePosition]);

  const host = getHost(source.url);
  const initial = (host[0] ?? "S").toUpperCase();

  return (
    <span className="rg-cite__wrap">
      <motion.button
        ref={chipRef}
        type="button"
        className="rg-cite__chip"
        data-open={open || undefined}
        aria-expanded={open}
        aria-describedby={open ? cardId : undefined}
        onMouseEnter={() => {
          clearTimer();
          setOpen(true);
        }}
        onMouseLeave={scheduleClose}
        onFocus={() => {
          clearTimer();
          setOpen(true);
        }}
        onBlur={scheduleClose}
        onClick={() => {
          clearTimer();
          setOpen((v) => !v);
        }}
        whileHover={reduced ? undefined : { scale: 1.08, y: -1 }}
        whileTap={reduced ? undefined : { scale: 0.94 }}
        transition={POP}
      >
        {num}
      </motion.button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <div
                className="rg-cite__portal"
                style={{
                  left: coords.left,
                  top: coords.top,
                  transform: coords.place === "top" ? "translateY(-100%)" : "none",
                }}
                onMouseEnter={clearTimer}
                onMouseLeave={scheduleClose}
              >
                <motion.a
                  id={cardId}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="tooltip"
                  className="rg-cite__card"
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: coords.place === "top" ? 6 : -6,
                          scale: 0.96,
                          filter: "blur(4px)",
                        }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: coords.place === "top" ? 4 : -4,
                          scale: 0.97,
                          filter: "blur(3px)",
                        }
                  }
                  transition={reduced ? { duration: 0.12 } : POP}
                >
                  <span className="rg-cite__card-top">
                    <span className="rg-cite__favicon" aria-hidden>
                      {initial}
                    </span>
                    <span className="rg-cite__host">{host}</span>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      className="rg-cite__arrow"
                      aria-hidden
                    >
                      <path
                        d="M3.5 8.5L8.5 3.5M4.5 3.5H8.5V7.5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="rg-cite__title">{source.title}</span>
                  {source.snippet && <span className="rg-cite__snip">{source.snippet}</span>}
                </motion.a>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </span>
  );
}

export function CitedText({ text, sources, className = "" }: CitedTextProps) {
  const parts = text.split(/(\[\d+\])/g);

  return (
    <p className={`rg-cite ${className}`.trim()}>
      {parts.map((part, i) => {
        const m = /^\[(\d+)\]$/.exec(part);
        if (!m) return <span key={i}>{part}</span>;
        const idx = Number(m[1]) - 1;
        const source = sources[idx];
        if (!source) return <span key={i}>{part}</span>;
        return <Chip key={`${i}-${m[1]}`} num={Number(m[1])} source={source} />;
      })}
    </p>
  );
}

export default CitedText;
