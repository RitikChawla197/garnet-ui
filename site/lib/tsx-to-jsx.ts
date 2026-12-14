import ts from "typescript"

/**
 * Strips TypeScript syntax from a `.tsx` component or snippet while preserving
 * the original formatting, comments, JSX attributes, and line breaks.
 */
export function tsxToJsx(rawSource: string): string {
  const source = rawSource.replace(/\r\n/g, "\n")
  const sf = ts.createSourceFile(
    "component.tsx",
    source,
    ts.ScriptTarget.ESNext,
    true,
    ts.ScriptKind.TSX,
  )

  const edits: Array<{ start: number; end: number; text: string }> = []

  const removeSpan = (start: number, end: number) => {
    if (start < end) edits.push({ start, end, text: "" })
  }

  const removeWholeStatement = (node: ts.Node) => {
    let start = node.getStart(sf)
    let end = node.getEnd()

    // Remove JSDoc comment immediately preceding an interface/type if attached
    const comments = ts.getLeadingCommentRanges(source, node.getFullStart())
    if (comments && comments.length > 0) {
      const last = comments[comments.length - 1]
      if (source.slice(last.pos, last.end).startsWith("/**")) {
        start = last.pos
      }
    }

    const lineStart = source.lastIndexOf("\n", start - 1) + 1
    if (/^[ \t]*$/.test(source.slice(lineStart, start))) {
      start = lineStart
    }
    const rest = source.slice(end)
    const trail = rest.match(/^[ \t]*;?[ \t]*\n/)
    if (trail) end += trail[0].length

    removeSpan(start, end)
  }

  const visit = (node: ts.Node) => {
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
      removeWholeStatement(node)
      return
    }

    if (ts.isExportDeclaration(node)) {
      if (node.isTypeOnly) {
        removeWholeStatement(node)
        return
      }
      if (node.exportClause && ts.isNamedExports(node.exportClause)) {
        const specs = node.exportClause.elements
        const keep = specs.filter((s) => !s.isTypeOnly)
        if (keep.length === 0) {
          removeWholeStatement(node)
          return
        }
        if (keep.length < specs.length) {
          edits.push({
            start: node.exportClause.getStart(sf),
            end: node.exportClause.getEnd(),
            text: `{ ${keep.map((s) => s.getText(sf).replace(/^type\s+/, "")).join(", ")} }`,
          })
        }
      }
    }

    if (ts.isImportDeclaration(node) && node.importClause) {
      const clause = node.importClause
      if (clause.isTypeOnly) {
        removeWholeStatement(node)
        return
      }
      if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        const specs = clause.namedBindings.elements
        const keep = specs.filter((s) => !s.isTypeOnly)
        if (keep.length === 0 && !clause.name) {
          removeWholeStatement(node)
          return
        }
        if (keep.length < specs.length) {
          const openBrace = clause.namedBindings.getStart(sf)
          const closeBrace = clause.namedBindings.getEnd()
          if (keep.length > 0) {
            edits.push({
              start: openBrace,
              end: closeBrace,
              text: `{ ${keep.map((s) => s.getText(sf).replace(/^type\s+/, "")).join(", ")} }`,
            })
          } else if (clause.name) {
            const commaIdx = source.lastIndexOf(",", openBrace)
            removeSpan(commaIdx >= 0 ? commaIdx : openBrace, closeBrace)
          }
        }
      }
    }

    if (
      ts.isFunctionDeclaration(node) ||
      ts.isFunctionExpression(node) ||
      ts.isArrowFunction(node) ||
      ts.isMethodDeclaration(node)
    ) {
      if (node.typeParameters && node.typeParameters.length > 0) {
        const lt = source.lastIndexOf("<", node.typeParameters[0].getStart(sf))
        const gt = source.indexOf(">", node.typeParameters[node.typeParameters.length - 1].getEnd())
        if (lt >= 0 && gt >= 0) removeSpan(lt, gt + 1)
      }
      if (node.type) {
        const colon = source.lastIndexOf(":", node.type.getStart(sf))
        if (colon >= 0) removeSpan(colon, node.type.getEnd())
      }
    }

    if (ts.isParameter(node)) {
      if (node.questionToken) {
        removeSpan(node.questionToken.getStart(sf), node.questionToken.getEnd())
      }
      if (node.type) {
        const colon = source.lastIndexOf(":", node.type.getStart(sf))
        if (colon >= 0) removeSpan(colon, node.type.getEnd())
      }
    }

    if (ts.isVariableDeclaration(node) && node.type) {
      const colon = source.lastIndexOf(":", node.type.getStart(sf))
      if (colon >= 0) removeSpan(colon, node.type.getEnd())
    }

    if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) {
      removeSpan(node.expression.getEnd(), node.getEnd())
    }

    if (ts.isNonNullExpression(node)) {
      removeSpan(node.expression.getEnd(), node.getEnd())
    }

    if (ts.isTypeAssertionExpression(node)) {
      removeSpan(node.getStart(sf), node.expression.getStart(sf))
    }

    if (
      (ts.isCallExpression(node) || ts.isNewExpression(node)) &&
      node.typeArguments &&
      node.typeArguments.length > 0
    ) {
      const lt = source.lastIndexOf("<", node.typeArguments[0].getStart(sf))
      const gt = source.indexOf(">", node.typeArguments[node.typeArguments.length - 1].getEnd())
      if (lt >= 0 && gt >= 0) removeSpan(lt, gt + 1)
    }

    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.typeArguments &&
      node.typeArguments.length > 0
    ) {
      const lt = source.lastIndexOf("<", node.typeArguments[0].getStart(sf))
      const gt = source.indexOf(">", node.typeArguments[node.typeArguments.length - 1].getEnd())
      if (lt >= 0 && gt >= 0) removeSpan(lt, gt + 1)
    }

    ts.forEachChild(node, visit)
  }

  visit(sf)

  edits.sort((a, b) => a.start - b.start || b.end - a.end)
  const merged: typeof edits = []
  for (const e of edits) {
    const prev = merged[merged.length - 1]
    if (prev && e.start < prev.end) continue
    merged.push(e)
  }

  let out = ""
  let cursor = 0
  for (const e of merged) {
    out += source.slice(cursor, e.start) + e.text
    cursor = e.end
  }
  out += source.slice(cursor)

  return out.replace(/\n{3,}/g, "\n\n").trim() + "\n"
}
