import { useEffect, useRef } from 'react'

// The PlayStation's asymmetric 4 × 4 bias, applied before 5-bit color output.
const DITHER = [
  [-4, 0, -3, 1],
  [2, -2, 3, -1],
  [-3, 1, -4, 0],
  [3, -1, 2, -2],
]

const palettes = {
  shell: { base: '#040404', mid: '#100c09', glow: '#3a2415', x: .67, y: -.16, radius: 2.3, pixel: 4 },
  panel: { base: '#030303', mid: '#100c09', glow: '#342317', x: .22, y: -.1, radius: 1.65, pixel: 3 },
  display: { base: '#010101', mid: '#0b0907', glow: '#2a1c11', x: .5, y: .12, radius: 1.05, pixel: 3 },
  bar: { base: '#050505', mid: '#120d09', glow: '#3c2919', x: .5, y: -.18, radius: .55, pixel: 3, wide: true },
  key: { base: '#050505', mid: '#120d09', glow: '#362418', x: .3, y: -.2, radius: 1.55, pixel: 3 },
  active: { base: '#0b0906', mid: '#2b1c0d', glow: '#80511f', x: .27, y: -.16, radius: 1.7, pixel: 3 },
}

function renderSurface(canvas, tone, snapped = false) {
  const host = canvas.parentElement
  const bounds = host.getBoundingClientRect()
  if (!bounds.width || !bounds.height) return

  const palette = palettes[tone] || palettes.panel
  const width = Math.max(1, Math.ceil(bounds.width / palette.pixel))
  const height = Math.max(1, Math.ceil(bounds.height / palette.pixel))
  canvas.width = width
  canvas.height = height

  // First render smooth lighting, then process those pixels at low resolution.
  const source = document.createElement('canvas')
  source.width = width
  source.height = height
  const sourceContext = source.getContext('2d', { willReadFrequently: true })
  sourceContext.fillStyle = palette.base
  sourceContext.fillRect(0, 0, width, height)
  const radius = (palette.wide ? width : Math.min(width, height)) * palette.radius
  const glow = sourceContext.createRadialGradient(
    width * palette.x, height * palette.y, 0,
    width * palette.x, height * palette.y, radius,
  )
  glow.addColorStop(0, palette.glow)
  glow.addColorStop(.38, palette.mid)
  glow.addColorStop(1, palette.base)
  sourceContext.fillStyle = glow
  sourceContext.fillRect(0, 0, width, height)

  if (tone === 'key' || tone === 'active') {
    const step = snapped ? 1 : 0
    sourceContext.fillStyle = tone === 'active' ? 'rgba(223, 144, 47, .24)' : 'rgba(137, 91, 43, .16)'
    sourceContext.beginPath()
    sourceContext.moveTo(0, 0)
    sourceContext.lineTo(Math.round(width * .62) + step, 0)
    sourceContext.lineTo(Math.round(width * .43) + step, Math.round(height * .12))
    sourceContext.lineTo(Math.round(width * .16), Math.round(height * .24) + step)
    sourceContext.lineTo(0, Math.round(height * .4))
    sourceContext.closePath()
    sourceContext.fill()
  }

  const sourcePixels = sourceContext.getImageData(0, 0, width, height)
  const pixels = sourcePixels.data
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4
      const luminance = .2126 * pixels[offset] + .7152 * pixels[offset + 1] + .0722 * pixels[offset + 2]
      const saturation = luminance > 22 ? 1.28 : 1.05
      const dither = DITHER[y % 4][x % 4]
      for (let channel = 0; channel < 3; channel += 1) {
        const saturated = luminance + (pixels[offset + channel] - luminance) * saturation
        pixels[offset + channel] = Math.min(248, Math.max(0, Math.floor((saturated + dither) / 8) * 8))
      }
    }
  }
  canvas.getContext('2d').putImageData(sourcePixels, 0, 0)
}

export default function PSXSurface({ tone = 'panel' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas.parentElement
    const interactive = tone === 'key' || tone === 'active'
    const draw = () => renderSurface(canvas, tone, interactive && (host.matches(':hover') || host.matches(':focus-within')))
    const observer = new ResizeObserver(draw)
    observer.observe(host)
    if (interactive) {
      host.addEventListener('pointerenter', draw)
      host.addEventListener('pointerleave', draw)
      host.addEventListener('focusin', draw)
      host.addEventListener('focusout', draw)
    }
    draw()
    return () => {
      observer.disconnect()
      if (interactive) {
        host.removeEventListener('pointerenter', draw)
        host.removeEventListener('pointerleave', draw)
        host.removeEventListener('focusin', draw)
        host.removeEventListener('focusout', draw)
      }
    }
  }, [tone])

  return <canvas ref={canvasRef} className="psx-surface" aria-hidden="true" />
}
