import { useCallback, useEffect, useState } from 'react'
import { animations, assetUrl, games, illustrations, site, threeD } from './content'
import ProjectDetail from './ProjectDetail'
import './App.css'

const allWork = [...games, ...threeD, ...animations, ...illustrations]
const featuredWork = [games[0], threeD[1], illustrations[0], threeD[2]]
const chapters = [
  { key: 'games', number: '01', directory: 'GAMES', nav: 'GAMES', label: 'INTERACTIVE WORK', title: 'PLAYABLE', note: 'Small worlds, uneasy rules and games made to be explored.', projects: games },
  { key: 'threeD', number: '02', directory: '3D', nav: '3D WORK', label: 'THREE-DIMENSIONAL WORK', title: 'BUILT WORLDS', note: 'Characters, spaces and movement built frame by frame.', projects: threeD },
  { key: 'animation', number: '03', directory: 'ANIMATION', nav: 'ANIMATION', label: 'MOVING IMAGE', title: 'IN MOTION', note: 'Short films, pixel stories and experiments in motion.', projects: animations },
  { key: 'illustration', number: '04', directory: 'ILLUSTRATION', nav: 'ILLUSTRATION', label: 'ILLUSTRATED WORK', title: 'STILL FRAMES', note: 'Painted scenes, character concepts and a story to read.', projects: illustrations },
]
const directories = [
  { key: 'all', number: '00', directory: 'ALL', nav: 'ALL FILES', count: allWork.length },
  ...chapters.map(chapter => ({ key: chapter.key, number: chapter.number, directory: chapter.directory, nav: chapter.nav, count: chapter.projects.length })),
]
const leadProjects = new Set(['escape', 'sephora', 'college', 'stranger'])

function Arrow({ direction = 'up' }) {
  return <svg className="arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    {direction === 'down' ? <path d="M10 2v15m0 0-6-6m6 6 6-6" /> : <path d="M3 17 17 3M6 3h11v11" />}
  </svg>
}

function Header() {
  const [open, setOpen] = useState(false)
  const [location, setLocation] = useState('HOME')
  const close = () => setOpen(false)

  useEffect(() => {
    const updateLocation = () => {
      if (window.location.hash.startsWith('#project/')) { setLocation('FILE VIEW'); return }
      const marker = window.scrollY + window.innerHeight * .35
      const current = ['elsewhere', 'about', 'work'].find(id => marker >= document.getElementById(id)?.offsetTop)
      setLocation(current ? current.toUpperCase() : 'HOME')
    }
    updateLocation()
    window.addEventListener('scroll', updateLocation, { passive: true })
    window.addEventListener('resize', updateLocation)
    window.addEventListener('hashchange', updateLocation)
    return () => {
      window.removeEventListener('scroll', updateLocation)
      window.removeEventListener('resize', updateLocation)
      window.removeEventListener('hashchange', updateLocation)
    }
  }, [])

  return <header className="site-header" id="top">
    <div className="page-width header-inner">
      <a className="brand" href="#top" onClick={close} aria-label="Jermaine Tang, back to top">
        <span className="brand-symbol" aria-hidden="true"><span /><span /><span /><span /></span>
        <span>JERMAINE TANG<span className="brand-cursor">_</span></span>
      </a>
      <div className="machine-status"><i className="record-dot" /><span>JERMAINE_OS</span><b>/</b><span>LOCATION: {location}</span></div>
      <nav id="site-navigation" className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
        <a href="#work" onClick={close} aria-current={location === 'WORK' || location === 'FILE VIEW' ? 'location' : undefined}><span>01 /</span> WORK</a>
        <a href="#about" onClick={close} aria-current={location === 'ABOUT' ? 'location' : undefined}><span>02 /</span> ABOUT</a>
        <a href="#elsewhere" onClick={close} aria-current={location === 'ELSEWHERE' ? 'location' : undefined}><span>03 /</span> ELSEWHERE</a>
      </nav>
      <button className="menu-toggle" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-navigation">
        {open ? 'CLOSE ×' : 'MENU +'}
      </button>
    </div>
  </header>
}

