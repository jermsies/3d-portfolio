import { useEffect, useRef, useState } from 'react'

const WIDTH = 640
const HEIGHT = 400
const SETTINGS = { mask: .1, glow: 1, split: .3, curve: .2, noise: 1 }

const vertexSource = `attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = (a_position + 1.0) * 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`

// The same source-texture shader used by crt-preview.html.
const fragmentSource = `precision highp float;
varying vec2 v_uv;
uniform sampler2D u_signal;
uniform vec2 u_source;
uniform float u_on;
uniform float u_mask;
uniform float u_glow;
uniform float u_split;
uniform float u_curve;
uniform float u_noise;
uniform float u_time;
uniform float u_dpr;
vec3 signalAt(vec2 uv) { return texture2D(u_signal, uv).rgb; }
float grainAt(vec2 pixel) { return fract(sin(dot(pixel, vec2(12.9898, 78.233))) * 43758.5453) - .5; }
void main() {
  vec2 centered = v_uv * 2.0 - 1.0;
  vec2 uv = v_uv + centered * dot(centered, centered) * (u_curve * .018 * u_on);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  vec3 base = signalAt(uv);
  if (u_on < .5) { gl_FragColor = vec4(base, 1.0); return; }
  vec2 px = 1.0 / u_source;
  float shift = u_split * .85;
  vec3 separated = vec3(signalAt(uv + vec2(px.x * shift, 0.0)).r,
                        base.g, signalAt(uv - vec2(px.x * shift, 0.0)).b);
  vec3 blur = vec3(0.0);
  blur += signalAt(uv + px * vec2( 2.0, 0.0));
  blur += signalAt(uv + px * vec2(-2.0, 0.0));
  blur += signalAt(uv + px * vec2( 0.0, 2.0));
  blur += signalAt(uv + px * vec2( 0.0,-2.0));
  blur += signalAt(uv + px * vec2( 3.0, 2.0));
  blur += signalAt(uv + px * vec2(-3.0, 2.0));
  blur += signalAt(uv + px * vec2( 3.0,-2.0));
  blur += signalAt(uv + px * vec2(-3.0,-2.0));
  blur *= .125;
  vec3 color = separated + max(blur - vec3(.33), vec3(0.0)) * u_glow * .55;
  float cell = max(1.0, 1.7 * u_dpr);
  float triad = mod(floor(gl_FragCoord.x / cell), 3.0);
  vec3 phosphor = triad < 1.0 ? vec3(1.0,.48,.48) :
                 (triad < 2.0 ? vec3(.48,1.0,.48) : vec3(.48,.48,1.0));
  color *= mix(vec3(1.0), phosphor * 1.22, u_mask);
  float line = mod(floor(gl_FragCoord.y / max(1.0, 2.1 * u_dpr)), 2.0);
  color *= mix(1.0, .82, line);
  float vignette = 1.0 - .14 * dot(centered, centered);
  color = pow(max(color * vignette - vec3(.006), vec3(0.0)), vec3(1.03));
  float luminance = dot(color, vec3(.2126, .7152, .0722));
  float grainFrame = floor(u_time * 18.0);
  vec2 grainPixel = floor(gl_FragCoord.xy / max(1.0, u_dpr));
  float grain = grainAt(grainPixel + vec2(grainFrame * 37.0, grainFrame * 17.0));
  color = max(color + vec3(grain * u_noise * .08 *
              (.20 + .80 * smoothstep(.015, .35, luminance))), vec3(0.0));
  gl_FragColor = vec4(color, 1.0);
}`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
  return shader
}

