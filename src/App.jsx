import { useCallback, useEffect, useRef, useState } from 'react'
import { animations, assetUrl, games, illustrations, site, threeD } from './content'
import ProjectDetail from './ProjectDetail'
import './App.css'
import './Machine.css'

const allWork = [...games, ...threeD, ...animations, ...illustrations]
const featuredWork = [games[0], threeD[1], illustrations[0], threeD[2]]
const modes = [
  { id: 'home', number: '01', label: 'HOME', glyph: '⌂' },
  { id: 'work', number: '02', label: 'ARCHIVE', glyph: '▦' },
  { id: 'about', number: '03', label: 'ABOUT', glyph: '◉' },
  { id: 'elsewhere', number: '04', label: 'LINKS', glyph: '↗' },
]
const directories = [
  { id: 'all', number: '00', label: 'ALL FILES', path: 'ALL', items: allWork },
  { id: 'games', number: '01', label: 'GAMES', path: 'GAMES', items: games },
  { id: 'threeD', number: '02', label: '3D WORK', path: '3D', items: threeD },
  { id: 'animation', number: '03', label: 'ANIMATION', path: 'ANIMATION', items: animations },
  { id: 'illustration', number: '04', label: 'ART', path: 'ART', items: illustrations },
]

function readRoute() {
  const hash = window.location.hash.slice(1)
  if (hash.startsWith('project/')) return { mode: 'work', projectId: hash.slice(8) }
  if (hash === 'work' || hash.startsWith('work/')) {
    const requested = hash.split('/')[1] || 'all'
    return { mode: 'work', directory: directories.some(item => item.id === requested) ? requested : 'all' }
  }
  if (hash === 'about' || hash === 'elsewhere') return { mode: hash }
  return { mode: 'home' }
}

function Arrow() {
  return <svg className="arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 17 17 3M6 3h11v11" /></svg>
}

function Screw() {
  return <span className="machine-screw" aria-hidden="true" />
}

function DisplayScrollRail({ screenRef, metrics }) {
  const trackRef = useRef(null)
  const dragging = useRef(false)
  const [trackHeight, setTrackHeight] = useState(0)
  const available = Math.max(0, metrics.scrollHeight - metrics.clientHeight)
  const enabled = available > 5
  const progress = enabled ? metrics.scrollTop / available : 0
  const thumbHeight = enabled ? Math.max(28, trackHeight * metrics.clientHeight / metrics.scrollHeight) : trackHeight

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const observer = new ResizeObserver(() => setTrackHeight(track.clientHeight))
    observer.observe(track)
    return () => observer.disconnect()
  }, [])

  const scrollByPage = (direction) => screenRef.current?.scrollBy({ top: direction * screenRef.current.clientHeight * .76, behavior: 'smooth' })
  const seek = (clientY) => {
    const track = trackRef.current
    const screen = screenRef.current
    if (!track || !screen || !enabled) return
    const bounds = track.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (clientY - bounds.top) / bounds.height))
    screen.scrollTop = ratio * (screen.scrollHeight - screen.clientHeight)
  }

  return <div className={enabled ? 'display-scroll-rail' : 'display-scroll-rail is-idle'} aria-label="Display scroll controls">
    <button type="button" aria-label="Scroll display up" disabled={!enabled} onClick={() => scrollByPage(-1)}>▲</button>
    <div ref={trackRef} className="display-scroll-track" role="scrollbar" aria-label="Scroll display" aria-controls="primary-display-content" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} tabIndex={enabled ? 0 : -1}
      onPointerDown={(event) => { if (!enabled) return; dragging.current = true; event.currentTarget.setPointerCapture(event.pointerId); seek(event.clientY) }}
      onPointerMove={(event) => { if (dragging.current) seek(event.clientY) }}
      onPointerUp={() => { dragging.current = false }}
      onKeyDown={(event) => {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) event.preventDefault()
        if (event.key === 'ArrowUp') scrollByPage(-.25)
        if (event.key === 'ArrowDown') scrollByPage(.25)
        if (event.key === 'PageUp') scrollByPage(-1)
        if (event.key === 'PageDown') scrollByPage(1)
        if (event.key === 'Home') screenRef.current.scrollTop = 0
        if (event.key === 'End') screenRef.current.scrollTop = available
      }}>
      <span className="display-scroll-thumb" style={{ height: thumbHeight, transform: `translateY(${progress * (trackHeight - thumbHeight)}px)` }} />
    </div>
    <button type="button" aria-label="Scroll display down" disabled={!enabled} onClick={() => scrollByPage(1)}>▼</button>
  </div>
}

