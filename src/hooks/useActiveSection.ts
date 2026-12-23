import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { sections, type SectionId } from '../data/site'

const fromHash = (): SectionId => sections.find((s) => `#${s.id}` === window.location.hash)?.id ?? 'about'

/** The address (#resume, #projects...) decides which screen shows, so Back, Forward and shared links work. */
export function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>(fromHash)
  const first = useRef(true)

  useEffect(() => {
    const update = () => setActive(fromHash())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (first.current) {
      first.current = false
      return
    }
    // Keyboard and screen reader users continue from the new screen.
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [active])

  return active
}
