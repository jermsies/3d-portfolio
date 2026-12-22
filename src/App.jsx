import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import ProjectArt from './ProjectArt'
import { portfolio } from './content'
import './App.css'

const EnvironmentStage = lazy(() => import('./EnvironmentStage'))

function ScenePreview() {
  return <div className="environment-frame" aria-label="Loading scene viewer">
    <div className="frame-header"><span><i className="frame-square"/> SCENE VIEWER</span><span>FIG. 01</span></div>
    <div className="environment-view preview-view"><ProjectArt id="nightfall"/></div>
    <div className="frame-footer"><span className="scene-caption"><b>Nightfall House</b><small>FIG. 01 / ENVIRONMENT STUDY</small></span></div>
  </div>
}

function Mark() {
  return <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true">
    <path d="M1 1h38v38H1z" fill="none" stroke="currentColor" strokeWidth="2"/>
    <path d="M8 7h21v3h4v13h-4v3H16v7H8zM16 13v7h10v-7z" fill="currentColor" fillRule="evenodd"/>
    <path d="M23 29h10v4H23z" fill="currentColor"/>
  </svg>
}

function Arrow({ down = false }) {
  return <svg className="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {down ? <path d="M5 5l14 14M7 19h12V7"/> : <path d="M5 19 19 5M7 5h12v12"/>}
  </svg>
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const close = () => setMenuOpen(false)
  return <header className="site-header" id="top">
    <div className="header-inner page-width">
      <a className="brand" href="#top" onClick={close} aria-label={portfolio.name + ' home'}>
        <Mark/>
        <span className="brand-text"><strong>{portfolio.name}</strong><small>Creative archive</small></span>
      </a>
      <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
        {[['01','Work','#work'],['02','About','#about'],['03','Contact','#contact']].map(([number,label,href]) =>
          <a href={href} key={href} onClick={close}><span>{number}</span>{label}</a>
        )}
      </nav>
      <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? 'Close' : 'Menu'}
      </button>
    </div>
  </header>
}

function ProjectDialog({ dialog, project, onClose }) {
  useEffect(() => {
    if (project && !dialog.current.open) dialog.current.showModal()
  }, [dialog, project])
  return <dialog ref={dialog} className="project-dialog" onClose={onClose} aria-labelledby="dialog-title" aria-describedby="dialog-description"
    onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
    {project && <div className="dialog-inner">
      <button className="dialog-close" type="button" onClick={() => dialog.current.close()} aria-label="Close project">×</button>
      <div className="dialog-art"><ProjectArt id={project.id}/></div>
      <div className="dialog-copy">
        <span className="eyebrow"><i/> Concept study / {project.category}</span>
        <h2 id="dialog-title">{project.name}</h2>
        <p id="dialog-description">{project.description}</p>
        <div className="tags">{project.tools.map(tool => <span key={tool}>{tool}</span>)}</div>
      </div>
    </div>}
  </dialog>
}

function Work() {
  const dialog = useRef(null)
  const [selected, setSelected] = useState(null)
  return <section className="work-section" id="work">
    <div className="page-width">
      <div className="section-heading">
        <div><span className="eyebrow"><i/> Archive / 01</span><h2>Project index<span className="accent-dot">.</span></h2></div>
        <span className="section-aside">{String(portfolio.projects.length).padStart(2, '0')} records</span>
      </div>
      <div className="project-grid">
        {portfolio.projects.map((project, index) => <button type="button" className="project-card" key={project.id} onClick={() => setSelected(project)}>
          <div className="project-art"><ProjectArt id={project.id}/><span className="art-index">FILE {String(index+1).padStart(3,'0')}</span></div>
          <div className="project-info">
            <div><span className="project-category">{project.category}</span><h3>{project.name}</h3></div>
            <span className="project-arrow"><Arrow/></span>
          </div>
        </button>)}
      </div>
    </div>
    <ProjectDialog dialog={dialog} project={selected} onClose={() => setSelected(null)}/>
  </section>
}

function About() {
  return <section className="about-section" id="about">
    <div className="page-width about-inner">
      <div><span className="eyebrow"><i/> Profile / 02</span><h2>About<span className="accent-dot">.</span></h2></div>
      <div className="about-copy">
        <p>I’m a creative developer drawn to atmospheric worlds, interactive design and the expressive possibilities of the web.</p>
        <p>My practice brings visual storytelling and code together to create experiences with a sense of place.</p>
        <div className="tags"><span>Creative development</span><span>3D & motion</span><span>World building</span></div>
      </div>
    </div>
  </section>
}

export default function App() {
  return <>
    <Header/>
    <main>
      <section className="hero page-width" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow hero-eyebrow"><i/> Portfolio / 001</span>
          <h1 id="hero-title">Creative<br/><span>Archive</span><b>.</b></h1>
          <p>A collection of interactive worlds, 3D environments and digital experiments.</p>
          <a className="primary-button" href="#work">Browse projects <span><Arrow down/></span></a>
        </div>
        <Suspense fallback={<ScenePreview/>}><EnvironmentStage/></Suspense>
      </section>
      <Work/>
      <About/>
      <section className="contact-section" id="contact">
        <div className="page-width contact-inner">
          <div><span className="eyebrow"><i/> Contact / 03</span><h2>Get in touch<span className="accent-dot">.</span></h2></div>
          <a className="contact-link" href={'mailto:' + portfolio.email}>{portfolio.email} <Arrow/></a>
        </div>
      </section>
    </main>
    <footer className="site-footer"><div className="page-width footer-inner"><span>{portfolio.name} / Creative archive</span><a href="#top">Back to top ↑</a></div></footer>
  </>
}