function ModeRail({ mode }) {
  return <aside className="machine-mode-rail" aria-label="Machine modes">
    <div className="rail-heading"><span>MODE SELECT</span><span>01—04</span></div>
    <div className="mode-keys">
      {modes.map(item => <a key={item.id} className={mode === item.id ? 'mode-key is-active' : 'mode-key'} href={item.id === 'home' ? '#home' : `#${item.id}`} aria-current={mode === item.id ? 'page' : undefined}>
        <span className="mode-key-number">{item.number}</span><span className="mode-key-glyph" aria-hidden="true">{item.glyph}</span><span className="mode-key-name">{item.label}</span><span className="mode-key-led" aria-hidden="true" />
      </a>)}
    </div>
    <div className="rail-power" aria-hidden="true"><div className="power-ring"><span /></div><div><strong>MAIN POWER</strong><small>ONLINE / 01</small></div></div>
    <div className="rail-vent" aria-hidden="true" />
  </aside>
}

function DirectoryRail({ mode, directory, onSelect }) {
  const selected = directories.find(item => item.id === directory) || directories[0]
  return <aside className="machine-directory-rail" aria-label="Work directories">
    <div className="utility-lcd">
      <div className="lcd-label">MEMORY BANK <span className="lcd-signal">●</span></div>
      <strong>{mode === 'work' ? selected.label : modes.find(item => item.id === mode)?.label}</strong>
      <div className="lcd-bottom"><span>SYS/JT-01</span><span>{mode === 'work' ? selected.items.length : allWork.length} FILES</span></div>
    </div>
    <div className="rail-heading"><span>LOAD DIRECTORY</span><span>A:\WORK</span></div>
    <div className="directory-keys">
      {directories.map(item => <button type="button" key={item.id} className={mode === 'work' && directory === item.id ? 'directory-key is-active' : 'directory-key'} onClick={() => onSelect(item.id)} aria-pressed={mode === 'work' && directory === item.id}>
        <span className="directory-key-num">{item.number}</span><span className="directory-key-label">{item.label}</span><span className="directory-key-count">{String(item.items.length).padStart(2, '0')}</span>
      </button>)}
    </div>
    <div className="utility-meter" aria-hidden="true"><span>DATA / SIGNAL</span><div>{Array.from({ length: 12 }, (_, index) => <i key={index} />)}</div><small>LINK STABLE</small></div>
  </aside>
}

function HomeScreen({ featuredIndex, onFeatureChange }) {
  const project = featuredWork[featuredIndex]
  useEffect(() => {
    featuredWork.forEach(work => {
      const image = new Image()
      image.src = assetUrl(work.image)
      image.decode?.().catch(() => {})
    })
  }, [])
  return <div className="screen-home">
    <div className="screen-topline"><span>SIGNAL ACQUIRED / PERSONAL ARCHIVE</span><span className="screen-live"><i /> SIGNAL LIVE</span></div>
    <div className="home-grid">
      <div className="home-copy">
        <span className="screen-overline">IDENTITY RECORD / 001</span>
        <h1>JERMAINE<br />TANG<span>.</span></h1>
        <p>{site.intro}</p>
        <a className="screen-primary" href="#work">ACCESS THE ARCHIVE <Arrow /></a>
        <div className="home-transmissions">
          <div className="home-transmissions-head"><span>SELECT TRANSMISSION</span><span>01—04</span></div>
          <div className="home-transmission-grid">{featuredWork.map((work, index) => <button type="button" key={work.id} className={index === featuredIndex ? 'is-active' : ''} onClick={() => onFeatureChange(index)} aria-pressed={index === featuredIndex}><span>{String(index + 1).padStart(2, '0')} / {work.category}</span><strong>{work.title}</strong></button>)}</div>
        </div>
      </div>
      <div className="home-feature">
        <div className="home-feature-head"><span><i /> FEATURED FILE / {String(featuredIndex + 1).padStart(2, '0')}</span><span>PREVIEW MONITOR</span></div>
        <a className="home-feature-image" href={`#project/${project.id}`} aria-label={`Open ${project.title}`}><img src={assetUrl(project.image)} alt={project.imageAlt} /><span className="monitor-scan" /><span className="feature-open">OPEN FILE <Arrow /></span></a>
        <div className="home-feature-foot"><div><small>{project.category}</small><strong>{project.title}</strong></div><div className="feature-transport"><button type="button" onClick={() => onFeatureChange((featuredIndex - 1 + featuredWork.length) % featuredWork.length)} aria-label="Previous featured work">‹</button><span>{featuredIndex + 1} / {featuredWork.length}</span><button type="button" onClick={() => onFeatureChange((featuredIndex + 1) % featuredWork.length)} aria-label="Next featured work">›</button></div></div>
      </div>
    </div>
  </div>
}

