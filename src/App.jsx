import { useCallback, useEffect, useState } from 'react'
import { animations, assetUrl, games, illustrations, site, threeD } from './content'
import ProjectDetail from './ProjectDetail'
import './App.css'

const allWork = [...games, ...threeD, ...animations, ...illustrations]
const featuredWork = [games[0], threeD[1], illustrations[0], threeD[2]]

function Arrow({ direction = 'up' }) {
  return <svg className="arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    {direction === 'down' ? <path d="M10 2v15m0 0-6-6m6 6 6-6" /> : <path d="M3 17 17 3M6 3h11v11" />}
  </svg>
}

function Header() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return <header className="site-header" id="top">
    <div className="page-width header-inner">
      <a className="brand" href="#top" onClick={close} aria-label="Jermaine Tang, back to top">
        <span className="brand-symbol" aria-hidden="true"><span /><span /><span /><span /></span>
        <span>JERMAINE TANG<span className="brand-cursor">_</span></span>
      </a>
      <nav id="site-navigation" className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
        <a href="#work" onClick={close}><span>01 /</span> WORK</a>
        <a href="#about" onClick={close}><span>02 /</span> ABOUT</a>
        <a href="#elsewhere" onClick={close}><span>03 /</span> ELSEWHERE</a>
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
      <a className="primary-link" href="#work">EXPLORE THE WORK <Arrow direction="down" /></a>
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
  return <a className="project-card" href={`#project/${project.id}`} aria-label={`View ${project.title} details`}>
    <div className="card-image">
      <img src={assetUrl(project.image)} alt={project.imageAlt} loading="lazy" />
      <span className="image-noise" aria-hidden="true" />
      <span className="card-index">FILE_{String(index + 1).padStart(3, '0')}</span>
      <span className="card-action">OPEN FILE <Arrow /></span>
    </div>
    <div className="card-meta"><span>{project.category}</span><span>{String(index + 1).padStart(2, '0')}</span></div>
    <h3>{project.title}</h3>
    <p className="card-description">{project.description}</p>
    <div className="card-detail">{project.detail}<Arrow /></div>
  </a>
}

function Work() {
  const [filter, setFilter] = useState('all')
  const collections = { all: allWork, games, threeD, animation: animations, illustration: illustrations }
  const visible = collections[filter]

  return <section className="work-section" id="work">
    <div className="page-width">
      <div className="section-topline"><span>01 / SELECTED WORK</span><span>ARCHIVE: {String(allWork.length).padStart(2, '0')} FILES</span></div>
      <div className="work-heading"><div><p className="eyebrow">PROJECT DIRECTORY</p><h2>THE <em>ARCHIVE</em><span>.</span></h2></div><p>Games, 3D scenes, moving images and illustrations, from offbeat experiments to strange little stories.</p></div>
      <div className="filter-bar" role="group" aria-label="Filter work">
        {[['all', 'ALL FILES', allWork.length], ['games', 'GAMES', games.length], ['threeD', '3D WORK', threeD.length], ['animation', 'ANIMATION', animations.length], ['illustration', 'ILLUSTRATION', illustrations.length]].map(([key, label, count]) =>
          <button type="button" className={filter === key ? 'filter active' : 'filter'} key={key} onClick={() => setFilter(key)} aria-pressed={filter === key}>{label} <span>{String(count).padStart(2, '0')}</span></button>
        )}
      </div>
      <div className="project-grid" key={filter}>{visible.map(project => <ProjectCard key={project.id} project={project} index={allWork.indexOf(project)} />)}</div>
      <div className="archive-end"><span>END OF ARCHIVE</span><span>✳</span><span>{String(visible.length).padStart(2, '0')} FILES DISPLAYED</span></div>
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

  return <><Header /><main><Hero /><SignalStrip /><Work /><About /></main><Footer />{project && <ProjectDetail key={project.id} project={project} index={index} total={allWork.length} previousId={allWork[(index - 1 + allWork.length) % allWork.length].id} nextId={allWork[(index + 1) % allWork.length].id} onDismiss={dismiss} />}</>
}
