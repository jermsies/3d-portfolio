import { useEffect, useRef, useState } from 'react'
import { compile, drawSignal, fragmentSource, HEIGHT, SETTINGS, vertexSource, WIDTH } from './crtCore'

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
