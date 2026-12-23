import { config } from '../config'

export default function ResumeButton() {
  return config.resumeUrl ? (
    <a className="button button-light" href={config.resumeUrl} download>
      Download resume
    </a>
  ) : (
    <button type="button" className="button button-light" disabled>
      Resume coming soon
    </button>
  )
}