function FileCard({ project, index }) {
  return <a className="file-card" href={`#project/${project.id}`} aria-label={`Open ${project.title}`}>
    <div className="file-thumb"><img src={assetUrl(project.image)} alt={project.imageAlt} loading="lazy" /><span className="monitor-scan" /><span className="file-id">FILE_{String(index + 1).padStart(3, '0')}</span></div>
    <div className="file-info"><span>{project.category}</span><strong>{project.title}</strong><small>OPEN RECORD <Arrow /></small></div>
  </a>
}

function ArchiveScreen({ directory }) {
  const selected = directories.find(item => item.id === directory) || directories[0]
  const groups = directory === 'all' ? directories.slice(1) : [selected]
  return <div className="screen-archive">
    <div className="screen-topline"><span>{`A:\\WORK\\${selected.path}`}</span><span>{String(selected.items.length).padStart(2, '0')} RECORDS LOADED</span></div>
    <div className="archive-screen-heading"><span className="screen-overline">PROJECT MEMORY / DIRECTORY {selected.number}</span><h1>{selected.label}<span>_</span></h1><p>Select any file to view the work, images and playable media.</p></div>
    {groups.map(group => <section className={`file-group file-group-${group.id}`} key={group.id} aria-labelledby={`group-${group.id}`}>
      <div className="file-group-heading"><h2 id={`group-${group.id}`}>{group.number} / {group.label}</h2><span>{String(group.items.length).padStart(2, '0')} FILES</span></div>
      <div className="file-grid">{group.items.map(project => <FileCard key={project.id} project={project} index={allWork.indexOf(project)} />)}</div>
    </section>)}
    <div className="screen-end">END OF DIRECTORY <span>■</span></div>
  </div>
}

function AboutScreen() {
  return <div className="screen-about">
    <div className="screen-topline"><span>A:\SYSTEM\IDENTITY</span><span>SUBJECT FILE / 001</span></div>
    <div className="about-screen-grid"><div className="operator-card"><div className="operator-mark">JT<span>_</span></div><div className="operator-card-bottom"><span>IDENTITY VERIFIED</span><span>01 / HUMAN</span></div></div><div className="about-screen-copy"><span className="screen-overline">SUBJECT / JERMAINE TANG</span><h1>HELLO,<br />I'M JERMAINE<span>.</span></h1><p>I’m a game artist, illustrator and 2D &amp; 3D animator interested in characters, worlds and visual storytelling. My work moves between solo games, digital painting, 3D scenes and collaborative films.</p><p>I like playful ideas with an uneasy edge — the kind that leave a little afterimage.</p></div></div>
    <div className="tools-panel"><span>KNOWN TOOLS / FORMATS</span><div>UNITY <b>/</b> MAYA <b>/</b> BLENDER <b>/</b> UNREAL ENGINE <b>/</b> PHOTOSHOP <b>/</b> AFTER EFFECTS <b>/</b> PROCREATE</div></div>
  </div>
}

