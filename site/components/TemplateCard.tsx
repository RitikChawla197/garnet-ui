"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { InstallCommand } from "@/components/InstallCommand"
import { ENTRIES } from "@/content/catalogue"
import { templateCommand, type TemplateEntry } from "@/content/templates"

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function TemplateCard({ template, index }: { template: TemplateEntry; index: number }) {
  const reduce = useReducedMotion()
  const titleOf = (slug: string) => ENTRIES.find((e) => e.slug === slug)?.title ?? slug

  return (
    <motion.article
      className="tpl"
      style={{ ["--tpl-accent" as string]: template.accent }}
      initial={reduce ? false : { opacity: 0, y: 20, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      /* Trigger a little before the card reaches the viewport, so it has
         finished arriving by the time it is actually looked at. */
      viewport={{ once: true, amount: 0.12, margin: "0px 0px 12% 0px" }}
      transition={
        reduce
          ? { duration: 0 }
          : {
              duration: 0.45,
              ease: EASE,
              // Stagger the first screenful only. Keyed to the global index
              // this was delay = index * 0.08, so the last of 24 cards sat
              // blank for 1.84s after scrolling to it.
              delay: index < 4 ? index * 0.07 : 0,
            }
      }
    >
      <Link
        href={`/templates/${template.slug}`}
        className="tpl__shot"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open the ${template.title} template in a new tab`}
      >
        <Image
          src={template.preview}
          alt={template.previewAlt}
          width={1272}
          height={588}
          sizes="(max-width: 900px) 100vw, 760px"
          priority={index === 0}
        />
        <span className="tpl__open">Open live →</span>
      </Link>

      <div className="tpl__body">
        <header className="tpl__head">
          <h3>{template.title}</h3>
          <p className="tpl__tagline">{template.tagline}</p>
        </header>

        <p className="tpl__why">{template.why}</p>

        <ul className="tpl__sections" aria-label="Sections on the page">
          {template.sections.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>

        <details className="tpl__uses">
          <summary>
            Built from <strong>{template.uses.length}</strong> Garnet components
          </summary>
          <ul>
            {template.uses.map((slug) => (
              <li key={slug}>
                <Link href={`/components#${slug}`}>{titleOf(slug)}</Link>
              </li>
            ))}
          </ul>
        </details>

        <InstallCommand variant="inline" command={templateCommand(template)} />
      </div>
    </motion.article>
  )
}
