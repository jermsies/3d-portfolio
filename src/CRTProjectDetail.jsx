import { useEffect, useRef } from 'react'
import { projectMedia } from './projectMedia'
import { Gallery, EmbeddedMedia } from './ProjectDetail'
import { compile, fragmentSource, SETTINGS, vertexSource } from './crtCore'
import './CRTProjectDetail.css'

const W = 1280
const H = 720
const EMPTY_MEDIA = {}
const box = (x, y, w, h) => ({ left: `${x / W * 100}%`, top: `${y / H * 100}%`, width: `${w / W * 100}%`, height: `${h / H * 100}%` })

function rect(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h)
  if (stroke) { ctx.strokeStyle = stroke; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1) }
}
function label(ctx, text, x, y, size = 11, color = '#d1bd8d', bold = false) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px monospace`
  ctx.fillStyle = color; ctx.fillText(text, x, y)
}
function wrap(ctx, text, x, y, width, leading) {
  const words = text.split(/\s+/)
  let line = ''
  let nextY = y
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (ctx.measureText(candidate).width > width && line) { ctx.fillText(line, x, nextY); nextY += leading; line = word }
    else line = candidate
  }
  if (line) { ctx.fillText(line, x, nextY); nextY += leading }
  return nextY
}

function drawDetail(ctx, project, directory, index, total, media, source, videoSource) {
  rect(ctx, 0, 0, W, H, '#020303')
  for (let y = 8; y < H; y += 18) for (let x = 8; x < W; x += 18) rect(ctx, x, y, 1, 1, '#1b2017')
  rect(ctx, 22, 19, 1236, 682, '#10120e', '#7a7056')
  rect(ctx, 29, 26, 1222, 665, '#080a08', '#494536')
  rect(ctx, 35, 33, 1210, 51, '#181a15', '#58513e')
  rect(ctx, 49, 53, 6, 6, '#d35737')
  label(ctx, `A:\\WORK\\${directory}\\FILE_${String(index + 1).padStart(3, '0')}`, 64, 60, 11, '#dec892', true)
  label(ctx, `${String(index + 1).padStart(3, '0')} / ${String(total).padStart(3, '0')}`, 1024, 60, 10, '#a99d80')
  rect(ctx, 1110, 41, 121, 32, '#141710', '#7b6b48')
  label(ctx, 'BACK TO ARCHIVE ×', 1117, 62, 10, '#eedba9', true)

  rect(ctx, 44, 97, 767, 540, '#020303', '#685d48')
  label(ctx, 'MEDIA BAY / UNPROCESSED SIGNAL', 57, 111, 10, '#c9af72', true)
  rect(ctx, 54, 119, 747, 503, '#050605', '#4b4537')
  rect(ctx, 837, 97, 394, 540, '#10120d', '#655a42')
  label(ctx, project.category.toUpperCase(), 860, 137, 11, '#e3c47b', true)
  ctx.font = 'bold 34px monospace'; ctx.fillStyle = '#f3e5c0'
  let y = wrap(ctx, project.title.toUpperCase(), 858, 190, 344, 39)
  rect(ctx, 860, y + 7, 39, 3, '#e5c15e')
  y += 41
  label(ctx, 'ABOUT THIS WORK', 860, y, 10, '#e3c47b', true)
  y += 29
  ctx.font = '13px monospace'; ctx.fillStyle = '#ddd0af'
  y = wrap(ctx, project.description, 860, y, 342, 20)
  y += 20
  label(ctx, 'MADE WITH / ROLE', 860, y, 10, '#e3c47b', true)
  y += 28
  ctx.font = '11px monospace'; ctx.fillStyle = '#c2b69a'
  y = wrap(ctx, project.detail.replaceAll(' / ', '   /   '), 860, y, 340, 17)
  const sourceY = Math.max(y + 45, 485)
  label(ctx, `PUBLISHED AT ${source}`, 860, sourceY, 10, '#e3c47b', true)
  rect(ctx, 860, sourceY + 18, 344, 47, '#d8b45b', '#f5d978')
  label(ctx, (videoSource ? 'WATCH ON YOUTUBE' : project.destination.toUpperCase()).slice(0, 27), 875, sourceY + 47, 13, '#15120a', true)
  label(ctx, '↗', 1176, sourceY + 48, 20, '#15120a', true)
  if (media.youtubeId && !project.url.includes('youtube.com/watch')) label(ctx, 'VIEW ORIGINAL PORTFOLIO ↗', 866, sourceY + 84, 10, '#e2cb91', true)
  rect(ctx, 35, 648, 1210, 36, '#171913', '#5a533e')
  label(ctx, '← PREVIOUS FILE', 53, 671, 12, '#e8d2a0', true)
  label(ctx, 'JERMAINE TANG / WORK ARCHIVE', 506, 671, 10, '#a99d80')
  label(ctx, 'NEXT FILE →', 1110, 671, 12, '#e8d2a0', true)
  return sourceY
}

export default function CRTProjectDetail({ project, directory, index, total, previousId, nextId, onDismiss, crtEnabled, onUnavailable }) {
  const dialogRef = useRef(null)
  const canvasRef = useRef(null)
  const sourceLinkRef = useRef(null)
  const secondaryLinkRef = useRef(null)
  const media = projectMedia[project.id] || EMPTY_MEDIA
  const hasPlayer = Boolean(media.playUrl || media.youtubeId || project.url.includes('youtube.com/watch'))
  const frames = media.gallery || (hasPlayer ? [] : [{ src: project.image, alt: project.imageAlt, caption: 'PROJECT IMAGE' }])
  const videoSource = media.youtubeId && !project.url.includes('youtube.com/watch')
  const sourceUrl = videoSource ? `https://www.youtube.com/watch?v=${media.youtubeId}` : project.url
  const source = new URL(sourceUrl).hostname.replace('www.', '').toUpperCase()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
    document.body.classList.add('dialog-open')
    return () => { if (dialog.open) dialog.close(); document.body.classList.remove('dialog-open') }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
    if (!gl) { onUnavailable(); return }
    const sourceCanvas = document.createElement('canvas')
    sourceCanvas.width = W; sourceCanvas.height = H
    const ctx = sourceCanvas.getContext('2d', { alpha: false })
    const sourceY = drawDetail(ctx, project, directory, index, total, media, source, videoSource)
    if (sourceLinkRef.current) sourceLinkRef.current.style.top = `${(sourceY + 18) / H * 100}%`
    if (secondaryLinkRef.current) secondaryLinkRef.current.style.top = `${(sourceY + 72) / H * 100}%`
    let vertex, fragment, program
    try {
      vertex = compile(gl, gl.VERTEX_SHADER, vertexSource)
      fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource)
      program = gl.createProgram()
      gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    } catch (error) { console.error('CRT detail unavailable:', error); onUnavailable(); return }
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas)
    const uniforms = Object.fromEntries(['on', 'mask', 'glow', 'split', 'curve', 'noise', 'time', 'dpr', 'source'].map(name => [name, gl.getUniformLocation(program, `u_${name}`)]))
    gl.uniform1i(gl.getUniformLocation(program, 'u_signal'), 0)
    gl.uniform2f(uniforms.source, W, H)
    for (const [name, value] of Object.entries(SETTINGS)) gl.uniform1f(uniforms[name], value)
    gl.uniform1f(uniforms.on, crtEnabled ? 1 : 0)
    let frame = 0; let lastPaint = 0
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.round(canvas.clientWidth * dpr)
      const height = Math.round(canvas.clientHeight * dpr)
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; gl.viewport(0, 0, width, height) }
      gl.uniform1f(uniforms.dpr, dpr)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas); resize()
    const paint = time => {
      frame = requestAnimationFrame(paint)
      if (time - lastPaint < 40 || document.visibilityState === 'hidden') return
      lastPaint = time
      gl.uniform1f(uniforms.time, reducedMotion ? 0 : time * .001)
      // The CSS housing is outside the canvas. Process the whole digital UI;
      // gallery images and playable media sit in DOM layers above it.
      gl.uniform1f(uniforms.on, crtEnabled ? 1 : 0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    frame = requestAnimationFrame(paint)
    return () => { cancelAnimationFrame(frame); observer.disconnect(); gl.deleteTexture(texture); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment) }
  }, [project, directory, index, total, media, source, videoSource, crtEnabled, onUnavailable])

  return <dialog ref={dialogRef} className="crt-detail-dialog" aria-labelledby="crt-detail-title" onCancel={event => { event.preventDefault(); onDismiss() }}>
    <span className="crt-machine-bolt is-top-left" aria-hidden="true" /><span className="crt-machine-bolt is-top-right" aria-hidden="true" /><span className="crt-machine-bolt is-bottom-left" aria-hidden="true" /><span className="crt-machine-bolt is-bottom-right" aria-hidden="true" />
    <div className="crt-detail-stage">
    <canvas ref={canvasRef} className="crt-detail-canvas" aria-hidden="true" />
    <button type="button" className="crt-detail-hit" style={box(1110, 41, 121, 32)} onClick={onDismiss} aria-label="Back to archive" autoFocus />
    <div className="crt-detail-media" style={box(55, 120, 745, 501)}>
      {hasPlayer && <EmbeddedMedia project={project} media={media} />}
      {frames.length > 0 && <Gallery frames={frames} title={project.title} />}
    </div>
    <div className="crt-detail-copy-a11y"><h2 id="crt-detail-title">{project.title}</h2><p>{project.description}</p><p>{project.detail}</p></div>
    <a ref={sourceLinkRef} className="crt-detail-hit" style={box(860, 503, 344, 47)} href={sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`${videoSource ? 'Watch on YouTube' : project.destination} for ${project.title}`} />
    {videoSource && <a ref={secondaryLinkRef} className="crt-detail-hit" style={box(860, 557, 344, 24)} href={project.url} target="_blank" rel="noopener noreferrer" aria-label="View original portfolio" />}
    <a className="crt-detail-hit" style={box(45, 648, 160, 36)} href={`#project/${previousId}`} aria-label="Previous file" />
    <a className="crt-detail-hit" style={box(1072, 648, 160, 36)} href={`#project/${nextId}`} aria-label="Next file" />
    </div>
  </dialog>
}
