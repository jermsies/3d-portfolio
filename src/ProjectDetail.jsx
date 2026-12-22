import { useEffect, useRef, useState } from 'react'
import { assetUrl } from './content'
import { projectMedia } from './projectMedia'
import ScrollRail from './ScrollRail'

function Arrow() {
  return <svg className="arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 17 17 3M6 3h11v11" /></svg>
}

export function Gallery({ frames, title }) {
  const [active, setActive] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [loading, setLoading] = useState(false)
  const requested = useRef(0)
  const requestId = useRef(0)
  const current = frames[active]

  useEffect(() => {
    if (frames.length < 2) return
    for (const offset of [-1, 1]) {
      const index = (active + offset + frames.length) % frames.length
      const image = new Image()
      image.src = assetUrl(frames[index].src)
      image.decode?.().catch(() => {})
    }
  }, [active, frames])

  const select = (index) => {
    const next = (index + frames.length) % frames.length
    requested.current = next
    const token = ++requestId.current
    if (next === active) { setLoading(false); return }
    setLoading(true)
    const image = new Image()
    image.src = assetUrl(frames[next].src)
    const ready = image.decode ? image.decode() : new Promise((resolve, reject) => {
      if (image.complete) { if (image.naturalWidth) resolve(); else reject() }
      else { image.onload = resolve; image.onerror = reject }
    })
    ready.then(() => {
      if (token !== requestId.current) return
      setActive(next)
      setZoomed(false)
      setLoading(false)
    }).catch(() => { if (token === requestId.current) setLoading(false) })
  }
  const move = (delta) => select(requested.current + delta)

  return <div className="detail-gallery" onKeyDown={(event) => {
    if (event.key === 'ArrowRight') move(1)
    if (event.key === 'ArrowLeft') move(-1)
  }}>
    <div className={zoomed ? 'gallery-stage is-zoomed' : 'gallery-stage'}>
      <img src={assetUrl(current.src)} alt={current.alt} />
      {loading && <span className="gallery-loading" role="status">LOADING IMAGE…</span>}
    </div>
    <div className="gallery-toolbar">
      <div><span className="micro-label">{current.caption}</span><p>{title} / {String(active + 1).padStart(2, '0')} OF {String(frames.length).padStart(2, '0')}</p></div>
      <div className="gallery-buttons">
        <button type="button" onClick={() => setZoomed(!zoomed)} aria-pressed={zoomed}>{zoomed ? 'FIT −' : 'ZOOM +'}</button>
        {frames.length > 1 && <><button type="button" onClick={() => move(-1)} aria-label="Previous image">←</button><button type="button" onClick={() => move(1)} aria-label="Next image">→</button></>}
      </div>
    </div>
    {frames.length > 1 && <div className="gallery-progress" role="group" aria-label="Choose image">
      {frames.map((frame, index) => <button key={frame.src} type="button" className={active === index ? 'is-active' : ''} onClick={() => select(index)} aria-label={`Show image ${index + 1} of ${frames.length}`} aria-current={active === index ? 'true' : undefined} />)}
    </div>}
  </div>
}

export function EmbeddedMedia({ project, media }) {
  const [started, setStarted] = useState(false)
  const [gameScale, setGameScale] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const gameRef = useRef(null)
  const viewportRef = useRef(null)
  const youtubeId = media.youtubeId || (project.url.includes('youtube.com/watch') ? new URL(project.url).searchParams.get('v') : null)

  useEffect(() => {
    if (!media.playUrl || !started) return
    const viewport = viewportRef.current
    const game = gameRef.current
    const observer = new ResizeObserver(() => setGameScale(viewport.clientWidth / 962))
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === game)
    observer.observe(viewport)
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => {
      observer.disconnect()
      document.removeEventListener('fullscreenchange', syncFullscreen)
      if (document.fullscreenElement === game) document.exitFullscreen().catch(() => {})
    }
  }, [media.playUrl, started])

  useEffect(() => {
    if (!isExpanded) return
    const collapse = event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setIsExpanded(false)
    }
    document.addEventListener('keydown', collapse, true)
    return () => document.removeEventListener('keydown', collapse, true)
  }, [isExpanded])

  const toggleFullscreen = async () => {
    const game = gameRef.current
    if (isExpanded) { setIsExpanded(false); return }
    if (document.fullscreenElement === game) { await document.exitFullscreen().catch(() => {}); return }
    try { await game?.requestFullscreen() } catch { /* Use the in-page expanded view below. */ }
    if (document.fullscreenElement !== game) setIsExpanded(true)
  }

  if (youtubeId) return <div className="detail-player">
    <iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`} title={`Watch ${project.title}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
  </div>

  if (media.playUrl) return <div className={isExpanded ? 'detail-player game-player is-expanded' : 'detail-player game-player'} ref={gameRef}>
    <div className="game-viewport" ref={viewportRef}>
      {started ? <iframe src={media.playUrl} title={`Play ${project.title}`} allow="autoplay; fullscreen; gamepad" allowFullScreen style={{ transform: `scale(${gameScale})`, opacity: gameScale ? 1 : 0 }} /> :
        <button className="play-game-poster" type="button" onClick={() => setStarted(true)}>
          <img src={assetUrl(project.image)} alt="" />
          <span><span className="play-symbol">▶</span> PLAY IN THIS SITE <small>KEYBOARD RECOMMENDED</small></span>
        </button>}
    </div>
    {started && <div className="game-controls"><span>960 × 540 / NATIVE FRAME · CLICK GAME TO FOCUS</span><button type="button" onClick={toggleFullscreen}>{isFullscreen ? '↙ EXIT FULLSCREEN' : isExpanded ? '↙ EXIT EXPANDED' : '↗ EXPAND GAME'}</button></div>}
  </div>

  return null
}