function FeaturedWork() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => setActive((current) => (current + 1) % featuredWork.length), 8000)
    return () => window.clearInterval(timer)
  }, [paused])

  const project = featuredWork[active]

  return <div className="featured-shell" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <div className="featured-head"><span><span className="record-dot" /> CURRENTLY VIEWING</span><span>ARCHIVE FILE / 0{active + 1}</span></div>
    <a className="featured-image-link" href={`#project/${project.id}`} aria-label={`View ${project.title} details`}>
      <img key={project.id} src={assetUrl(project.image)} alt={project.imageAlt} fetchPriority={active === 0 ? 'high' : undefined} />
      <span className="image-noise" aria-hidden="true" />
      <span className="featured-open">OPEN FILE <Arrow /></span>
    </a>
    <div className="featured-foot">
      <div><span className="micro-label">FEATURED WORK / 0{active + 1}</span><h2>{project.title}</h2><p>{project.category}</p></div>
      <div className="feature-controls" aria-label="Featured work controls">
        <button type="button" aria-label="Previous featured work" onClick={() => setActive((active - 1 + featuredWork.length) % featuredWork.length)}>←</button>
        <span>0{active + 1} / 0{featuredWork.length}</span>
        <button type="button" aria-label="Next featured work" onClick={() => setActive((active + 1) % featuredWork.length)}>→</button>
      </div>
    </div>
    <div className={paused ? 'feature-progress paused' : 'feature-progress'} key={`${active}-${paused}`} aria-hidden="true"><span /></div>
  </div>
}

function Hero() {
  return <section className="hero page-width" aria-labelledby="hero-title">
    <div className="hero-copy">
      <div className="hero-status"><span className="status-light" /> PORTFOLIO SYSTEM <span className="status-tail">/ ONLINE</span></div>
      <p className="hero-overline">GAME ART · ILLUSTRATION · ANIMATION</p>
      <h1 id="hero-title"><span>JERMAINE</span><span className="hero-second">TANG<span className="hero-period">.</span></span></h1>
      <div className="hero-description"><span className="hero-cross" aria-hidden="true">✳</span><p>{site.intro}</p></div>
      <a className="primary-link" href="#work">ENTER THE ARCHIVE <Arrow direction="down" /></a>
      <p className="hero-index">SCROLL TO EXPLORE <span>↓</span> 001—{String(allWork.length).padStart(3, '0')}</p>
    </div>
    <FeaturedWork />
  </section>
}

function SignalStrip() {
  return <div className="signal-strip" aria-hidden="true"><div className="signal-track">
    {Array.from({ length: 4 }, (_, i) => <span key={i}>GAME ART <b>✳</b> ILLUSTRATION <b>✳</b> ANIMATION <b>✳</b> STRANGE LITTLE WORLDS <b>✳</b> </span>)}
  </div></div>
}

function ProjectCard({ project, index }) {
  return <a className={leadProjects.has(project.id) ? 'project-card is-lead' : 'project-card'} href={`#project/${project.id}`} aria-label={`View ${project.title} details`}>
    <div className="card-image">
      <img src={assetUrl(project.image)} alt={project.imageAlt} loading="lazy" />
      <span className="image-noise" aria-hidden="true" />
      <span className="card-index">FILE_{String(index + 1).padStart(3, '0')}</span>
      <span className="card-action">OPEN FILE <Arrow /></span>
    </div>
    <div className="card-meta"><span>{project.category}</span><span>{String(index + 1).padStart(2, '0')}</span></div>
    <h4>{project.title}</h4>
    <p className="card-description">{project.description}</p>
    <div className="card-detail">{project.detail}<Arrow /></div>
  </a>
}

function WorkChapter({ chapter }) {
  return <section className={`archive-chapter chapter-${chapter.key}`} aria-labelledby={`chapter-${chapter.key}`}>
    <div className="chapter-line"><span>CHAPTER {chapter.number} / {chapter.label}</span><span>{String(chapter.projects.length).padStart(2, '0')} FILES IN THIS SERIES</span></div>
    <div className="chapter-heading"><h3 id={`chapter-${chapter.key}`}>{chapter.title}<span>.</span></h3><p>{chapter.note}</p></div>
    <div className="project-grid">{chapter.projects.map(project => <ProjectCard key={project.id} project={project} index={allWork.indexOf(project)} />)}</div>
  </section>
}