function drawSignal(ctx, time, selected) {
  const w = WIDTH
  const h = HEIGHT
  ctx.fillStyle = '#020303'; ctx.fillRect(0, 0, w, h)
  const ambient = ctx.createRadialGradient(300, 170, 20, 300, 170, 480)
  ambient.addColorStop(0, '#11130e'); ambient.addColorStop(1, '#020303')
  ctx.fillStyle = ambient; ctx.fillRect(0, 0, w, h)
  for (let x = 15; x < w; x += 18) for (let y = 18; y < h; y += 18) {
    ctx.fillStyle = '#242419'; ctx.fillRect(x, y, 1, 1)
  }
  ctx.strokeStyle = '#27291e'; ctx.lineWidth = 1; ctx.strokeRect(12.5, 11.5, 615, 377)
  ctx.fillStyle = '#dcad57'; ctx.fillRect(24, 24, 8, 8)
  ctx.font = '11px monospace'; ctx.fillText('JT-01  //  RECOVERED MEMORY SYSTEM', 42, 32)
  ctx.fillStyle = '#8e8a70'; ctx.fillText('SIGNAL  001  /  PERSONAL ARCHIVE', 359, 32)
  ctx.fillStyle = '#7d6944'; ctx.fillRect(24, 43, 592, 1)

  ctx.fillStyle = '#d7b66a'; ctx.font = 'bold 12px monospace'; ctx.fillText('IDENTITY RECORD / 001', 30, 76)
  ctx.fillStyle = '#f2e2b6'; ctx.font = 'bold 53px monospace'; ctx.fillText('JERMAINE', 26, 137)
  ctx.fillText('TANG', 26, 188)
  ctx.fillStyle = '#d5ab58'; ctx.fillRect(180, 180, 10, 8)
  ctx.fillStyle = '#aca48b'; ctx.font = '12px monospace'; ctx.fillText('GAME ARTIST  /  ILLUSTRATOR', 30, 221)
  ctx.fillText('CHARACTERS, WORLDS, AFTERIMAGES.', 30, 239)
  ctx.strokeStyle = '#b88b4b'; ctx.strokeRect(29.5, 257.5, 215, 37)
  ctx.fillStyle = '#d3a95a'; ctx.fillRect(32, 260, 209, 32)
  ctx.fillStyle = '#10100c'; ctx.font = 'bold 14px monospace'; ctx.fillText('ACCESS ARCHIVE  >', 45, 281)

  ctx.fillStyle = '#090d0b'; ctx.fillRect(365, 65, 244, 248)
  ctx.strokeStyle = '#806a42'; ctx.strokeRect(365.5, 65.5, 243, 247)
  ctx.fillStyle = '#d8bb78'; ctx.font = 'bold 11px monospace'; ctx.fillText('SIGNAL MONITOR / LIVE', 377, 84)
  ctx.strokeStyle = '#3b3e2f'; ctx.beginPath(); ctx.moveTo(377, 96.5); ctx.lineTo(597, 96.5); ctx.stroke()
  ctx.fillStyle = '#040706'; ctx.fillRect(377, 108, 220, 129)
  ctx.strokeStyle = '#53654a'; ctx.strokeRect(377.5, 108.5, 219, 128)
  const bars = [29, 40, 57, 44, 70, 85, 54, 48, 68, 95, 74, 43, 62, 78, 50, 38, 56, 88, 67, 43]
  bars.forEach((base, i) => {
    const pulse = Math.sin(time * .0017 + i * .72) * 8
    const height = Math.max(8, base + pulse)
    ctx.fillStyle = i % 5 === 0 ? '#eab35c' : '#9caf80'
    ctx.fillRect(384 + i * 10.5, 229 - height, 5, height)
  })
  ctx.fillStyle = '#d8bb78'; ctx.font = '11px monospace'
  ctx.fillText(`FILE_${String(selected + 1).padStart(3, '0')}  /  SIGNAL ACQUIRED`, 377, 256)
  ctx.fillStyle = '#8e9a78'; ctx.fillText('SELECT MEMORY BANK  →', 377, 277)
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i === selected ? '#b7874f' : '#40463a'
    ctx.fillRect(377 + i * 37, 291, 32, 5)
  }

  ctx.strokeStyle = '#454333'; ctx.beginPath(); ctx.moveTo(24, 326.5); ctx.lineTo(616, 326.5); ctx.stroke()
  ctx.fillStyle = '#c8a259'; ctx.font = 'bold 11px monospace'; ctx.fillText('01  HOME', 27, 350)
  ctx.fillStyle = '#aea589'; ctx.fillText('02  ARCHIVE', 153, 350); ctx.fillText('03  ABOUT', 307, 350); ctx.fillText('04  LINKS', 449, 350)
  ctx.fillStyle = '#6d6753'; ctx.font = '10px monospace'; ctx.fillText('DISPLAY ACTIVE  //  NO SIGNAL LOSS', 26, 377)
  ctx.fillStyle = '#d4af68'; ctx.fillText('JT-01', 576, 377)
}

