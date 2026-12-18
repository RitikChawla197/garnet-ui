"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Spinner } from "./spinner";
import "./tool-call.css";

export type ToolCallStatus = "pending" | "running" | "success" | "error";

export interface ToolCallProps {
  name: string;
  status?: ToolCallStatus;
  args?: Record<string, unknown>;
  result?: string;
  durationMs?: number;
  defaultOpen?: boolean;
  className?: string;
}

const SWAP = { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.7 };
const POP = { type: "spring" as const, stiffness: 460, damping: 28, mass: 0.7 };

const STATUS_LABEL: Record<ToolCallStatus, string> = {
  pending: "Queued",
  running: "Running",
  success: "Done",
  error: "Failed",
};

function CheckIcon({ reduced }: { reduced: boolean }) {
  return (
    <motion.svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      initial={reduced ? false : { scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={POP}
    >
      <motion.path
        d="M3.5 8.5L6.5 11.5L12.5 5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduced ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.svg>
  );
}

function CrossIcon({ reduced }: { reduced: boolean }) {
  return (
    <motion.svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      initial={reduced ? false : { scale: 0.7, opacity: 0, rotate: -15 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={POP}
    >
      <path
        d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

function formatDuration(ms: number) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`;
}

export function ToolCall({
  name,
  status = "success",
  args,
  result,
  durationMs,
  defaultOpen = false,
  className = "",
}: ToolCallProps) {
  const reduced = Boolean(useReducedMotion());
  const hasArgs = Boolean(args && Object.keys(args).length > 0);
  const hasDetails = hasArgs || Boolean(result);
  const [open, setOpen] = useState(defaultOpen);
  const [liveMs, setLiveMs] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (status !== "running" || durationMs !== undefined) {
      startRef.current = null;
      return;
    }
    startRef.current = performance.now();
    setLiveMs(0);
    const id = window.setInterval(() => {
      if (startRef.current !== null) {
        setLiveMs(performance.now() - startRef.current);
      }
    }, 60);
    return () => window.clearInterval(id);
  }, [status, durationMs]);

  const shownMs = durationMs !== undefined ? durationMs : status === "running" ? liveMs : undefined;

  const swapVariants = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 4, filter: "blur(4px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)" },
        exit: { opacity: 0, y: -4, filter: "blur(4px)" },
      };

  return (
    <div data-status={status} className={`rg-tool ${className}`.trim()}>
      <motion.button
        type="button"
        className="rg-tool__head"
        onClick={() => hasDetails && setOpen((v) => !v)}
        disabled={!hasDetails}
        aria-expanded={hasDetails ? open : undefined}
        whileTap={hasDetails && !reduced ? { scale: 0.99 } : undefined}
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
      >
        <span className="rg-tool__glyph" data-status={status}>
          <AnimatePresence mode="popLayout" initial={false}>
            {status === "running" && (
              <motion.span
                key="running"
                className="rg-tool__glyph-inner"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.16 }}
              >
                <Spinner size={16} variant="orbit-beads" />
              </motion.span>
            )}
            {status === "success" && (
              <motion.span
                key="success"
                className="rg-tool__glyph-inner"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.16 }}
              >
                <CheckIcon reduced={reduced} />
              </motion.span>
            )}
            {status === "error" && (
              <motion.span
                key="error"
                className="rg-tool__glyph-inner"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.16 }}
              >
                <CrossIcon reduced={reduced} />
              </motion.span>
            )}
            {status === "pending" && (
              <motion.span
                key="pending"
                className="rg-tool__glyph-inner"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <span className="rg-tool__dot" aria-hidden />
              </motion.span>
            )}
          </AnimatePresence>
        </span>

        <span className="rg-tool__name">{name}</span>

        <span className="rg-tool__pill" data-status={status}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={status}
              className="rg-tool__pill-text"
              variants={swapVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={reduced ? { duration: 0.1 } : SWAP}
            >
              {STATUS_LABEL[status]}
            </motion.span>
          </AnimatePresence>
        </span>

        <span className="rg-tool__meta">
          {shownMs !== undefined && <span className="rg-tool__time">{formatDuration(shownMs)}</span>}
          {hasDetails && (
            <motion.svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              className="rg-tool__chev"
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
          )}
        </span>
      </motion.button>

      <AnimatePresence initial={false}>
        {hasDetails && open && (
          <motion.div
            key="body"
            className="rg-tool__body"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={
              reduced
                ? { duration: 0.1 }
                : { height: { duration: 0.26, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.18 } }
            }
          >
            <div className="rg-tool__inner">
              {hasArgs && (
                <div className="rg-tool__sec">
                  <span className="rg-tool__k">Arguments</span>
                  <pre className="rg-tool__pre">{JSON.stringify(args, null, 2)}</pre>
                </div>
              )}
              {result && (
                <div className="rg-tool__sec">
                  <span className="rg-tool__k">Result</span>
                  <pre className="rg-tool__pre rg-tool__result">{result}</pre>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ToolCall;