function ElsewhereScreen() {
  return <div className="screen-elsewhere">
    <div className="screen-topline"><span>A:\SYSTEM\EXTERNAL</span><span>02 SIGNALS AVAILABLE</span></div>
    <span className="screen-overline">EXTERNAL CONNECTIONS / 004</span><h1>KEEP<br />EXPLORING<span>.</span></h1><p>The work lives here. These links lead to the original published pages and earlier portfolio.</p>
    <div className="external-list"><a href={site.itch} target="_blank" rel="noopener noreferrer"><span>01</span><strong>ITCH.IO</strong><small>GAMES & EXPERIMENTS</small><Arrow /></a><a href={site.legacy} target="_blank" rel="noopener noreferrer"><span>02</span><strong>OLDER PORTFOLIO</strong><small>PREVIOUS ARCHIVE</small><Arrow /></a></div>
  </div>
}

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [directory, setDirectory] = useState(() => readRoute().directory || 'all')
  const [featuredIndex, setFeaturedIndex] = useState(0)
  const [scrollMetrics, setScrollMetrics] = useState({ scrollTop: 0, clientHeight: 1, scrollHeight: 1 })
  const lastArchiveHash = useRef(window.location.hash.startsWith('#work') ? window.location.hash : '#work')
  const screenRef = useRef(null)

  useEffect(() => {
    const sync = () => {
      const next = readRoute()
      setRoute(next)
      if (next.directory) { setDirectory(next.directory); lastArchiveHash.current = window.location.hash }
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => { if (screenRef.current) screenRef.current.scrollTop = 0 }, [route.mode, directory])
  useEffect(() => {
    const screen = screenRef.current
    if (!screen) return
    const update = () => setScrollMetrics({ scrollTop: screen.scrollTop, clientHeight: screen.clientHeight, scrollHeight: screen.scrollHeight })
    const observer = new ResizeObserver(update)
    observer.observe(screen)
    if (screen.firstElementChild) observer.observe(screen.firstElementChild)
    screen.addEventListener('scroll', update, { passive: true })
    update()
    return () => { observer.disconnect(); screen.removeEventListener('scroll', update) }
  }, [route.mode, directory])

  const openDirectory = (id) => { window.location.hash = id === 'all' ? 'work' : `work/${id}` }
  const cycleMode = (delta) => {
    const current = modes.findIndex(item => item.id === route.mode)
    const next = modes[(current + delta + modes.length) % modes.length].id
    window.location.hash = next === 'home' ? 'home' : next === 'work' ? 'work' : next
  }
  const dismiss = useCallback(() => { window.location.hash = lastArchiveHash.current.slice(1) }, [])
  const index = allWork.findIndex(project => project.id === route.projectId)
  const project = index >= 0 ? allWork[index] : null
  const projectDirectory = project ? directories.slice(1).find(item => item.items.includes(project))?.path || 'WORK' : 'WORK'
  const currentDirectory = directories.find(item => item.id === directory) || directories[0]

  return <div className="machine-page">
    <div className="machine-shell">
      <header className="machine-top"><Screw /><div className="machine-brand"><span>JT—01 / RECOVERED MEMORY SYSTEM</span><strong>JERMAINE TANG</strong></div><div className="machine-top-vents" aria-hidden="true" /><div className="machine-on"><i /> POWER ON</div><Screw /></header>
      <div className="machine-main">
        <ModeRail mode={route.mode} />
        <main className="machine-display" aria-label="Portfolio display">
          <div className="display-bezel"><Screw /><span>PRIMARY DISPLAY / CRT—01</span><span className="display-resolution">640 × 480 / SIMULATED</span><Screw /></div>
          <div className="display-screen" id="primary-display-content" ref={screenRef} key="primary-display" tabIndex={0} aria-label="Primary display content">
            {route.mode === 'home' && <HomeScreen featuredIndex={featuredIndex} onFeatureChange={setFeaturedIndex} />}
            {route.mode === 'work' && <ArchiveScreen directory={directory} />}
            {route.mode === 'about' && <AboutScreen />}
            {route.mode === 'elsewhere' && <ElsewhereScreen />}
          </div>
          <DisplayScrollRail screenRef={screenRef} metrics={scrollMetrics} />
          <div className="display-lip"><span><i /> DISPLAY ACTIVE</span><span>{route.mode === 'work' ? 'SCROLL TO EXPLORE ↓' : 'NO SIGNAL LOSS'}</span></div>
        </main>
        <DirectoryRail mode={route.mode} directory={directory} onSelect={openDirectory} />
      </div>
      <footer className="machine-bottom"><div className="machine-bottom-readout"><span>PORTFOLIO SYSTEM</span><strong>{route.mode === 'work' ? `A:\\WORK\\${currentDirectory.path}` : `A:\\SYSTEM\\${route.mode.toUpperCase()}`}</strong></div><div className="machine-transport"><button type="button" onClick={() => cycleMode(-1)}>◀ PREV MODE</button><button type="button" onClick={() => cycleMode(1)}>NEXT MODE ▶</button><a href="#work">OPEN ARCHIVE <Arrow /></a></div><span className="machine-copyright">© {new Date().getFullYear()} JT</span></footer>
    </div>
    {project && <ProjectDetail key={project.id} project={project} directory={projectDirectory} index={index} total={allWork.length} previousId={allWork[(index - 1 + allWork.length) % allWork.length].id} nextId={allWork[(index + 1) % allWork.length].id} onDismiss={dismiss} />}
  </div>
}
