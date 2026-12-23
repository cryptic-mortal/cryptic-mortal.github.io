import { contact } from '../data/contact'
import { sections, siteName, type SectionId } from '../data/site'

export default function Footer({ active }: { active: SectionId }) {
  return (
    <footer className="footer" data-universe={active}>
      <div className="footer-inner">
        <div className="footer-about">
          <p className="footer-name">{siteName}</p>
          <p>{contact.footerNote}</p>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </div>
        <nav aria-label="Footer">
          <h2>Explore</h2>
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? 'page' : undefined}
                  onClick={() => active === s.id && window.scrollTo({ top: 0 })}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Find me</h2>
          <ul>
            {contact.links.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="footer-end">
        © {new Date().getFullYear()} {contact.footer}
      </p>
    </footer>
  )
}
