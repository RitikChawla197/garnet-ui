import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { GarnetFooter } from "@/components/GarnetFooter"
import { InstallCommand } from "@/components/InstallCommand"
import { SHELF, utilBySlug, utilCommand } from "@/content/utils"

export function generateStaticParams() {
  return SHELF.map((u) => ({ slug: u.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const u = utilBySlug(slug)
  if (!u) return { title: "Not found — Garnet UI" }
  return { title: `${u.title} — Garnet UI utils`, description: u.tagline }
}

export default function UtilPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<UtilSkeleton />}>
      <UtilContent params={params} />
    </Suspense>
  )
}

async function UtilContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <UtilDoc slug={slug} />
}

function UtilDoc({ slug }: { slug: string }) {
  const u = utilBySlug(slug)
  if (!u) notFound()

  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <p className="gx-label" style={{ marginBottom: 10 }}>
                  <Link href="/utils" className="ill-crumb">Utils</Link>
                  {" / "}
                  {u.title}
                </p>
                <h1 className="gx-sec__title">{u.title}</h1>
              </div>
              <p className="gx-sec__aside">{u.why}</p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          <h2 className="gx-label" style={{ marginBottom: 12 }}>Exports</h2>
          <ul className="utl-api">
            {u.exports.map((e) => (
              <li key={e.name}>
                <code className="utl-api__name">{e.name}</code>
                <code className="utl-api__sig">{e.signature}</code>
                <p>{e.note}</p>
              </li>
            ))}
          </ul>

          {u.usage ? (
            <>
              <h2 className="gx-label" style={{ margin: "30px 0 12px" }}>Usage</h2>
              <pre className="utl-usage"><code>{u.usage}</code></pre>
            </>
          ) : null}

          {/* Worked examples instead of prose. These are the assertions the
              code is tested against, so the documentation cannot drift
              from the behaviour. */}
          {u.examples.length > 0 ? (
          <>
          <h2 className="gx-label" style={{ margin: "30px 0 12px" }}>Examples</h2>
          <table className="utl-ex">
            <thead>
              <tr><th scope="col">Call</th><th scope="col">Result</th></tr>
            </thead>
            <tbody>
              {u.examples.map((e) => (
                <tr key={e.call}>
                  <td><code>{e.call}</code></td>
                  <td><code>{e.result}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
          </>
          ) : null}

          <h2 className="gx-label" style={{ margin: "30px 0 12px" }}>What this fixes</h2>
          <ul className="blk-fixes">
            {u.fixes.map((f) => <li key={f}>{f}</li>)}
          </ul>

          <h2 className="gx-label" style={{ margin: "30px 0 10px" }}>Install</h2>
          <InstallCommand command={utilCommand(u)} variant="inline" />

          {u.tested ? (
            <>
              <h2 className="gx-label" style={{ margin: "30px 0 10px" }}>Tests</h2>
              <p className="utl-tested">
                A test file comes with it. It is written against{" "}
                <code>node:test</code>, which ships with Node, so running it
                adds no dependency to your project.
              </p>
              <InstallCommand command="node --test --experimental-strip-types lib/__tests__/" variant="inline" />
            </>
          ) : null}
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}

function UtilSkeleton() {
  return (
    <main className="catalog">
      <header className="gx-page__head">
        <div className="gx-wrap">
          <div className="doc__skel-bar doc__skel-crumb" />
          <div className="doc__skel-bar doc__skel-title" />
          <div className="doc__skel-bar doc__skel-tag" />
        </div>
      </header>
      <div className="gx-wrap">
        <div className="doc__skel-bar" style={{ height: 300, borderRadius: 18, marginTop: 34 }} />
      </div>
    </main>
  )
}
