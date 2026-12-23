/** A sitting at the table: hands, seats and score. Pure; all randomness arrives in the events. */
import { decide, type Decision, type Strategy } from './bot.ts'
import { costOf, deal, outcome, step, toCall, type Action, type Rng, type Seat, type State } from './engine.ts'

export interface Move {
  seat: Seat
  action: Action
  cost: number
  toCall: number
  round: 0 | 1
  /** True for the first bet of a round that had none (only possible after the public card). */
  opening: boolean
}

export interface BotSpot extends Decision {
  move: Move
  /** State the bot was looking at. */
  before: State
}

export interface Session {
  hand: number
  you: Seat
  state: State
  moves: Move[]
  spots: BotSpot[]
  /** Your net chips over finished hands. NashCore's is the negative. */
  score: number
  /** Times this sitting that NashCore had no trained entry. */
  untrained: number
}

export type Event = { type: 'act'; action: Action; decision?: Decision } | { type: 'next'; state: State }

export const newSession = (rng: Rng): Session => ({
  hand: 1,
  you: 0,
  state: deal(rng),
  moves: [],
  spots: [],
  score: 0,
  untrained: 0,
})

export const botDecision = (s: Session, rng: Rng, strategy?: Strategy) => decide(s.state, rng, strategy)

export function reduce(s: Session, e: Event): Session {
  if (e.type === 'next') {
    if (!s.state.terminal) return s
    // Seats swap every hand, so you and NashCore take turns acting first.
    return { ...s, hand: s.hand + 1, you: (1 - s.you) as Seat, state: e.state, moves: [], spots: [] }
  }
  const before = s.state
  // Ignore stale events, such as a second click after the turn has passed.
  if (before.terminal || (before.player !== s.you) !== Boolean(e.decision)) return s
  const move: Move = {
    seat: before.player,
    action: e.action,
    cost: costOf(before, e.action),
    toCall: toCall(before),
    round: before.round,
    opening: before.round === 1 && before.raises === 0,
  }
  const state = step(before, e.action)
  return {
    ...s,
    state,
    moves: [...s.moves, move],
    spots: e.decision ? [...s.spots, { ...e.decision, move, before }] : s.spots,
    untrained: s.untrained + (e.decision && !e.decision.trained ? 1 : 0),
    score: state.terminal ? s.score + outcome(state).net[s.you] : s.score,
  }
}
