import { useEffect, useMemo, useRef, useState } from 'react'
import { assetUrl, site } from './content'
import { compile, drawSignal, fragmentSource, HEIGHT, SETTINGS, vertexSource, WIDTH } from './crtCore'
import './CRTMachine.css'

const W = 1280
const H = 720
const VIEW = { x: 232, y: 145, w: 800, h: 475 }
const CARD_X = [246, 502, 758]
const CARD_W = 240
const GROUP_START = 286
const ROW_STEP = 190
const groupHeight = group => 43 + Math.ceil(group.items.length / 3) * ROW_STEP
const groupTop = (groups, index) => GROUP_START + groups.slice(0, index).reduce((total, group) => total + groupHeight(group), 0)
const MODES = [
  { id: 'home', label: 'HOME', glyph: '⌂' },
  { id: 'work', label: 'ARCHIVE', glyph: '▦' },
  { id: 'about', label: 'ABOUT', glyph: '◉' },
  { id: 'elsewhere', label: 'LINKS', glyph: '↗' },
]

function box(x, y, w, h) {
  return { left: `${x / W * 100}%`, top: `${y / H * 100}%`, width: `${w / W * 100}%`, height: `${h / H * 100}%` }
}

function rect(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill
  ctx.fillRect(x, y, w, h)
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1) }
}

function label(ctx, text, x, y, color = '#c7b181', size = 11, bold = false) {
  ctx.fillStyle = color
  ctx.font = `${bold ? 'bold ' : ''}${size}px monospace`
  ctx.fillText(text, x, y)
}

function line(ctx, x1, y, x2, color = '#424031') {
  ctx.strokeStyle = color
  ctx.beginPath(); ctx.moveTo(x1, y + .5); ctx.lineTo(x2, y + .5); ctx.stroke()
}

function wrap(ctx, text, x, y, width, lineHeight, maxLines = 20) {
  const words = text.split(/\s+/)
  let current = ''
  let lines = 0
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (ctx.measureText(next).width > width && current) {
      ctx.fillText(current, x, y + lines * lineHeight)
      lines++
      current = word
      if (lines >= maxLines) return
    } else current = next
  }
  if (current && lines < maxLines) ctx.fillText(current, x, y + lines * lineHeight)
}

