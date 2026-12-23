import About from './components/About'
import Blog from './components/Blog'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Jump from './components/Jump'
import Nav from './components/Nav'
import Projects from './components/Projects'
import Resume from './components/Resume'
import { useActiveSection } from './hooks/useActiveSection'

const screens = { about: About, resume: Resume, projects: Projects, blog: Blog, contact: Contact }

export default function App() {
  const active = useActiveSection()
  const Screen = screens[active]
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <Nav active={active} />
      <main id="main" tabIndex={-1}>
        <Screen />
      </main>
      <Footer active={active} />
      <Jump active={active} />
    </>
  )
}