function Work() {
  const [filter, setFilter] = useState('all')
  const visibleChapters = filter === 'all' ? chapters : chapters.filter(chapter => chapter.key === filter)
  const visibleCount = visibleChapters.reduce((count, chapter) => count + chapter.projects.length, 0)
  const currentDirectory = directories.find(directory => directory.key === filter)

  return <section className="work-section" id="work">
    <div className="page-width">
      <div className="section-topline"><span>01 / SELECTED WORK</span><span>ARCHIVE: {String(allWork.length).padStart(2, '0')} FILES</span></div>
      <div className="work-heading"><div><p className="eyebrow">PROJECT DIRECTORY</p><h2>THE <em>ARCHIVE</em><span>.</span></h2></div><p>Games, 3D scenes, moving images and illustrations, from offbeat experiments to strange little stories.</p></div>
      <div className="archive-console" aria-label="Work archive directory selector">
        <div className="console-head"><span>JERMAINE_OS / ARCHIVE TERMINAL</span><span><i className="record-dot" /> SYSTEM READY</span></div>
        <div className="console-display" aria-live="polite"><span className="console-prompt">&gt;</span><span className="console-path" key={filter}>{`A:\\WORK\\${currentDirectory.directory}`}</span><span className="console-results">{String(visibleCount).padStart(2, '0')} FILES FOUND</span></div>
        <div className="console-keys" role="group" aria-label="Browse work by directory">
          {directories.map(directory => <button type="button" className={filter === directory.key ? 'console-key is-active' : 'console-key'} key={directory.key} onClick={() => setFilter(directory.key)} aria-pressed={filter === directory.key}><span className="key-number">{directory.number} /</span><span className="key-name">{directory.nav}</span><span className="key-count">{String(directory.count).padStart(2, '0')}</span></button>)}
        </div>
        <div className="console-foot"><span>SELECT A DIRECTORY TO BROWSE</span><span>OPEN A FILE TO VIEW ↗</span></div>
      </div>
      <div className="chapter-stack" key={filter}>{visibleChapters.map(chapter => <WorkChapter key={chapter.key} chapter={chapter} />)}</div>
      <div className="archive-end"><span>END OF ARCHIVE</span><span>✳</span><span>{String(visibleCount).padStart(2, '0')} FILES DISPLAYED</span></div>
    </div>
  </section>
}

function About() {
  return <section className="about-section" id="about"><div className="page-width">
    <div className="section-topline"><span>02 / PERSONNEL FILE</span><span>SUBJECT: JERMAINE TANG</span></div>
    <div className="about-layout"><div><p className="eyebrow">BEHIND THE SCREEN</p><h2>HELLO,<br />I'M <span>JERMAINE.</span></h2><div className="about-glyph" aria-hidden="true">✳</div></div>
      <div className="about-body"><p>I’m a game artist, illustrator and 2D &amp; 3D animator interested in characters, worlds and visual storytelling. My work moves between solo games, digital painting, 3D scenes and collaborative films.</p><p>I like playful ideas with an uneasy edge — the kind that leave a little afterimage.</p><div className="about-tools"><span>TOOLS &amp; FORMATS SEEN IN THE ARCHIVE</span><div>UNITY <b>/</b> MAYA <b>/</b> BLENDER <b>/</b> UNREAL ENGINE <b>/</b> PHOTOSHOP <b>/</b> AFTER EFFECTS <b>/</b> PROCREATE</div></div></div>
    </div>
  </div></section>
}

function Footer() {
  return <footer className="site-footer" id="elsewhere"><div className="page-width">
    <div className="section-topline"><span>03 / ELSEWHERE</span><span>END OF TRANSMISSION</span></div>
    <div className="footer-main"><div><p className="eyebrow">FIND MORE WORK</p><h2>KEEP<br /><span>EXPLORING.</span></h2></div><div className="footer-links"><a href={site.itch} target="_blank" rel="noopener noreferrer">ITCH.IO <Arrow /></a><a href={site.legacy} target="_blank" rel="noopener noreferrer">OLDER PORTFOLIO <Arrow /></a></div></div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} JERMAINE TANG</span><span>GAME ART / ILLUSTRATION / ANIMATION</span><a href="#top">BACK TO TOP ↑</a></div>
  </div></footer>
}

export default function App() {
  const [openId, setOpenId] = useState(() => window.location.hash.startsWith('#project/') ? window.location.hash.slice(9) : null)
  useEffect(() => {
    const sync = () => setOpenId(window.location.hash.startsWith('#project/') ? window.location.hash.slice(9) : null)
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const dismiss = useCallback(() => { if (window.location.hash.startsWith('#project/')) window.location.hash = 'work' }, [])
  const index = allWork.findIndex(project => project.id === openId)
  const project = index >= 0 ? allWork[index] : null

  return <><Header /><main><Hero /><SignalStrip /><Work /><About /></main><Footer />{project && <ProjectDetail key={project.id} project={project} directory={chapters.find(chapter => chapter.projects.includes(project))?.directory || 'WORK'} index={index} total={allWork.length} previousId={allWork[(index - 1 + allWork.length) % allWork.length].id} nextId={allWork[(index + 1) % allWork.length].id} onDismiss={dismiss} />}</>
}
