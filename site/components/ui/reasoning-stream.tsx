"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Spinner } from "./spinner";
import "./reasoning-stream.css";

export interface ReasoningStreamProps {
  text: string;
  speed?: number;
  autoStart?: boolean;
  collapseOnFinish?: boolean;
  durationSec?: number;
  label?: string;
  className?: string;
}

const SWAP = { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.7 };

export function ReasoningStream({
  text,
  speed = 34,
  autoStart = true,
  collapseOnFinish = true,
  durationSec,
  label = "Thinking",
  className = "",
}: ReasoningStreamProps) {
  const reduced = Boolean(useReducedMotion());
  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean), [text]);
  const [count, setCount] = useState(() => (autoStart ? 0 : words.length));
  const [streaming, setStreaming] = useState(() => autoStart && words.length > 0);
  const [open, setOpen] = useState(true);
  const [elapsed, setElapsed] = useState(() => durationSec ?? Number(((words.length * speed) / 1000).toFixed(1)));
  const [runId, setRunId] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (reduced && streaming) {
      setCount(words.length);
      setStreaming(false);
    }
  }, [reduced, streaming, words.length]);

  useEffect(() => {
    if (!streaming || reduced) return;
    startRef.current = performance.now();
    const intervalMs = Math.max(12, speed);
    const id = window.setInterval(() => {
      setCount((c) => {
        const next = c + 1;
        if (next >= words.length) {
          window.clearInterval(id);
          const sec =
            durationSec ??
            Math.max(0.2, Number(((performance.now() - (startRef.current ?? performance.now())) / 1000).toFixed(1)));
          setElapsed(sec);
          setStreaming(false);
          if (collapseOnFinish) setOpen(false);
          return words.length;
        }
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [streaming, words.length, speed, collapseOnFinish, durationSec, runId]);

  const replay = useCallback(() => {
    setOpen(true);
    if (reduced) {
      setCount(words.length);
      setStreaming(false);
      return;
    }
    setCount(0);
    setStreaming(words.length > 0);
    setRunId((n) => n + 1);
  }, [reduced, words.length]);

  const headerKey = streaming ? "streaming" : "done";
  const headerText = streaming ? label : `Thought for ${elapsed.toFixed(1)}s`;

  const swapVariants = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 4, filter: "blur(4px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)" },
        exit: { opacity: 0, y: -4, filter: "blur(4px)" },
      };

  return (
    <div className={`rg-reason ${className}`.trim()}>
      <div className="rg-reason__head">
        <button
          type="button"
          className="rg-reason__toggle"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <span className="rg-reason__icon" data-streaming={streaming}>
            <Spinner size={15} variant="prism" paused={!streaming} />
          </span>

          <span className="rg-reason__label-wrap">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={headerKey}
                className={streaming ? "rg-reason__label rg-shimmer" : "rg-reason__label"}
                variants={swapVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={reduced ? { duration: 0.1 } : SWAP}
              >
                {headerText}
              </motion.span>
            </AnimatePresence>
          </span>

          <motion.svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            className="rg-reason__chev"
            animate={{ rotate: open ? 180 : 0 }}
            transition={reduced ? { duration: 0.1 } : SWAP}
            aria-hidden
          >
            <path
              d="M3 4.5L6 7.5L9 4.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        </button>

        <motion.button
          type="button"
          className="rg-reason__replay"
          onClick={replay}
          whileTap={reduced ? undefined : { scale: 0.96 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
            <path
              d="M2.2 4.6A4.2 4.2 0 1 1 2.7 8.4M2.2 2.2v2.4h2.4"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Replay</span>
        </motion.button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            className="rg-reason__body"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={
              reduced
                ? { duration: 0.1 }
                : { height: { duration: 0.26, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.18 } }
            }
          >
            <div className="rg-reason__well">
              <p className="rg-reason__text" aria-live="polite">
                {words.slice(0, count).map((word, idx) => (
                  <motion.span
                    key={`${runId}-${idx}`}
                    className="rg-reason__word"
                    initial={reduced ? false : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={reduced ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {idx > 0 ? " " : ""}
                    {word}
                  </motion.span>
                ))}
                {streaming && <span className="rg-reason__caret" aria-hidden />}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ReasoningStream;
