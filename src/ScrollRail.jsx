import { useEffect, useRef, useState } from 'react'

export default function ScrollRail({ scrollRef, contentKey, controlsId, label, className = '' }) {
  const trackRef = useRef(null)
  const dragging = useRef(false)
  const [trackHeight, setTrackHeight] = useState(0)
  const [metrics, setMetrics] = useState({ scrollTop: 0, clientHeight: 1, scrollHeight: 1 })
  const available = Math.max(0, metrics.scrollHeight - metrics.clientHeight)
  const enabled = available > 5
  const progress = enabled ? Math.max(0, Math.min(1, metrics.scrollTop / available)) : 0
  const thumbHeight = enabled ? Math.min(trackHeight, Math.max(28, trackHeight * metrics.clientHeight / metrics.scrollHeight)) : trackHeight

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const observer = new ResizeObserver(() => setTrackHeight(track.clientHeight))
    observer.observe(track)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const scrollArea = scrollRef.current
    if (!scrollArea) return
    const update = () => setMetrics({ scrollTop: scrollArea.scrollTop, clientHeight: scrollArea.clientHeight, scrollHeight: scrollArea.scrollHeight })
    const observer = new ResizeObserver(update)
    observer.observe(scrollArea)
    if (scrollArea.firstElementChild) observer.observe(scrollArea.firstElementChild)
    scrollArea.addEventListener('scroll', update, { passive: true })
    update()
    return () => { observer.disconnect(); scrollArea.removeEventListener('scroll', update) }
  }, [scrollRef, contentKey])

  const scrollByPage = direction => scrollRef.current?.scrollBy({ top: direction * scrollRef.current.clientHeight * .76, behavior: 'smooth' })
  const seek = clientY => {
    const track = trackRef.current
    const scrollArea = scrollRef.current
    if (!track || !scrollArea || !enabled) return
    const bounds = track.getBoundingClientRect()
    const travel = Math.max(1, bounds.height - thumbHeight)
    const ratio = Math.max(0, Math.min(1, (clientY - bounds.top - thumbHeight / 2) / travel))
    scrollArea.scrollTop = ratio * (scrollArea.scrollHeight - scrollArea.clientHeight)
  }

  return <div className={`display-scroll-rail ${className}${enabled ? '' : ' is-idle'}`} aria-label={`${label} scroll controls`}>
    <button type="button" aria-label={`Scroll ${label.toLowerCase()} up`} disabled={!enabled} onClick={() => scrollByPage(-1)}>▲</button>
    <div ref={trackRef} className="display-scroll-track" role="scrollbar" aria-label={`Scroll ${label.toLowerCase()}`} aria-controls={controlsId} aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} tabIndex={enabled ? 0 : -1}
      onPointerDown={event => { if (!enabled) return; dragging.current = true; event.currentTarget.setPointerCapture(event.pointerId); seek(event.clientY) }}
      onPointerMove={event => { if (dragging.current) seek(event.clientY) }}
      onPointerUp={() => { dragging.current = false }}
      onPointerCancel={() => { dragging.current = false }}
      onKeyDown={event => {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) event.preventDefault()
        if (event.key === 'ArrowUp') scrollByPage(-.25)
        if (event.key === 'ArrowDown') scrollByPage(.25)
        if (event.key === 'PageUp') scrollByPage(-1)
        if (event.key === 'PageDown') scrollByPage(1)
        if (event.key === 'Home') scrollRef.current.scrollTop = 0
        if (event.key === 'End') scrollRef.current.scrollTop = available
      }}>
      <span className="display-scroll-thumb" style={{ height: thumbHeight, transform: `translateY(${progress * (trackHeight - thumbHeight)}px)` }} />
    </div>
    <button type="button" aria-label={`Scroll ${label.toLowerCase()} down`} disabled={!enabled} onClick={() => scrollByPage(1)}>▼</button>
  </div>
}
