import { CALL, FOLD, RAISE, allInfoKeys, infoKey, legalActions, type Action, type Rng, type State } from './engine.ts'
import { STRATEGY_BASE64 } from './strategyData.ts'

export type Probs = [fold: number, call: number, raise: number]

/** null means training never reached this information set. */
export type Strategy = (key: string) => Probs | null

export function decodeStrategy(base64: string): Strategy {
  const bytes = atob(base64)
  const keys = allInfoKeys()
  if (bytes.length !== keys.length * 6) throw new Error('NashCore strategy does not match the game tree')
  const table = new Map<string, Probs | null>()
  keys.forEach((key, i) => {
    const w = [0, 1, 2].map((a) => bytes.charCodeAt(i * 6 + a * 2) | (bytes.charCodeAt(i * 6 + a * 2 + 1) << 8))
    const sum = w[0] + w[1] + w[2]
    table.set(key, sum ? [w[0] / sum, w[1] / sum, w[2] / sum] : null)
  })
  return (key) => {
    const probs = table.get(key)
    if (probs === undefined) throw new Error(`Unknown information set ${key}`)
    return probs
  }
}

export const trainedStrategy = decodeStrategy(STRATEGY_BASE64)

export interface Decision {
  key: string
  action: Action
  probs: Probs
  /** false: no trained entry, so the fixed fallback (check or call) was played. */
  trained: boolean
}

/** The same fallback the C++ play.cpp uses. */
export const FALLBACK: Probs = [0, 1, 0]

export function decide(s: State, rng: Rng, strategy: Strategy = trainedStrategy): Decision {
  const key = infoKey(s)
  const found = strategy(key)
  const probs = found ?? FALLBACK
  const legal = legalActions(s)
  let r = rng() * legal.reduce<number>((sum, a) => sum + probs[a], 0)
  let action: Action = CALL
  for (const a of [FOLD, CALL, RAISE]) {
    if (!legal.includes(a) || !probs[a]) continue
    action = a
    r -= probs[a]
    if (r < 0) break
  }
  return { key, action, probs, trained: found !== null }
}