function drawChrome(ctx, state) {
  const { mode, directory, directories, enabled, allWork, scroll, maxScroll } = state
  rect(ctx, 0, 0, W, H, '#020303')
  for (let y = 7; y < H; y += 17) for (let x = 7; x < W; x += 17) rect(ctx, x, y, 1, 1, '#1c2017')
  rect(ctx, 22, 17, 1236, 686, '#171813', '#706950')
  rect(ctx, 28, 23, 1224, 674, '#0c0d0b', '#39372e')
  rect(ctx, 36, 29, 1208, 62, '#10120e', '#4c4838')
  label(ctx, 'JT-01  //  RECOVERED MEMORY SYSTEM', 52, 48, '#a6996e', 11)
  label(ctx, 'JERMAINE TANG', 52, 76, '#f0dfac', 28, true)
  rect(ctx, 966, 42, 164, 14, '#030404', '#454235')
  for (let x = 969; x < 1127; x += 10) rect(ctx, x, 44, 4, 10, '#25271f')
  rect(ctx, 1146, 43, 88, 29, '#090a08', '#5c5235')
  rect(ctx, 1157, 53, 5, 5, '#ecc85c')
  label(ctx, 'POWER ON', 1170, 60, '#e9c963', 9, true)

  rect(ctx, 40, 103, 166, 544, '#11120f', '#554e3c')
  label(ctx, 'MODE SELECT', 50, 126, '#d0b778', 10, true)
  label(ctx, '01—04', 161, 126, '#857c62', 10)
  line(ctx, 50, 136, 196)
  MODES.forEach((item, i) => {
    const y = 146 + i * 90
    const active = mode === item.id
    rect(ctx, 51, y, 144, 80, active ? '#252216' : '#141611', active ? '#dbb75a' : '#605b4c')
    label(ctx, `0${i + 1}`, 61, y + 14, active ? '#e7c76d' : '#827b65', 9)
    label(ctx, item.glyph, 64, y + 47, active ? '#f4d978' : '#d4cbb2', 24, true)
    label(ctx, item.label, 97, y + 49, active ? '#f5d575' : '#e3d8b9', 15, true)
    rect(ctx, 181, y + 40, 4, 4, active ? '#f1cd58' : '#3e4235')
  })
  rect(ctx, 51, 516, 144, 63, '#181813', '#6d5a39')
  label(ctx, 'DISPLAY PROCESSOR', 61, 533, '#b5a578', 9)
  label(ctx, 'CRT FILTER', 61, 553, '#f1ddb0', 14, true)
  rect(ctx, 143, 543, 22, 11, enabled ? '#7e642f' : '#181911', '#9e8350')
  rect(ctx, enabled ? 155 : 145, 545, 7, 7, enabled ? '#efd36f' : '#7e7869')
  label(ctx, enabled ? 'ON' : 'OFF', 169, 552, '#e5c35e', 9, true)
  rect(ctx, 53, 601, 24, 24, '#0a0c09', '#8c805b')
  rect(ctx, 61, 609, 8, 8, '#e8c756')
  label(ctx, 'MAIN POWER', 86, 612, '#e2d7ba', 9, true)
  label(ctx, 'ONLINE / 01', 86, 626, '#ad9e6e', 9)

  rect(ctx, 220, 103, 824, 544, '#050706', '#71694e')
  rect(ctx, 227, 110, 810, 28, '#171913', '#4c4b3c')
  label(ctx, '●  PRIMARY DISPLAY / CRT-01', 242, 129, '#d5ba7b', 10, true)
  label(ctx, '640 × 400 SIGNAL / LIVE PROCESSOR', 794, 129, '#93866a', 9)
  rect(ctx, VIEW.x, VIEW.y, VIEW.w, VIEW.h, '#020303', '#55513d')
  rect(ctx, 227, 625, 810, 18, '#171913', '#514c3c')
  label(ctx, '●  DISPLAY ACTIVE', 241, 638, '#d8be79', 9, true)
  label(ctx, mode === 'work' ? 'SCROLL TO EXPLORE ↓' : 'NO SIGNAL LOSS', 897, 638, '#b3a881', 9)

  rect(ctx, 1057, 103, 182, 544, '#11120f', '#554e3c')
  rect(ctx, 1069, 119, 158, 105, '#070908', '#796c4d')
  label(ctx, 'MEMORY BANK', 1080, 137, '#e1c568', 10, true)
  label(ctx, mode === 'work' ? directories.find(item => item.id === directory)?.label || 'ALL FILES' : MODES.find(item => item.id === mode)?.label || 'HOME', 1080, 175, '#f2df91', 20, true)
  line(ctx, 1080, 190, 1215, '#5b5033')
  label(ctx, `SYS/JT-01  ${String(mode === 'work' ? directories.find(item => item.id === directory)?.items.length || 0 : allWork.length).padStart(2, '0')} FILES`, 1080, 207, '#b5a16c', 9)
  label(ctx, 'LOAD DIRECTORY', 1069, 250, '#c7b480', 10, true)
  line(ctx, 1069, 260, 1227)
  directories.forEach((item, i) => {
    const y = 271 + i * 62
    const active = mode === 'work' && item.id === directory
    rect(ctx, 1069, y, 158, 54, active ? '#242217' : '#161712', active ? '#e1bf60' : '#645d4d')
    label(ctx, item.number, 1080, y + 32, '#afa27a', 10)
    label(ctx, item.label, 1103, y + 33, active ? '#f5d86f' : '#e7dbc0', 14, true)
    label(ctx, String(item.items.length).padStart(2, '0'), 1202, y + 32, '#bba66c', 9)
  })
  line(ctx, 1069, 601, 1227)
  label(ctx, 'DATA / SIGNAL', 1069, 618, '#cbb279', 9)
  for (let i = 0; i < 12; i++) rect(ctx, 1070 + i * 12, 625, 9, 11, i < 9 ? '#ddbc58' : '#3e3926', '#877548')

  rect(ctx, 36, 659, 1208, 30, '#141510', '#504b3b')
  label(ctx, 'PORTFOLIO SYSTEM', 49, 674, '#a99a72', 8)
  label(ctx, mode === 'work' ? `A:\\WORK\\${directories.find(item => item.id === directory)?.path || 'ALL'}` : `A:\\SYSTEM\\${mode.toUpperCase()}`, 49, 685, '#e9d388', 10, true)
  label(ctx, '◀ PREV MODE', 895, 680, '#cfc3a5', 10)
  label(ctx, 'NEXT MODE ▶', 1000, 680, '#cfc3a5', 10)
  rect(ctx, 1111, 663, 119, 22, '#d1ab52', '#f1d06f')
  label(ctx, 'OPEN ARCHIVE ↗', 1117, 678, '#15120b', 10, true)

  if (mode === 'work') {
    rect(ctx, 1019, 153, 8, 462, '#151611', '#6a5b3c')
    const track = 454
    const thumbH = Math.max(42, track * VIEW.h / (VIEW.h + maxScroll))
    rect(ctx, 1020, 156 + (maxScroll ? scroll / maxScroll * (track - thumbH) : 0), 6, thumbH, '#d4ae58', '#f0d483')
  }
}

