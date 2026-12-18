"use client"

import * as React from "react"
import { StreamingMarkdown } from "@/components/ui/streaming-markdown"

const SOURCE = `## Retrieval results

Found **3 matching documents** across the index. The highest-scoring chunk came from \`pricing-v4.md\`.

| Source | Score | Tokens |
| --- | ---: | ---: |
| pricing-v4.md | 0.94 | 812 |
| faq.md | 0.81 | 410 |
| terms.md | 0.67 | 1204 |

To reproduce the ranking locally:

\`\`\`ts
const hits = await index.query({
  vector: embed(question),
  topK: 3,
})
\`\`\`

> Scores below 0.7 are dropped before the answer is drafted.
`

export function StreamingMarkdownDemo() {
  const [n, setN] = React.useState(0)
  const [run, setRun] = React.useState(0)

  React.useEffect(() => {
    setN(0)
    const id = setInterval(() => {
      setN((v) => {
        if (v >= SOURCE.length) {
          clearInterval(id)
          return v
        }
        return v + 4
      })
    }, 22)
    return () => clearInterval(id)
  }, [run])

  const done = n >= SOURCE.length

  return (
    <div className="demo-center">
      <StreamingMarkdown content={SOURCE.slice(0, n)} streaming={!done} />
      <div style={{ display: "flex", gap: 10 }}>
        <button className="ctl" onClick={() => setRun((r) => r + 1)}>
          Replay
        </button>
        <button className="ctl" onClick={() => setN(SOURCE.length)} disabled={done}>
          Finish
        </button>
      </div>
    </div>
  )
}

export default StreamingMarkdownDemo
