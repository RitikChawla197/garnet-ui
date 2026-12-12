import * as React from "react"

const TSX_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|from|export|default|function|return|const|let|type|interface|extends|true|false|null|undefined|async|await|if|else|new)\b|<\/?[A-Za-z][A-Za-z0-9.]*)/g

const CSS_TOKEN_RE =
  /(\/\*[\s\S]*?\*\/|--[a-z0-9-]+|#[0-9a-fA-F]{3,8}\b|@[a-z-]+|\.[a-z_-][a-z0-9_-]*)/gi

export function highlightCode(code: string, lang: string): React.ReactNode[] {
  const isCss = lang.toLowerCase() === "css"
  const re = isCss ? CSS_TOKEN_RE : TSX_TOKEN_RE
  const nodes: React.ReactNode[] = []
  let last = 0
  let key = 0

  for (const match of code.matchAll(re)) {
    const idx = match.index ?? 0
    if (idx > last) {
      nodes.push(code.slice(last, idx))
    }
    const token = match[0]
    let cls = "tok-kw"
    if (token.startsWith("//") || token.startsWith("/*")) {
      cls = "tok-com"
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith("`")
    ) {
      cls = "tok-str"
    } else if (token.startsWith("<")) {
      cls = "tok-tag"
    } else if (isCss && token.startsWith("--")) {
      cls = "tok-var"
    } else if (isCss && token.startsWith("#")) {
      cls = "tok-str"
    } else if (isCss && token.startsWith(".")) {
      cls = "tok-tag"
    }
    nodes.push(
      <span key={key++} className={cls}>
        {token}
      </span>,
    )
    last = idx + token.length
  }

  if (last < code.length) {
    nodes.push(code.slice(last))
  }
  return nodes
}

export interface CssToken {
  name: string
  value: string
  isColor: boolean
}

export function extractCssTokens(css?: string): CssToken[] {
  if (!css) return []
  const seen = new Set<string>()
  const out: CssToken[] = []
  const re = /(--[a-z0-9-]+)\s*:\s*([^;}\n]+)/gi
  for (const m of css.matchAll(re)) {
    const name = m[1].trim()
    const value = m[2].trim()
    if (seen.has(name)) continue
    seen.add(name)
    const isColor = /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\()/i.test(value)
    out.push({ name, value, isColor })
  }
  return out
}
