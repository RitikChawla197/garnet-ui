"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./reasoning-stream.css";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Spinner } from "./spinner";

export interface ReasoningStreamProps {
  /** Reasoning trace text — revealed smoothly via Rare UI's blur-develop & gliding caret. */
  text: string;
  /** Header label while streaming. Default "Thinking". */
  label?: string;
  /** Average milliseconds per word. Default 68 (deliberate, fluid cadence). */
  speed?: number;
  /** Auto-collapse once streaming finishes. Default true. */
  collapseOnFinish?: boolean;
  /** Start streaming automatically on mount. Default true. */
  autoStart?: boolean;
  /** Override the settled duration shown after streaming ("Thought for X.Xs"). */
  durationSec?: number;
  className?: string;
}

const SWAP = { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const };
const SHARPEN_MS = 260;
const DEVELOP_MS = 520;
const GLIDE_MS = 180;
const STAGGER_MS = 16;
const MAX_STAGGER_MS = 60;
const SENTENCE_PAUSE_MS = 220;
const CLAUSE_PAUSE_MS = 85;

// Reading-order intra-frame stagger shared across words landing in the same rAF tick
const fresh = { at: 0, n: 0 };

function StreamWord({
  word,
  reduced,
}: {
  word: string;
  reduced: boolean | null;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced || typeof el.animate !== "function") return;

    const now = performance.now();
    if (now - fresh.at > 8) {
      fresh.at = now;
      fresh.n = 0;
    }
    const delay = Math.min(fresh.n * STAGGER_MS, MAX_STAGGER_MS);
    fresh.n += 1;

    const blurAnim = el.animate(
      [{ filter: "blur(5px)" }, { filter: "blur(0px)" }],
      {
        duration: SHARPEN_MS,
        delay,
        easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
        fill: "backwards",
      },
    );
    const fadeAnim = el.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: DEVELOP_MS,
      delay,
      easing: "cubic-bezier(0.25, 0.6, 0.35, 1)",
      fill: "backwards",
    });

    return () => {
      blurAnim.cancel();
      fadeAnim.cancel();
    };
  }, [reduced]);

  return (
    <span ref={ref} className="rg-reason__word">
      {word}
    </span>
  );
}

type CaretTrack = { x: number; y: number; glide?: Animation } | null;

function StreamCaret({
  reduced,
  trackRef,
}: {
  reduced: boolean | null;
  trackRef: React.MutableRefObject<CaretTrack>;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  // Slide smoothly along the same line from previous visible coordinate without snapping back
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;

    const last = trackRef.current;
    const offset =
      (last?.glide?.effect as KeyframeEffect | null | undefined)?.target === el
        ? Number.parseFloat(getComputedStyle(el).translate) || 0
        : 0;
    const rect = el.getBoundingClientRect();
    const x = rect.left - offset;
    if (last && last.x === x && last.y === rect.top) return;

    last?.glide?.cancel();
    const from = last ? last.x + offset - x : 0;
    const sameLine = last && Math.abs(last.y - rect.top) <= 2;

    trackRef.current = {
      x,
      y: rect.top,
      glide:
        sameLine && from < 0 && !reduced
          ? el.animate([{ translate: `${from}px 0` }, { translate: "0 0" }], {
              duration: GLIDE_MS,
              easing: "cubic-bezier(0.25, 0.8, 0.3, 1)",
            })
          : undefined,
    };
  });

  return <span ref={ref} className="rg-reason__caret" aria-hidden />;
}

export function ReasoningStream({
  text,
  label = "Thinking",
  speed = 68,
  collapseOnFinish = true,
  autoStart = true,
  durationSec,
  className = "",
}: ReasoningStreamProps) {
  const reduced = useReducedMotion();
  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean), [text]);
  const [count, setCount] = useState(() => (autoStart ? 0 : words.length));
  const [streaming, setStreaming] = useState(() => autoStart && words.length > 0);
  const [open, setOpen] = useState(true);
  const [elapsed, setElapsed] = useState(
    () => durationSec ?? Number(((words.length * speed) / 1000).toFixed(1)),
  );
  const [runId, setRunId] = useState(0);
  const startRef = useRef<number | null>(null);
  const caretTrack = useRef<CaretTrack>(null);

  useEffect(() => {
    if (reduced && streaming) {
      setCount(words.length);
      setStreaming(false);
    }
  }, [reduced, streaming, words.length]);

  useEffect(() => {
    if (!streaming || reduced) return;
    if (words.length === 0) {
      setStreaming(false);
      return;
    }

    startRef.current = performance.now();
    let idx = 0;
    let waitMs = 0;
    let lastTs = performance.now();
    let rafId = 0;
    let cancelled = false;
    const baseMs = Math.max(20, speed);

    const tick = (now: number) => {
      if (cancelled) return;
      waitMs -= Math.min(now - lastTs, 100);
      lastTs = now;

      let advanced = false;
      while (waitMs <= 0 && idx < words.length) {
        // Organic 1–2 word micro-chunks so movement reads fluidly without stiff metronome beats
        const chunk = idx === 0 ? 1 : Math.random() < 0.36 ? 2 : 1;
        idx = Math.min(words.length, idx + chunk);
        advanced = true;

        const tail = words[idx - 1] ?? "";
        const pause = /[.!?]["')\]]*$/.test(tail)
          ? SENTENCE_PAUSE_MS
          : /[,;:]["')\]]*$/.test(tail)
            ? CLAUSE_PAUSE_MS
            : 0;
        const jitter = 0.78 + Math.random() * 0.44;
        waitMs += chunk * baseMs * jitter + pause;
      }

      if (advanced) {
        setCount(idx);
      }

      if (idx >= words.length) {
        const sec =
          durationSec ??
          Math.max(0.2, Number(((now - (startRef.current ?? now)) / 1000).toFixed(1)));
        setElapsed(sec);
        setStreaming(false);
        if (collapseOnFinish) setOpen(false);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [streaming, words, speed, collapseOnFinish, durationSec, runId, reduced]);

  const replay = useCallback(() => {
    setOpen(true);
    caretTrack.current = null;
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
            <AnimatePresence mode="wait" initial={false}>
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
                  <span key={`${runId}-${idx}`}>
                    {idx > 0 ? " " : ""}
                    <StreamWord word={word} reduced={reduced} />
                  </span>
                ))}
                {streaming && <StreamCaret reduced={reduced} trackRef={caretTrack} />}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ReasoningStream;
