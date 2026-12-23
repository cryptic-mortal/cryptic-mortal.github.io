import type { ComponentType } from 'react'

export type GameLoader = () => Promise<{ default: ComponentType<{ onClose: () => void }> }>

export const config: {
  /** Public PDF link (or './file.pdf' placed in public/). While null the button is disabled. */
  resumeUrl: string | null
  /** Shows NashCore's "Play against it" link. */
  showPlayAgainst: boolean
  /** Loads the game only when it is opened. Connect with: () => import('./features/nashcore') */
  loadNashCore: GameLoader | null
} = {
  resumeUrl: './Manthan-Bagade-Resume.pdf',
  showPlayAgainst: true,
  loadNashCore: () => import('./features/nashcore'),
}
