import { createRoot } from 'react-dom/client'
import GameDialog from './components/GameDialog'

const loadGame = () => import('./features/nashcore')

export function openGame() {
  if (document.querySelector('dialog.game')) return
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const close = () => {
    root.unmount()
    host.remove()
  }
  root.render(<GameDialog title="Play against NashCore" load={loadGame} onClose={close} />)
}