export default function ProjectDetail({ project, directory, index, total, previousId, nextId, onDismiss }) {
  const dialog = useRef(null)
  const detailScrollRef = useRef(null)
  const media = projectMedia[project.id] || {}
  const hasPlayer = Boolean(media.playUrl || media.youtubeId || project.url.includes('youtube.com/watch'))
  const frames = media.gallery || (hasPlayer ? [] : [{ src: project.image, alt: project.imageAlt, caption: 'PROJECT IMAGE' }])
  const videoSource = media.youtubeId && !project.url.includes('youtube.com/watch')
  const sourceUrl = videoSource ? `https://www.youtube.com/watch?v=${media.youtubeId}` : project.url
  const source = new URL(sourceUrl).hostname.replace('www.', '').toUpperCase()

  useEffect(() => {
    const node = dialog.current
    if (!node.open) node.showModal()
    document.body.classList.add('dialog-open')
    return () => { if (node.open) node.close(); document.body.classList.remove('dialog-open') }
  }, [])

  return <dialog ref={dialog} className="project-dialog" aria-labelledby="project-dialog-title" onCancel={(event) => { event.preventDefault(); onDismiss() }} onClick={(event) => { if (event.target === event.currentTarget) onDismiss() }}>
    <div className="detail-panel">
    <div className="detail-topbar"><span className="detail-file-path"><i className="record-dot" /> {`A:\\WORK\\${directory}\\FILE_${String(index + 1).padStart(3, '0')}`}</span><span className="detail-top-actions"><span>{String(index + 1).padStart(3, '0')} / {String(total).padStart(3, '0')}</span><button type="button" onClick={onDismiss} aria-label="Close project details" autoFocus>BACK TO ARCHIVE ×</button></span></div>
    <div className="detail-body-frame">
    <div className="detail-scroll-content" id="project-detail-scroll" ref={detailScrollRef} tabIndex={0} aria-label="Project details">
    <div className="detail-layout">
      <div className="detail-visual">
        {hasPlayer && <EmbeddedMedia project={project} media={media} />}
        {frames.length > 0 && <Gallery frames={frames} title={project.title} />}
      </div>
      <div className="detail-copy">
        <p className="eyebrow">{project.category}</p>
        <h2 id="project-dialog-title">{project.title}</h2>
        <div className="detail-rule" />
        <span className="detail-section-label">ABOUT THIS WORK</span>
        <p className="detail-description">{project.description}</p>
        <span className="detail-section-label">MADE WITH / ROLE</span>
        <div className="detail-tags">{project.detail.split(' / ').map(part => <span key={part}>{part}</span>)}</div>
        <div className="detail-source"><span className="detail-section-label">PUBLISHED AT {source}</span><a href={sourceUrl} target="_blank" rel="noopener noreferrer">{videoSource ? 'WATCH ON YOUTUBE' : project.destination} <Arrow /></a>{videoSource && <a className="source-secondary" href={project.url} target="_blank" rel="noopener noreferrer">VIEW ORIGINAL PORTFOLIO <Arrow /></a>}</div>
      </div>
    </div>
    <div className="detail-bottom"><a href={`#project/${previousId}`}>← PREVIOUS FILE</a><span>JERMAINE TANG / WORK ARCHIVE</span><a href={`#project/${nextId}`}>NEXT FILE →</a></div>
    </div>
    <ScrollRail scrollRef={detailScrollRef} contentKey={project.id} controlsId="project-detail-scroll" label="Project details" className="detail-scroll-rail" />
    </div>
    </div>
  </dialog>
}
