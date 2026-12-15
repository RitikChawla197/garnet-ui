export function DocSkeleton() {
  return (
    <div className="doc__grid doc__skel" aria-hidden="true">
      <div className="doc">
        <div className="doc__head">
          <div className="doc__skel-bar doc__skel-crumb" />
          <div className="doc__skel-bar doc__skel-title" />
          <div className="doc__skel-bar doc__skel-tag" />
        </div>
        <div className="doc__skel-stage" />
      </div>
      <div className="doc__rail">
        <div className="doc__skel-rail" />
      </div>
    </div>
  )
}