export default function CRTCanvasHome({ enabled, featuredWork }) {
  const canvasRef = useRef(null)
  const selectedRef = useRef(0)
  const enabledRef = useRef(enabled)
  const [selected, setSelected] = useState(0)
  useEffect(() => { selectedRef.current = selected }, [selected])
  useEffect(() => { enabledRef.current = enabled }, [enabled])

  useEffect(() => {
    const canvas = canvasRef.current
    const source = document.createElement('canvas')
    source.width = WIDTH
    source.height = HEIGHT
    const ctx = source.getContext('2d', { alpha: false })
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
    let frame = 0
    let observer
    let lastPaint = 0
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!gl) {
      const fallback = canvas.getContext('2d')
      const paint = time => {
        frame = requestAnimationFrame(paint)
        if (time - lastPaint < 32) return
        lastPaint = time
        drawSignal(ctx, reducedMotion ? 0 : time, selectedRef.current)
        fallback.drawImage(source, 0, 0)
      }
      canvas.width = WIDTH
      canvas.height = HEIGHT
      frame = requestAnimationFrame(paint)
      return () => cancelAnimationFrame(frame)
    }

    let vertex
    let fragment
    let program
    try {
      vertex = compile(gl, gl.VERTEX_SHADER, vertexSource)
      fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource)
      program = gl.createProgram()
      gl.attachShader(program, vertex)
      gl.attachShader(program, fragment)
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    } catch (error) {
      console.error('CRT signal unavailable:', error)
      return
    }
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    const uniforms = Object.fromEntries(['on', 'mask', 'glow', 'split', 'curve', 'noise', 'time', 'dpr', 'source']
      .map(name => [name, gl.getUniformLocation(program, `u_${name}`)]))
    gl.uniform1i(gl.getUniformLocation(program, 'u_signal'), 0)
    gl.uniform2f(uniforms.source, WIDTH, HEIGHT)
    for (const [name, value] of Object.entries(SETTINGS)) gl.uniform1f(uniforms[name], value)

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, Math.round(rect.width * dpr))
      const height = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      gl.uniform1f(uniforms.dpr, dpr)
    }
    observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    const paint = time => {
      frame = requestAnimationFrame(paint)
      if (time - lastPaint < 32) return
      lastPaint = time
      if (document.visibilityState === 'hidden') return
      drawSignal(ctx, reducedMotion ? 0 : time, selectedRef.current)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source)
      gl.uniform1f(uniforms.on, enabledRef.current ? 1 : 0)
      gl.uniform1f(uniforms.time, reducedMotion ? 0 : time * .001)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    frame = requestAnimationFrame(paint)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
    }
  }, [])

  return <div className="crt-canvas-home" aria-label="Interactive CRT home prototype">
    <canvas ref={canvasRef} aria-hidden="true" />
    <a className="crt-hotspot crt-hotspot-archive" href="#work" aria-label="Access the archive" />
    <a className="crt-hotspot crt-hotspot-feature" href={`#project/${featuredWork[selected].id}`} aria-label={`Open ${featuredWork[selected].title}`} />
    <button className="crt-hotspot crt-hotspot-bank" type="button" onClick={() => setSelected(value => (value + 1) % featuredWork.length)} aria-label={`Select next featured work. Current: ${featuredWork[selected].title}`} />
    <a className="crt-hotspot crt-hotspot-nav crt-hotspot-home" href="#home" aria-label="Home" />
    <a className="crt-hotspot crt-hotspot-nav crt-hotspot-work" href="#work" aria-label="Archive" />
    <a className="crt-hotspot crt-hotspot-nav crt-hotspot-about" href="#about" aria-label="About" />
    <a className="crt-hotspot crt-hotspot-nav crt-hotspot-links" href="#elsewhere" aria-label="Links" />
  </div>
}
