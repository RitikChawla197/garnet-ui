import { ImageResponse } from "next/og"
import { GARNET_COMPACT_FACETS } from "@/lib/brand"

export const size = { width: 96, height: 96 }
export const contentType = "image/png"

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0c0c10",
          borderRadius: 22,
        }}
      >
        <svg viewBox="0 0 64 64" width="68" height="68" fill="none">
          {GARNET_COMPACT_FACETS.map(([points, fill], idx) => (
            <polygon key={idx} points={points} fill={fill} />
          ))}
        </svg>
      </div>
    ),
    { ...size },
  )
}
