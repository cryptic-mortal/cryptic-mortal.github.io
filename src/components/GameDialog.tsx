import { Component, lazy, Suspense, useEffect, useId, useMemo, useRef, type ReactNode } from 'react'
import type { GameLoader } from '../config'

class LoadError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <p role="alert">The game did not load. Close this and try again.</p> : this.props.children
  }
}

export default function GameDialog({ title, load, onClose }: { title: string; load: GameLoader; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useId()
  const Game = useMemo(() => lazy(load), [load])

  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement
    if (!dialog?.open) dialog?.showModal()
    return () => {
      dialog?.close()
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className="game"
      aria-labelledby={heading}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <div className="game-bar">
        <h4 id={heading}>{title}</h4>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="game-body">
        <LoadError>
          <Suspense fallback={<p role="status">Dealing the cards...</p>}>
            <Game onClose={onClose} />
          </Suspense>
        </LoadError>
      </div>
    </dialog>
  )
}
