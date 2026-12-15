"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { GarnetLogo } from "@/components/GarnetLogo"
import { MotionIcon, RareuiLogo, ReactIcon } from "@/components/BrandIcons"
import { smoothScrollToTop } from "@/lib/scroll"
import { GITHUB } from "@/content/catalogue"

const VERT_SRC = `
  attribute vec2 a_pos;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`

const FRAG_SRC = `
  precision mediump float;
  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_light;
  uniform vec3 u_accent;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p *= 2.02;
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_res;
    float t = u_time * 0.2;

    // Domain-warped rising ruby plumes + subtle diagonal prism refraction planes
    vec2 q = vec2(uv.x * 2.0, uv.y * 1.45 - t);
    float warp = fbm(q * 1.3 - vec2(t * 0.25, t * 0.42));
    float plume = fbm(q + warp);

    float facetA = smoothstep(0.0, 1.0, sin((uv.x * 1.65 - uv.y * 0.95) * 3.1 + t * 0.45) * 0.5 + 0.5);
    float facetB = smoothstep(0.0, 1.0, sin((uv.x * 1.1 + uv.y * 1.35) * 2.4 - t * 0.3) * 0.5 + 0.5);
    float prism = (facetA * 0.6 + facetB * 0.4) * 0.22;

    float bottomRamp = smoothstep(0.95, 0.0, uv.y);
    float intensity = clamp(
      bottomRamp * 1.08 + (plume - 0.44) * 0.82 * (1.0 - uv.y * 0.8) + prism * bottomRamp,
      0.0,
      1.0
    );
    intensity = pow(intensity, 1.32);

    vec3 deepWine = u_accent * 0.42;
    vec3 garnet = u_accent;
    vec3 rose = mix(u_accent, vec3(1.0), 0.56);

    vec3 col = mix(deepWine, garnet, smoothstep(0.18, 0.72, intensity));
    col = mix(col, rose, smoothstep(0.76, 1.0, intensity) * 0.42);

    // Softer translucent blush in light mode so dark text stays high-contrast
    float alpha = mix(intensity, intensity * 0.38, u_light);
    vec3 lightCol = mix(rose, u_accent * 0.92, smoothstep(0.2, 0.9, intensity));
    vec3 finalCol = mix(col, lightCol, u_light);

    gl_FragColor = vec4(finalCol * alpha, alpha);
  }
`

export interface SiteFooterProps {
  title?: string
}

/**
 * Full-bleed Garnet UI footer featuring a half-resolution WebGL crimson plume
 * canvas, top fade overlay, and oversized display typography.
 */
