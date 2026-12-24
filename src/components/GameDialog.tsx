import { Component, lazy, Suspense, useEffect, useId, useMemo, useRef, type ComponentType, type ReactNode } from 'react'

type GameLoader = () => Promise<{ default: ComponentType<{ onClose: () => void }> }>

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
        <h2 id={heading}>{title}</h2>
        <button type="button" className="button quiet" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="game-body">
        <LoadError>
          <Suspense fallback={<p role="status">Loading the game...</p>}>
            <Game onClose={onClose} />
          </Suspense>
        </LoadError>
      </div>
    </dialog>
  )
}
