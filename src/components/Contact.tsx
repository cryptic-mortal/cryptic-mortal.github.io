import { art } from '../art'
import { contact } from '../data/contact'

export default function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-heading">
      <div className="stage">
        <img className="contact-art" src={art('contact')} alt="" width="1440" height="920" loading="lazy" />
        <div className="contact-body">
          <h2 id="contact-heading">{contact.heading}</h2>
          <p className="contact-message">{contact.message}</p>
          <p className="contact-mail">
            <a className="button button-plum" href={`mailto:${contact.email}`}>
              {contact.button}
            </a>
            <a className="contact-address" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          </p>
          <ul className="contact-links">
            {contact.links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
