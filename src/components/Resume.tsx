import { art } from '../art'
import { resume } from '../data/resume'
import ResumeButton from './ResumeButton'
import { spot } from './spot'

export default function Resume() {
  return (
    <section id="resume" className="resume" aria-labelledby="resume-heading">
      <div className="stage">
        <picture aria-hidden="true">
          <source media="(min-width: 1200px)" srcSet={art('resume')} />
          <img className="resume-art" src={art('resume-header')} alt="" />
        </picture>
        <div className="resume-head">
          <h2 id="resume-heading" className="at">{resume.heading}</h2>
          <p className="at resume-intro">{resume.intro}</p>
          <div className="at resume-cta">
            <ResumeButton />
          </div>
        </div>
        <div className="resume-panels">
          <div className="card card-timeline">
            <h3 className="at" style={spot([76, 616, 720])}>{resume.timelineHeading}</h3>
            <ol>
              {resume.years.map((y) => (
                <li key={y.year}>
                  <p className="at year" style={spot(y.at)}>{y.year}</p>
                  <ul>
                    {y.entries.map((entry) => (
                      <li key={entry.title}>
                        <p className={entry.strong ? 'at strong' : 'at'} style={spot(entry.at)}>{entry.title}</p>
                        {entry.lines?.map((line) => (
                          <p key={line.text} className={line.small ? 'at small' : 'at'} style={spot(line.at)}>
                            {line.text}
                          </p>
                        ))}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
          <div className="card card-cp">
            <h3 className="at" style={spot([924, 564, 440])}>{resume.cpHeading}</h3>
            <ul>
              {resume.stats.map((s) => (
                <li key={s.value}>
                  <span className={s.big ? 'at stat stat-big' : 'at stat'} style={spot(s.valueAt)}>{s.value}</span>
                  <span className="at strong" style={spot(s.labelAt)}>{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card card-skills">
            <h3 className="at" style={spot([912, 1124, 400])}>{resume.skillsHeading}</h3>
            <dl>
              {resume.skills.map((s) => (
                <div key={s.name} className="at" style={spot(s.at)}>
                  <dt>{s.name}</dt>
                  <dd>{s.items}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