function drawArchive(ctx, state) {
  const { directory, directories, scroll, allWork } = state
  const selected = directories.find(item => item.id === directory) || directories[0]
  const groups = directory === 'all' ? directories.slice(1) : [selected]
  ctx.save()
  ctx.beginPath(); ctx.rect(VIEW.x + 1, VIEW.y + 1, VIEW.w - 13, VIEW.h - 2); ctx.clip()
  const y = -scroll
  label(ctx, `A:\\WORK\\${selected.path}`, 250, 169 + y, '#d2bf91', 11, true)
  label(ctx, `${String(selected.items.length).padStart(2, '0')} RECORDS LOADED`, 883, 169 + y, '#b1a688', 10)
  line(ctx, 250, 179 + y, 1005)
  label(ctx, `PROJECT MEMORY / DIRECTORY ${selected.number}`, 250, 205 + y, '#d8ba70', 10, true)
  label(ctx, `${selected.label}_`, 250, 242 + y, '#f5e5bd', 35, true)
  label(ctx, 'Select any file to view the work, images and playable media.', 250, 265 + y, '#c4b99a', 11)
  groups.forEach((group, groupIndex) => {
    const gy = groupTop(groups, groupIndex) + y
    if (gy > VIEW.y + VIEW.h || gy + groupHeight(group) < VIEW.y) return
    label(ctx, `${group.number} / ${group.label}`, 250, gy + 11, '#e5c776', 11, true)
    label(ctx, `${String(group.items.length).padStart(2, '0')} FILES`, 951, gy + 11, '#a99d7b', 10)
    line(ctx, 250, gy + 20, 1005, '#5b5136')
    group.items.forEach((work, i) => {
      const x = CARD_X[i % 3]
      const cy = gy + 31 + Math.floor(i / 3) * ROW_STEP
      rect(ctx, x, cy, CARD_W, 176, '#0b0d0a', '#76694c')
      rect(ctx, x + 6, cy + 6, 228, 118, '#030404')
      label(ctx, `FILE_${String(allWork.indexOf(work) + 1).padStart(3, '0')}`, x + 10, cy + 139, '#dec376', 10, true)
      label(ctx, work.category.toUpperCase().slice(0, 25), x + 80, cy + 139, '#9c957c', 9)
      label(ctx, work.title.length > 24 ? `${work.title.slice(0, 23)}…` : work.title, x + 10, cy + 160, '#f0e0bb', 15, true)
    })
  })
  ctx.restore()
}

