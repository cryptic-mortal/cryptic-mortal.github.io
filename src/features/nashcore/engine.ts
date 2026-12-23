/**
 * NashCore's Leduc variant, ported from the C++ solver (game_kernel.cpp, evaluator.hpp,
 * info_set.hpp). Pure: no UI, no hidden randomness. Change nothing here without
 * re-running design/nashcore/verify.mjs, because the trained strategy depends on it.
 */

export type Rank = 0 | 1 | 2 // J, Q, K
export type Card = number // (rank << 1) | suit, 0..5
export type Action = 0 | 1 | 2
export type Seat = 0 | 1
export type Rng = () => number // uniform in [0, 1)

export const FOLD: Action = 0
export const CALL: Action = 1
export const RAISE: Action = 2
export const RANKS = ['J', 'Q', 'K'] as const
export const MAX_RAISES = 4
/** Seat 0 posts 1, seat 1 posts 2. Seat 0 acts first in both rounds. */
export const BLINDS = [1, 2] as const
/** First raise size in each round; it doubles after every raise. */
export const FIRST_RAISE = [1, 2] as const

export interface State {
  cards: readonly [Card, Card]
  publicCard: Card
  round: 0 | 1
  player: Seat
  pot: number
  /** Chips put in during the current round. */
  committed: readonly [number, number]
  betSize: number
  raises: number
  actions: number
  /** f, c, r for both rounds with no separator, as the solver keys it. */
  history: string
  terminal: boolean
  folded: Seat | null
}

export const rankOf = (card: Card) => (card >> 1) as Rank

export function initialState(cards: readonly [Card, Card], publicCard: Card): State {
  return {
    cards,
    publicCard,
    round: 0,
    player: 0,
    pot: BLINDS[0] + BLINDS[1],
    committed: [BLINDS[0], BLINDS[1]],
    betSize: FIRST_RAISE[0],
    raises: 0,
    actions: 0,
    history: '',
    terminal: false,
    folded: null,
  }
}

export function deal(rng: Rng): State {
  const deck = [0, 1, 2, 3, 4, 5]
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return initialState([deck[0], deck[1]], deck[2])
}

/** Folding is always allowed, even when checking is free: the solver's tree includes it. */
export function legalActions(s: State): Action[] {
  if (s.terminal) return []
  return s.raises < MAX_RAISES ? [FOLD, CALL, RAISE] : [FOLD, CALL]
}

export const toCall = (s: State) => s.committed[1 - s.player] - s.committed[s.player]

/** Chips the player to act must put in for this action. */
export const costOf = (s: State, a: Action) => (a === FOLD ? 0 : toCall(s) + (a === RAISE ? s.betSize : 0))

export function step(s: State, a: Action): State {
  if (!legalActions(s).includes(a)) throw new Error(`Illegal action ${a} after "${s.history}"`)
  const me = s.player
  const history = s.history + 'fcr'[a]
  const actions = s.actions + 1
  if (a === FOLD) return { ...s, history, actions, terminal: true, folded: me }

  const cost = costOf(s, a)
  const committed: [number, number] = [s.committed[0], s.committed[1]]
  committed[me] += cost
  const next: State = {
    ...s,
    history,
    actions,
    committed,
    pot: s.pot + cost,
    betSize: a === RAISE ? s.betSize * 2 : s.betSize,
    raises: a === RAISE ? s.raises + 1 : s.raises,
  }
  if (committed[0] === committed[1] && actions >= 2) {
    if (s.round === 1) return { ...next, terminal: true }
    return { ...next, round: 1, player: 0, committed: [0, 0], betSize: FIRST_RAISE[1], raises: 0, actions: 0 }
  }
  return { ...next, player: (1 - me) as Seat }
}

/** Total chips each seat has put into the pot. */
export function invested(s: State): [number, number] {
  const earlier = (s.pot - s.committed[0] - s.committed[1]) / 2
  return [earlier + s.committed[0], earlier + s.committed[1]]
}

export type Ending = 'fold' | 'pair' | 'high' | 'split'

export interface Outcome {
  winner: Seat | null
  ending: Ending
  /** Net chips for each seat; always sums to zero. */
  net: [number, number]
}

export function outcome(s: State): Outcome {
  if (!s.terminal) throw new Error('Hand is not over')
  const paid = invested(s)
  let winner: Seat | null = null
  let ending: Ending = 'fold'
  if (s.folded !== null) winner = (1 - s.folded) as Seat
  else {
    const pub = rankOf(s.publicCard)
    const score = (c: Card) => rankOf(c) + (rankOf(c) === pub ? 10 : 0)
    const [a, b] = [score(s.cards[0]), score(s.cards[1])]
    if (a === b) ending = 'split'
    else {
      winner = a > b ? 0 : 1
      ending = Math.max(a, b) >= 10 ? 'pair' : 'high'
    }
  }
  const net: [number, number] =
    winner === null
      ? [s.pot / 2 - paid[0], s.pot / 2 - paid[1]]
      : winner === 0
        ? [s.pot - paid[0], -paid[1]]
        : [-paid[0], s.pot - paid[1]]
  return { winner, ending, net }
}

/** "Q:*:cr" before the public card, "Q:K:ccr" after. Only what the player to act can see. */
export function infoKey(s: State): string {
  const pub = s.round ? RANKS[rankOf(s.publicCard)] : '*'
  return `${RANKS[rankOf(s.cards[s.player])]}:${pub}:${s.history}`
}

/** Every information set in the game, in the order strategy.dat stores them. */
export function allInfoKeys(): string[] {
  const keys = new Set<string>()
  const walk = (s: State) => {
    if (s.terminal) return
    keys.add(infoKey(s))
    for (const a of legalActions(s)) {
      const next = step(s, a)
      if (next.round === s.round) walk(next)
      else for (const pub of [0, 2, 4]) walk({ ...next, publicCard: pub })
    }
  }
  for (const card of [0, 2, 4]) walk(initialState([card, card], 0))
  return [...keys].sort()
}
