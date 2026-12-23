import { useState } from 'react'
import { art } from '../art'
import { config } from '../config'
import { flagship, mainProjects, projectsCopy, sideProjects, type Project } from '../data/projects'
import GameDialog from './GameDialog'

function ProjectCard({ project, kind }: { project: Project; kind: 'main' | 'side' }) {
  const [playing, setPlaying] = useState(false)
  const load = config.showPlayAgainst && project.playable ? config.loadNashCore : null
  return (
    <article className={`project project-${kind}${project.wide ? ' project-wide' : ''}`}>
      <h3>
        {project.title}
      </h3>
      <img src={art(project.cover)} alt="" loading="lazy" />
      <div className="project-text">
        <p>{project.description}</p>
        <p className="tech">{project.tech}</p>
        {(project.links.length > 0 || load) && (
          <p className="project-links">
            {project.links.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noopener">
                {link.label}
                <span className="visually-hidden"> for {project.title}</span>
              </a>
            ))}
            {load && (
              <button type="button" className="play" aria-haspopup="dialog" onClick={() => setPlaying(true)}>
                Play against it
              </button>
            )}
          </p>
        )}
      </div>
      {load && playing && <GameDialog title={`Play against ${project.title}`} load={load} onClose={() => setPlaying(false)} />}
    </article>
  )
}

export default function Projects() {
  return (
    <section id="projects" className="projects" aria-labelledby="projects-heading">
      <div className="stage">
        <div className="projects-head">
          <h2 id="projects-heading">{projectsCopy.mainHeading}</h2>
          <div className="projects-skyline" style={{ backgroundImage: `url("${art('projects-header')}")` }} aria-hidden="true" />
        </div>
        <article className="flagship">
          <img src={art(flagship.cover)} alt="" width="820" height="540" loading="lazy" />
          <div>
            <h3>{flagship.title}</h3>
            <p>{flagship.description}</p>
          </div>
        </article>
        <div className="main-grid">
          {mainProjects.map((p) => (
            <ProjectCard key={p.title} project={p} kind="main" />
          ))}
        </div>
        <h2 className="side-heading">{projectsCopy.sideHeading}</h2>
        <div className="side-grid">
          {sideProjects.map((p) => (
            <ProjectCard key={p.title} project={p} kind="side" />
          ))}
        </div>
      </div>
      <div className="textile" style={{ backgroundImage: `url("${art('projects-textile-band')}")` }} aria-hidden="true" />
    </section>
  )
}