function drawAbout(ctx) {
  label(ctx, 'A:\\SYSTEM\\IDENTITY', 250, 169, '#d0bb8d', 11, true)
  label(ctx, 'SUBJECT FILE / 001', 899, 169, '#ac9f7b', 10)
  line(ctx, 250, 180, 1010)
  rect(ctx, 255, 207, 228, 286, '#10130e', '#796c49')
  rect(ctx, 270, 222, 198, 215, '#252418', '#817147')
  label(ctx, 'JT_', 301, 356, '#f5d46f', 90, true)
  label(ctx, 'IDENTITY VERIFIED', 270, 472, '#d0bc88', 10, true)
  label(ctx, '01 / HUMAN', 397, 472, '#8e856d', 10)
  label(ctx, 'SUBJECT / JERMAINE TANG', 515, 222, '#d8bb70', 11, true)
  label(ctx, "HELLO,", 512, 280, '#f3e2b9', 45, true)
  label(ctx, "I'M JERMAINE.", 512, 330, '#f3e2b9', 38, true)
  ctx.font = '14px monospace'; ctx.fillStyle = '#d0c5aa'
  wrap(ctx, 'I’m a game artist, illustrator and 2D & 3D animator interested in characters, worlds and visual storytelling. My work moves between solo games, digital painting, 3D scenes and collaborative films.', 515, 373, 470, 21)
  wrap(ctx, 'I like playful ideas with an uneasy edge — the kind that leave a little afterimage.', 515, 493, 470, 21)
  rect(ctx, 255, 548, 744, 54, '#12140e', '#665a3b')
  label(ctx, 'KNOWN TOOLS / FORMATS', 269, 566, '#d9bd76', 10, true)
  label(ctx, 'UNITY / MAYA / BLENDER / UNREAL / PHOTOSHOP / AFTER EFFECTS / PROCREATE', 269, 588, '#d5c7a5', 11)
}

function drawLinks(ctx) {
  label(ctx, 'A:\\SYSTEM\\EXTERNAL', 250, 169, '#d0bb8d', 11, true)
  label(ctx, '02 SIGNALS AVAILABLE', 886, 169, '#ac9f7b', 10)
  line(ctx, 250, 180, 1010)
  label(ctx, 'EXTERNAL CONNECTIONS / 004', 255, 216, '#d8bb70', 11, true)
  label(ctx, 'KEEP', 252, 289, '#f3e2b9', 56, true)
  label(ctx, 'EXPLORING.', 252, 350, '#f3e2b9', 50, true)
  ctx.font = '13px monospace'; ctx.fillStyle = '#cfc3a8'
  wrap(ctx, 'The work lives here. These links lead to the original published pages and earlier portfolio.', 255, 381, 715, 20)
  rect(ctx, 255, 438, 744, 65, '#15170f', '#8d7849')
  label(ctx, '01', 271, 475, '#e0c270', 14, true)
  label(ctx, 'ITCH.IO', 322, 477, '#f5e0af', 22, true)
  label(ctx, 'GAMES & EXPERIMENTS', 702, 475, '#a89b7c', 11)
  label(ctx, '↗', 970, 478, '#e5c66e', 22)
  rect(ctx, 255, 517, 744, 65, '#15170f', '#8d7849')
  label(ctx, '02', 271, 554, '#e0c270', 14, true)
  label(ctx, 'OLDER PORTFOLIO', 322, 556, '#f5e0af', 22, true)
  label(ctx, 'PREVIOUS ARCHIVE', 702, 554, '#a89b7c', 11)
  label(ctx, '↗', 970, 557, '#e5c66e', 22)
}

function drawFrame(ctx, homeCtx, state, time) {
  drawChrome(ctx, state)
  if (state.mode === 'home') {
    drawSignal(homeCtx, time, state.selected)
    ctx.drawImage(homeCtx.canvas, 252, 145, 760, 475)
  } else if (state.mode === 'work') drawArchive(ctx, state)
  else if (state.mode === 'about') drawAbout(ctx)
  else drawLinks(ctx)
}

