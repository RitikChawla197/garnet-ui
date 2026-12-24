import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { GarnetFooter } from "@/components/GarnetFooter"
import { ChartCard } from "@/components/ChartCard"
import { InstallCommand } from "@/components/InstallCommand"
import { CHARTS, chartBySlug, chartCommand } from "@/content/charts"

export function generateStaticParams() {
  return CHARTS.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const c = chartBySlug(slug)
  if (!c) return { title: "Not found — Garnet UI" }
  return { title: `${c.title} — Garnet UI charts`, description: c.tagline }
}

export default function ChartPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<ChartSkeleton />}>
      <ChartContent params={params} />
    </Suspense>
  )
}

async function ChartContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <ChartDoc slug={slug} />
}

function ChartDoc({ slug }: { slug: string }) {
  const c = chartBySlug(slug)
  if (!c) notFound()

  const usage = `import { ${c.component} } from "@/components/ui/${c.registryName}"

<${c.component}
  title="Installs"
  labels={["Jan", "Feb", "Mar"]}
  series={[{ name: "Installs", values: [120, 180, 240] }]}
/>`

  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <p className="gx-label" style={{ marginBottom: 10 }}>
                  <Link href="/charts" className="ill-crumb">Charts</Link>
                  {" / "}
                  {c.title}
                </p>
                <h1 className="gx-sec__title">{c.title}</h1>
              </div>
              <p className="gx-sec__aside">{c.why}</p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          <div className="cht-stage"><ChartCard entry={c} index={0} full /></div>

          <h2 className="gx-label" style={{ margin: "34px 0 12px" }}>What this fixes</h2>
          <ul className="blk-fixes">
            {c.fixes.map((f) => <li key={f}>{f}</li>)}
          </ul>

          <h2 className="gx-label" style={{ margin: "30px 0 10px" }}>Install</h2>
          <InstallCommand command={chartCommand(c)} variant="inline" />

          <h2 className="gx-label" style={{ margin: "26px 0 10px" }}>Usage</h2>
          <pre className="ill-doc__cmd"><code>{usage}</code></pre>
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}

function ChartSkeleton() {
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
        <div className="doc__skel-bar" style={{ height: 340, borderRadius: 18, marginTop: 34 }} />
      </div>
    </main>
  )
}