export function SiteFooter({ title = "Faceted Components" }: SiteFooterProps) {
  const pathname = usePathname()
  const canvasRef = React.useRef<HTMLCanvasElement>(null)

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    })
    if (!gl) return

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader)
        return null
      }
      return shader
    }

    const vert = compile(gl.VERTEX_SHADER, VERT_SRC)
    const frag = compile(gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vert || !frag) return

    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vert)
    gl.attachShader(prog, frag)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return

    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    )

    const posLoc = gl.getAttribLocation(prog, "a_pos")
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(prog, "u_res")
    const uTime = gl.getUniformLocation(prog, "u_time")
    const uLight = gl.getUniformLocation(prog, "u_light")
    const uAccent = gl.getUniformLocation(prog, "u_accent")

    const parseAccent = (): [number, number, number] => {
      const hex = getComputedStyle(document.documentElement)
        .getPropertyValue("--accent")
        .trim()
      const m = /^#([0-9a-f]{6})$/i.exec(hex)
      if (!m) return [0.894, 0.275, 0.435]
      const n = parseInt(m[1], 16)
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
    }

    let isLight = document.documentElement.classList.contains("light") ? 1.0 : 0.0
    let accentRgb = parseAccent()
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    const start = performance.now()

    const drawFrame = (now: number) => {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, reducedMotion ? 2.4 : (now - start) / 1000)
      gl.uniform1f(uLight, isLight)
      gl.uniform3f(uAccent, accentRgb[0], accentRgb[1], accentRgb[2])
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    const mo = new MutationObserver(() => {
      isLight = document.documentElement.classList.contains("light") ? 1.0 : 0.0
      accentRgb = parseAccent()
      if (reducedMotion) drawFrame(performance.now())
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] })

    const resize = () => {
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * 0.5))
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * 0.5))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    let inView = true
    const render = (now: number) => {
      if (!inView) {
        raf = 0
        return
      }
      drawFrame(now)
      if (!reducedMotion) {
        raf = requestAnimationFrame(render)
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting)
        inView = visible
        if (visible && !raf && !reducedMotion) {
          raf = requestAnimationFrame(render)
        } else if (!visible && raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { rootMargin: "160px" },
    )
    io.observe(canvas)

    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      mo.disconnect()
      ro.disconnect()
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vert)
      gl.deleteShader(frag)
    }
  }, [])

  return (
    <footer className="gfoot">
      <div className="gfoot__fallback" aria-hidden="true" />
      <canvas ref={canvasRef} aria-hidden="true" className="gfoot__canvas" />
      <GarnetLogo className="gfoot__mark" variant="mono" size={520} aria-hidden="true" />
      <div className="gfoot__fade" aria-hidden="true" />

      <div className="gfoot__in">
        <div className="gfoot__rule" />

        <div className="gfoot__top">
          <Link href="/" className="gfoot__brand">
            <GarnetLogo size={22} variant="full" shine="hover" />
            <span>Garnet UI</span>
          </Link>

          <nav className="gfoot__nav" aria-label="Footer navigation">
            <Link
              href="/"
              onClick={(e) => {
                if (pathname === "/") {
                  e.preventDefault()
                  smoothScrollToTop()
                }
              }}
            >
              Home
            </Link>
            <Link
              href="/components"
              onClick={(e) => {
                if (pathname === "/components") {
                  e.preventDefault()
                  smoothScrollToTop()
                }
              }}
            >
              Components
            </Link>
            <a href={`https://github.com/${GITHUB}`} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href="https://ui.shadcn.com/docs/registry" target="_blank" rel="noreferrer">
              Registry docs
            </a>
          </nav>
        </div>

        <div className="gfoot__hero">
          <h2 className="gfoot__title">{title}</h2>
        </div>

        <div className="gfoot__bottom">
          <span className="gfoot__meta">
            <Link href="/" className="gfoot__pill gfoot__pill--link">
              <GarnetLogo size={13} />
              <span>Garnet UI © 2026</span>
            </Link>
            <span className="gfoot__pill">
              <svg
                className="gfoot__pill-ico"
                viewBox="0 0 16 16"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M8 2.2v11.6M4.5 13.8h7M3 5.2h10" />
                <path d="M3 5.2 1.8 8.6a1.4 1.4 0 0 0 2.4 0L3 5.2ZM13 5.2l-1.2 3.4a1.4 1.4 0 0 0 2.4 0L13 5.2Z" />
              </svg>
              <span>MIT License</span>
            </span>
            <a
              href={`https://github.com/${GITHUB}/issues`}
              target="_blank"
              rel="noreferrer"
              className="gfoot__pill gfoot__pill--link"
            >
              <svg
                className="gfoot__pill-ico"
                viewBox="0 0 16 16"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <circle cx="8" cy="8" r="6" />
                <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" />
              </svg>
              <span>Issues</span>
            </a>
          </span>
          <span className="gfoot__meta">
            <span className="gfoot__pill">
              <ReactIcon className="gfoot__pill-ico" />
              <span>React</span>
            </span>
            <span className="gfoot__pill">
              <MotionIcon className="gfoot__pill-ico" />
              <span>Motion</span>
            </span>
            <a href="https://rareui.com" target="_blank" rel="noreferrer" className="gfoot__pill gfoot__pill--link">
              <RareuiLogo className="gfoot__pill-ico" />
              <span>Sidebars by Rare UI</span>
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}
