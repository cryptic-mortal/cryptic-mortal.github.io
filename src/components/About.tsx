import { useEffect, useRef } from 'react'
import { art } from '../art'
import { about } from '../data/about'
import { heroArt } from '../data/artwork'
import { useReducedMotion } from '../hooks/useReducedMotion'
import ResumeButton from './ResumeButton'

export default function About() {
  const scene = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = scene.current
    if (!el || reduced) return
    let frame = 0
    const move = () => {
      frame = 0
      el.style.transform = `translate3d(0, ${Math.min(window.scrollY, 900) * 0.18}px, 0)`
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(move)
    }
    move()
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      el.style.transform = ''
    }
  }, [reduced])

  return (
    <section id="about" className="about" aria-labelledby="about-name">
      <div className="stage">
        <div className="hero">
          <p className="hero-handle">{about.handle}</p>
          <h1 id="about-name" className="hero-name">
            <span>{about.name[0]}</span> <span>{about.name[1]}</span>
          </h1>
          <div className="hero-scene" aria-hidden="true">
            <div ref={scene} className="hero-art">
              <img src={art(heroArt.street)} alt="" width="1440" height="820" />
              <img className="hero-swinger" src={art(heroArt.swinger)} alt="" width="1440" height="820" />
            </div>
          </div>
          <div className="hero-pitch">
            <p className="hero-tagline">{about.tagline}</p>
            <div className="hero-actions">
              <a className="button button-hot" href="#projects">
                {about.projectsButton}
              </a>
              <ResumeButton />
            </div>
          </div>
        </div>
        <div className="strip">
          <div className="panel panel-desk">
            <p className="caption">{about.captions[0]}</p>
            <img src={art('about-desk')} alt="" width="360" height="360" />
          </div>
          <div className="panel panel-intro">
            <p>{about.intro}</p>
            <p className="caption">{about.captions[1]}</p>
          </div>
          <div className="panel panel-tower">
            <p className="caption">{about.captions[2]}</p>
            <img src={art('about-tower')} alt="" width="216" height="360" />
          </div>
        </div>
      </div>
    </section>
  )
}
