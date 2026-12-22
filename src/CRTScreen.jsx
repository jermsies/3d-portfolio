import { useEffect, useRef } from 'react'

const MAX_MEDIA = 32

const vertexShader = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = (a_position + 1.0) * 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`

const fragmentShader = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_size;
uniform float u_time;
float hash(vec2 point) {
  return fract(sin(dot(point, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 pixel = vec2(v_uv.x * u_size.x, (1.0 - v_uv.y) * u_size.y);
  float line = mod(floor(pixel.y / 2.0), 2.0);
  float frame = floor(u_time * 18.0);
  float noise = hash(floor(pixel) + vec2(frame * 31.0, frame * 17.0));
  vec2 centered = v_uv * 2.0 - 1.0;
  float vignette = smoothstep(0.3, 1.5, dot(centered, centered));
  float triad = mod(floor(pixel.x), 3.0);
  vec3 phosphor = triad < 1.0 ? vec3(0.9, 0.35, 0.28) :
                  (triad < 2.0 ? vec3(0.25, 0.7, 0.45) : vec3(0.28, 0.4, 0.85));
  float fleck = max(noise - 0.52, 0.0);
  vec3 tint = phosphor * 0.06 + vec3(0.85, 0.72, 0.49) * fleck * 0.8;
  float opacity = 0.035 + line * 0.085 + vignette * 0.03 + abs(noise - 0.5) * 0.05;
  gl_FragColor = vec4(tint, opacity);
}`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
  return shader
}

export default function CRTScreen({ targetRef, local = false, mediaSelector = '.home-feature-image, .file-thumb' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const target = targetRef.current
    const canvas = canvasRef.current
    if (!target || !canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false })
    if (!gl) return

    let program
    let vertex
    let fragment
    try {
      program = gl.createProgram()
      vertex = compile(gl, gl.VERTEX_SHADER, vertexShader)
      fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader)
      gl.attachShader(program, vertex)
      gl.attachShader(program, fragment)
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    } catch (error) {
      console.error('CRT shader unavailable:', error)
      if (vertex) gl.deleteShader(vertex)
      if (fragment) gl.deleteShader(fragment)
      if (program) gl.deleteProgram(program)
      return
    }

    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const sizeLocation = gl.getUniformLocation(program, 'u_size')
    const timeLocation = gl.getUniformLocation(program, 'u_time')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let disposed = false
    let animationFrame = 0
    let maskFrame = 0
    let lastDraw = 0
    let mediaAreas = []

    const bounds = () => local ? target.getBoundingClientRect() : {
      left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight,
      width: window.innerWidth, height: window.innerHeight,
    }

    const resize = () => {
      const area = bounds()
      const scale = Math.min(1, 1280 / area.width, 900 / area.height)
      const width = Math.max(1, Math.round(area.width * scale))
      const height = Math.max(1, Math.round(area.height * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      gl.uniform2f(sizeLocation, area.width, area.height)
    }

    const draw = time => {
      if (disposed) return
      resize()
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(timeLocation, reducedMotion ? 0 : time * .001)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      if (mediaAreas.length) {
        gl.enable(gl.SCISSOR_TEST)
        for (const area of mediaAreas) {
          const left = Math.floor(area[0] * canvas.width / area[4])
          const top = Math.floor(area[1] * canvas.height / area[5])
          const right = Math.ceil(area[2] * canvas.width / area[4])
          const bottom = Math.ceil(area[3] * canvas.height / area[5])
          gl.scissor(left, canvas.height - bottom, right - left, bottom - top)
          gl.clear(gl.COLOR_BUFFER_BIT)
        }
        gl.disable(gl.SCISSOR_TEST)
      }
    }

    const syncMedia = () => {
      maskFrame = 0
      if (disposed) return
      const area = bounds()
      const rectangles = []
      target.querySelectorAll(mediaSelector).forEach(media => {
        if (rectangles.length === MAX_MEDIA) return
        const rect = media.getBoundingClientRect()
        const left = Math.max(area.left, rect.left)
        const top = Math.max(area.top, rect.top)
        const right = Math.min(area.right, rect.right)
        const bottom = Math.min(area.bottom, rect.bottom)
        if (right <= left || bottom <= top) return
        rectangles.push([left - area.left, top - area.top, right - area.left, bottom - area.top, area.width, area.height])
      })
      mediaAreas = rectangles
      draw(performance.now())
    }

    const queueMediaSync = () => {
      if (!maskFrame) maskFrame = requestAnimationFrame(syncMedia)
    }

    const animate = time => {
      if (disposed) return
      animationFrame = requestAnimationFrame(animate)
      if (time - lastDraw < 33) return
      lastDraw = time
      draw(time)
    }

    const observer = new MutationObserver(records => {
      if (records.some(record => record.target !== canvas && !canvas.contains(record.target))) queueMediaSync()
    })
    observer.observe(target, { childList: true, attributes: true, subtree: true })
    const resizeObserver = new ResizeObserver(queueMediaSync)
    resizeObserver.observe(target)
    window.addEventListener('resize', queueMediaSync)
    window.addEventListener('scroll', queueMediaSync, { passive: true })
    target.addEventListener('scroll', queueMediaSync, true)
    document.fonts.ready.then(() => { if (!disposed) queueMediaSync() })
    queueMediaSync()
    if (!reducedMotion) animationFrame = requestAnimationFrame(animate)

    return () => {
      disposed = true
      cancelAnimationFrame(animationFrame)
      cancelAnimationFrame(maskFrame)
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('resize', queueMediaSync)
      window.removeEventListener('scroll', queueMediaSync)
      target.removeEventListener('scroll', queueMediaSync, true)
      gl.deleteBuffer(buffer)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
      gl.deleteProgram(program)
    }
  }, [targetRef, local, mediaSelector])

  return <canvas ref={canvasRef} className={`crt-screen-layer${local ? ' crt-screen-local' : ''}`} aria-hidden="true" />
}
