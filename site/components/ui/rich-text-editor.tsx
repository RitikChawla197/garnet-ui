"use client"

import * as React from "react"
import "./rich-text-editor.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface RichTextComment {
  author: string
  note: string
}

export interface RichTextEditorProps {
  defaultTitle?: string
  defaultBody?: string
  comment?: RichTextComment
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.28, bounce: 0.12 }

export function RichTextEditor({
  defaultTitle = "Q4 Retention Policy",
  defaultBody = "Customer audit logs persist across encrypted regions.",
  comment = { author: "Maya", note: "Confirm EU 365-day rule before publish." },
  className = "",
}: RichTextEditorProps) {
  const reduce = useReducedMotion()
  const [bold, setBold] = React.useState(false)
  const [italic, setItalic] = React.useState(false)
  const [showTable, setShowTable] = React.useState(true)
  const [trackChanges, setTrackChanges] = React.useState(true)
  const [acceptedEdit, setAcceptedEdit] = React.useState(false)
  const [showComment, setShowComment] = React.useState(true)
  const [body, setBody] = React.useState(defaultBody)
  const [editing, setEditing] = React.useState(false)

  return (
    <div className={`rg-rte ${className}`}>
      <div className="rg-rte__toolbar" role="toolbar" aria-label="Formatting tools">
        <button
          type="button"
          className="rg-rte__tbtn"
          data-on={bold ? "on" : undefined}
          aria-pressed={bold}
          onClick={() => setBold((v) => !v)}
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className="rg-rte__tbtn"
          data-on={italic ? "on" : undefined}
          aria-pressed={italic}
          onClick={() => setItalic((v) => !v)}
        >
          <em>I</em>
        </button>
        <button
          type="button"
          className="rg-rte__tbtn"
          data-on={showTable ? "on" : undefined}
          aria-pressed={showTable}
          onClick={() => setShowTable((v) => !v)}
        >
          Table
        </button>
        <button
          type="button"
          className="rg-rte__tbtn"
          data-on={trackChanges ? "on" : undefined}
          aria-pressed={trackChanges}
          onClick={() => setTrackChanges((v) => !v)}
        >
          Track
        </button>
        <button
          type="button"
          className="rg-rte__tbtn"
          data-on={showComment ? "on" : undefined}
          aria-pressed={showComment}
          onClick={() => setShowComment((v) => !v)}
        >
          Comment
        </button>
        <button
          type="button"
          className="rg-rte__edit"
          onClick={() => setEditing((v) => !v)}
        >
          {editing ? "Done" : "Edit"}
        </button>
      </div>

      <div className="rg-rte__doc">
        <div className="rg-rte__main">
          <div className="rg-rte__h">{defaultTitle}</div>
          {editing ? (
            <input
              type="text"
              className="rg-rte__input"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              aria-label="Edit paragraph text"
            />
          ) : (
            <p
              className="rg-rte__p"
              style={{
                fontWeight: bold ? 600 : 400,
                fontStyle: italic ? "italic" : "normal",
              }}
            >
              {body}{" "}
              {trackChanges && !acceptedEdit && (
                <span className="rg-rte__diff">
                  <del className="rg-rte__del">90 days</del>{" "}
                  <ins className="rg-rte__ins">365 days</ins>
                  <button
                    type="button"
                    className="rg-rte__acc"
                    onClick={() => setAcceptedEdit(true)}
                  >
                    Accept
                  </button>
                </span>
              )}
              {trackChanges && acceptedEdit && <span className="rg-rte__ok"> 365 days (accepted)</span>}
            </p>
          )}

          <AnimatePresence initial={false}>
            {showTable && (
              <motion.table
                key="tbl"
                className="rg-rte__tbl"
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={reduce ? INSTANT : SWAP}
              >
                <thead>
                  <tr>
                    <th>Region</th>
                    <th>Retention</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>EU-West</td>
                    <td>{acceptedEdit ? "365d" : "365d*"}</td>
                  </tr>
                </tbody>
              </motion.table>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence initial={false}>
          {showComment && (
            <motion.aside
              key="cmt"
              className="rg-rte__cmt"
              initial={reduce ? false : { opacity: 0, x: 6, filter: "blur(2px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: 6 }}
              transition={reduce ? INSTANT : SWAP}
            >
              <span className="rg-rte__cauthor">{comment.author}</span>
              <span className="rg-rte__cnote">{comment.note}</span>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