export default function CRTMachine({ route, directory, directories, allWork, featuredWork, crtEnabled, onToggleCrt, onSelectDirectory, onCycleMode, onUnavailable }) {
  const canvasRef = useRef(null)
  const liveRef = useRef(null)
  const [selected, setSelected] = useState(0)
  const [scrollState, setScrollState] = useState({ key: 'work-all', value: 0 })
  const selectedDirectory = directories.find(item => item.id === directory) || directories[0]
  const groups = useMemo(() => directory === 'all' ? directories.slice(1) : [selectedDirectory], [directory, directories, selectedDirectory])
  const maxScroll = Math.max(0, GROUP_START + groups.reduce((total, group) => total + groupHeight(group), 0) - (VIEW.y + VIEW.h))
  const scrollKey = `${route.mode}-${directory}`
  const scroll = scrollState.key === scrollKey ? scrollState.value : 0
  useEffect(() => { liveRef.current = { mode: route.mode, directory, directories, allWork, selected, scroll, maxScroll, enabled: crtEnabled } }, [route.mode, directory, directories, allWork, selected, scroll, maxScroll, crtEnabled])

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
    if (!gl) { onUnavailable(); return }
    const source = document.createElement('canvas')
    source.width = W; source.height = H
    const sourceCtx = source.getContext('2d', { alpha: false })
    const homeSource = document.createElement('canvas')
    homeSource.width = WIDTH; homeSource.height = HEIGHT
    const homeCtx = homeSource.getContext('2d', { alpha: false })
    let vertex, fragment, program
    try {
      vertex = compile(gl, gl.VERTEX_SHADER, vertexSource)
      fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource)
      program = gl.createProgram()
      gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    } catch (error) { console.error('CRT machine unavailable:', error); onUnavailable(); return }
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    const uniforms = Object.fromEntries(['on', 'mask', 'glow', 'split', 'curve', 'noise', 'time', 'dpr', 'source'].map(name => [name, gl.getUniformLocation(program, `u_${name}`)]))
    gl.uniform1i(gl.getUniformLocation(program, 'u_signal'), 0)
    gl.uniform2f(uniforms.source, W, H)
    for (const [name, value] of Object.entries(SETTINGS)) gl.uniform1f(uniforms[name], value)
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
      const state = liveRef.current
      drawFrame(sourceCtx, homeCtx, state, reducedMotion ? 0 : time)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, source)
      // Draw the source clean first. The CRT pass is clipped to the inset display;
      // casing, controls, and the surrounding page never enter the shader.
      gl.uniform1f(uniforms.on, 0)
      gl.uniform1f(uniforms.time, reducedMotion ? 0 : time * .001)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      if (state.enabled) {
        gl.enable(gl.SCISSOR_TEST)
        gl.scissor(
          Math.round(VIEW.x / W * canvas.width),
          Math.round((H - VIEW.y - VIEW.h) / H * canvas.height),
          Math.round(VIEW.w / W * canvas.width),
          Math.round(VIEW.h / H * canvas.height),
        )
        gl.uniform1f(uniforms.on, 1)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        gl.disable(gl.SCISSOR_TEST)
      }
    }
    frame = requestAnimationFrame(paint)
    return () => { cancelAnimationFrame(frame); observer.disconnect(); gl.deleteTexture(texture); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment) }
  }, [onUnavailable])

  const homeBox = (x, y, w, h) => box(252 + x * 760 / WIDTH, 145 + y * 475 / HEIGHT, w * 760 / WIDTH, h * 475 / HEIGHT)
  const scrollBy = delta => setScrollState(previous => ({ key: scrollKey, value: Math.max(0, Math.min(maxScroll, (previous.key === scrollKey ? previous.value : 0) + delta)) }))
  return <div className="crt-machine" aria-label="Portfolio terminal"><div className="crt-machine-stage">
    <canvas ref={canvasRef} className="crt-machine-canvas" aria-hidden="true" />
    <span className="crt-machine-bolt is-top-left" aria-hidden="true" /><span className="crt-machine-bolt is-top-right" aria-hidden="true" /><span className="crt-machine-bolt is-bottom-left" aria-hidden="true" /><span className="crt-machine-bolt is-bottom-right" aria-hidden="true" />
    <div className="crt-machine-controls">
      {MODES.map((item, i) => <a key={item.id} className="crt-machine-hit" style={box(51, 146 + i * 90, 144, 80)} href={`#${item.id}`} aria-label={item.label} aria-current={route.mode === item.id ? 'page' : undefined} />)}
      <button className="crt-machine-hit" style={box(51, 516, 144, 63)} onClick={onToggleCrt} aria-label="Toggle CRT filter" aria-pressed={crtEnabled} />
      {directories.map((item, i) => <button key={item.id} className="crt-machine-hit" style={box(1069, 271 + i * 62, 158, 54)} onClick={() => onSelectDirectory(item.id)} aria-label={`Open ${item.label}`} aria-pressed={route.mode === 'work' && directory === item.id} />)}
      <button className="crt-machine-hit" style={box(890, 662, 105, 26)} onClick={() => onCycleMode(-1)} aria-label="Previous mode" />
      <button className="crt-machine-hit" style={box(998, 662, 106, 26)} onClick={() => onCycleMode(1)} aria-label="Next mode" />
      <a className="crt-machine-hit" style={box(1111, 663, 119, 22)} href="#work" aria-label="Open archive" />
      {route.mode === 'home' && <>
        <a className="crt-machine-hit" style={homeBox(29, 257, 216, 38)} href="#work" aria-label="Access archive" />
        <a className="crt-machine-hit" style={homeBox(377, 108, 220, 129)} href={`#project/${featuredWork[selected].id}`} aria-label={`Open ${featuredWork[selected].title}`} />
        <button className="crt-machine-hit" style={homeBox(377, 244, 220, 59)} onClick={() => setSelected(value => (value + 1) % featuredWork.length)} aria-label={`Next featured file. Current: ${featuredWork[selected].title}`} />
        {MODES.map((item, i) => <a key={item.id} className="crt-machine-hit" style={homeBox([24, 151, 306, 448][i], 332, [115, 140, 130, 145][i], 28)} href={`#${item.id}`} aria-label={item.label} />)}
      </>}
      {route.mode === 'work' && <div className="crt-machine-work-input" style={box(VIEW.x, VIEW.y, VIEW.w, VIEW.h)} tabIndex={0} role="region" aria-label="Work archive, scroll to explore" onWheel={event => scrollBy(event.deltaY)} onKeyDown={event => { if (event.key === 'ArrowDown') scrollBy(80); if (event.key === 'ArrowUp') scrollBy(-80); if (event.key === 'PageDown') scrollBy(400); if (event.key === 'PageUp') scrollBy(-400) }}>
        {groups.map((group, groupIndex) => group.items.map((work, i) => {
          const gy = groupTop(groups, groupIndex) - scroll
          const cy = gy + 31 + Math.floor(i / 3) * ROW_STEP
          return <a key={work.id} className="crt-machine-work-card" href={`#project/${work.id}`} aria-label={`Open ${work.title}`} tabIndex={cy + 176 > VIEW.y && cy < VIEW.y + VIEW.h ? 0 : -1} style={{ left: `${(CARD_X[i % 3] - VIEW.x) / VIEW.w * 100}%`, top: `${(cy - VIEW.y) / VIEW.h * 100}%`, width: `${CARD_W / VIEW.w * 100}%`, height: `${176 / VIEW.h * 100}%` }}>
            <img src={assetUrl(work.image)} alt={work.imageAlt} loading={groupIndex === 0 ? 'eager' : 'lazy'} />
          </a>
        }))}
      </div>}
      {route.mode === 'elsewhere' && <>
        <a className="crt-machine-hit" style={box(255, 438, 744, 65)} href={site.itch} target="_blank" rel="noopener noreferrer" aria-label="Visit itch.io" />
        <a className="crt-machine-hit" style={box(255, 517, 744, 65)} href={site.legacy} target="_blank" rel="noopener noreferrer" aria-label="Visit older portfolio" />
      </>}
    </div>
    <div className="crt-machine-a11y">
      {route.mode === 'home' && <><h1>Jermaine Tang</h1><p>Game artist and illustrator. Characters, worlds, afterimages.</p></>}
      {route.mode === 'about' && <><h1>About Jermaine Tang</h1><p>I’m a game artist, illustrator and 2D and 3D animator interested in characters, worlds and visual storytelling. My work moves between solo games, digital painting, 3D scenes and collaborative films. I like playful ideas with an uneasy edge — the kind that leave a little afterimage.</p></>}
      {route.mode === 'work' && <h1>{selectedDirectory.label} work archive</h1>}
      {route.mode === 'elsewhere' && <h1>External links</h1>}
    </div>
  </div></div>
}
