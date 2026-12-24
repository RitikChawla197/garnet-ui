"use client"

/* Static: reading the clock during prerender makes the route dynamic. */
const YEAR = 2026

import * as React from "react"
import Link from "next/link"
import { GarnetLogo } from "@/components/GarnetLogo"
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
    float t = u_time * 0.24;

    // Organically billowing domain-warped FBM plumes surging upward past the footer border
    vec2 q = vec2(uv.x * 2.15, uv.y * 1.28 - t * 1.05);
    float warp = fbm(q * 1.35 - vec2(t * 0.28, t * 0.48));
    float plume = fbm(q + warp * 1.35);
    float billow = fbm(vec2(uv.x * 3.2 + warp * 0.7, uv.y * 1.85 - t * 1.35));

    float facetA = smoothstep(0.0, 1.0, sin((uv.x * 1.7 - uv.y * 0.85) * 3.0 + t * 0.45) * 0.5 + 0.5);
    float facetB = smoothstep(0.0, 1.0, sin((uv.x * 1.1 + uv.y * 1.35) * 2.3 - t * 0.3) * 0.5 + 0.5);
    float prism = (facetA * 0.6 + facetB * 0.4) * 0.18;

    float bottomCore = smoothstep(0.56, 0.0, uv.y);
    float upwardReach = smoothstep(0.99, 0.16, uv.y);
    float intensity = clamp(
      bottomCore * 0.88 +
        upwardReach * (0.62 + (plume - 0.34) * 1.25 + (billow - 0.42) * 0.6) +
        prism * upwardReach,
      0.0,
      1.0
    );
    intensity = pow(intensity, 0.96);

    vec3 deepWine = u_accent * 0.36;
    vec3 garnet = u_accent * 1.06;
    vec3 vividCore = mix(u_accent, vec3(1.0, 0.48, 0.42), 0.38);
    vec3 roseHighlight = mix(u_accent, vec3(1.0), 0.58);

    vec3 col = mix(deepWine, garnet, smoothstep(0.12, 0.64, intensity));
    col = mix(col, vividCore, smoothstep(0.62, 0.88, intensity) * 0.78);
    col = mix(col, roseHighlight, bottomCore * smoothstep(0.76, 1.0, intensity) * 0.45);

    // Light mode keeps a rich warm crimson bloom at the bottom while tapering softly upward
    float alpha = mix(intensity, intensity * 0.72, u_light);
    vec3 lightCol = mix(mix(u_accent, vec3(1.0), 0.46), garnet, smoothstep(0.28, 0.92, intensity));
    vec3 finalCol = mix(col, lightCol, u_light);

    gl_FragColor = vec4(finalCol * alpha, alpha);
  }
`

export function GarnetFooter() {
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
      gl.STATIC_DRAW,
    )

    const posLoc = gl.getAttribLocation(prog, "a_pos")
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(prog, "u_res")
    const uTime = gl.getUniformLocation(prog, "u_time")
    const uLight = gl.getUniformLocation(prog, "u_light")
    const uAccent = gl.getUniformLocation(prog, "u_accent")

    const parseAccent = (): [number, number, number] => {
      const styles = getComputedStyle(document.documentElement)
      const hex =
        styles.getPropertyValue("--accent").trim() ||
        styles.getPropertyValue("--gx-garnet").trim()
      const m = /^#([0-9a-f]{6})$/i.exec(hex)
      if (!m) return [0.745, 0.071, 0.235]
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
    <footer className="gx-foot">
      <div className="gx-foot__bleed" aria-hidden="true">
        <div className="gfoot__fallback" />
        <canvas ref={canvasRef} className="gfoot__canvas" />
        <div className="gfoot__fade" />
      </div>
      <div className="gx-foot__mark-clip" aria-hidden="true">
        <GarnetLogo className="gfoot__mark" variant="mono" size={500} />
      </div>

      <div className="gx-wrap gx-foot__wrap">
        <div className="gx-foot__grid">
          <div className="gx-foot__brand">
            <Link href="/" className="gx-nav__brand" style={{ display: "inline-flex" }}>
              <GarnetLogo size={24} />
              <span className="gx-nav__word">Garnet&nbsp;UI</span>
            </Link>
          </div>

          <div className="gx-foot__col">
            <h4 className="gx-label">Catalogue</h4>
            <Link href="/components">All components</Link>
            <Link href="/blocks">All blocks</Link>
            <Link href="/charts">All charts</Link>
            <Link href="/utils">All utils</Link>
          </div>

          <div className="gx-foot__col">
            <h4 className="gx-label">More</h4>
            <Link href="/templates">All templates</Link>
            <Link href="/illustrations">All illustrations</Link>
            <Link href="/backgrounds">All backgrounds</Link>
            <Link href="/components">Getting started</Link>
          </div>

          <div className="gx-foot__col">
            <h4 className="gx-label">Source</h4>
            <a href={`https://github.com/${GITHUB}`} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={`https://github.com/${GITHUB}/issues`} target="_blank" rel="noreferrer">
              Issues
            </a>
            <a
              href={`https://github.com/${GITHUB}/blob/main/LICENSE`}
              target="_blank"
              rel="noreferrer"
            >
              MIT License
            </a>
          </div>

          <div className="gx-foot__col">
            <h4 className="gx-label">Built with</h4>
            <a href="https://react.dev" target="_blank" rel="noreferrer">React</a>
            <a href="https://motion.dev" target="_blank" rel="noreferrer">Motion</a>
            <a href="https://ui.shadcn.com" target="_blank" rel="noreferrer">shadcn CLI</a>
          </div>
        </div>

        <div className="gx-foot__bar">
          <span>Garnet UI © {YEAR}</span>
          <span aria-hidden="true">·</span>
          <a href={`https://github.com/${GITHUB}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
            MIT
          </a>
        </div>
      </div>
    </footer>
  )
}
