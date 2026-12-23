import { useEffect, useReducer, useRef, useState } from 'react'
import { CardBack, CardFace, Chips, EmptySlot, cardName, rankName, shortCard } from './cards.tsx'
import {
  CALL, FOLD, RAISE, costOf, deal, invested, legalActions, outcome, toCall,
  type Action, type Outcome, type Rng, type Seat,
} from './engine.ts'
import { botDecision, newSession, reduce, type BotSpot, type Move, type Session } from './session.ts'
import './nashcore.css'

const BOT_PAUSE_MS = 900
const chips = (n: number) => `${n} chip${n === 1 ? '' : 's'}`
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')

function describe(move: Move, you: Seat): string {
  const mine = move.seat === you
  const who = mine ? 'You' : 'NashCore'
  const s = mine ? '' : 's'
  if (move.action === FOLD) return `${who} fold${s}.`
  if (move.action === CALL) return move.cost ? `${who} call${s} ${move.cost}.` : `${who} check${s}.`
  if (move.opening) return `${who} bet${s} ${move.cost}.`
  return `${who} raise${s}, putting in ${move.cost}.`
}

function headline(result: Outcome, you: Seat) {
  if (result.winner === null) return 'Split pot'
  return result.winner === you ? `You win ${chips(result.net[you])}` : `NashCore wins ${chips(-result.net[you])}`
}

function reason({ state, you }: Session, result: Outcome) {
  const yours = state.cards[you]
  const theirs = state.cards[1 - you]
  if (result.ending === 'fold') return state.folded === you ? 'You folded.' : 'NashCore folded.'
  if (result.ending === 'split') return `You both hold a ${rankName(yours)}.`
  const won = result.winner === you
  const [best, other] = won ? [yours, theirs] : [theirs, yours]
  const whose = won ? 'Your' : "NashCore's"
  return result.ending === 'pair'
    ? `${whose} pair of ${rankName(best)}s beats a ${rankName(other)}.`
    : `${whose} ${rankName(best)} beats a ${rankName(other)}. Nobody paired the public card.`
}

function announcement(session: Session): string {
  const { state, moves, you, hand } = session
  const last = moves[moves.length - 1]
  const parts: string[] = []
  if (last) parts.push(describe(last, you))
  else parts.push(`Hand ${hand}. You hold the ${cardName(state.cards[you])}. You post ${you + 1}, NashCore posts ${2 - you}.`)
  if (state.terminal) {
    const result = outcome(state)
    parts.push(`NashCore shows the ${cardName(state.cards[1 - you])}. ${headline(result, you)}. ${reason(session, result)}`)
  } else {
    if (last && state.round === 1 && last.round === 0) parts.push(`Public card: ${cardName(state.publicCard)}.`)
    if (state.player !== you) parts.push('NashCore is thinking.')
    else parts.push(toCall(state) ? `Your turn: ${toCall(state)} to call.` : 'Your turn.')
  }
  return parts.join(' ')
}

function actionLabel(session: Session, a: Action) {
  const { state } = session
  if (a === FOLD) return 'Fold'
  if (a === CALL) return toCall(state) ? `Call ${toCall(state)}` : 'Check'
  if (state.round === 1 && state.raises === 0) return `Bet ${costOf(state, a)}`
  return `Raise, pay ${costOf(state, a)}`
}

const percent = (p: number) => (p === 0 ? '0%' : p < 0.005 ? 'under 1%' : p > 0.995 && p < 1 ? 'over 99%' : `${Math.round(p * 100)}%`)

function Thought({ spot, you }: { spot: BotSpot; you: Seat }) {
  const { before, move, probs, action, trained } = spot
  const names = [
    'Fold',
    move.toCall ? 'Call' : 'Check',
    move.opening ? 'Bet' : 'Raise',
  ]
  const facing = move.toCall ? `facing ${move.toCall} to call` : 'free to check'
  return (
    <li className="nc-thought">
      <p className="nc-thought-head">
        <strong>{before.round ? 'After the public card' : 'Before the public card'}</strong>, {facing}. It held{' '}
        {shortCard(before.cards[1 - you])}
        {before.round ? ` with ${shortCard(before.publicCard)} on the table` : ''}.
      </p>
      {trained ? (
        <ul>
          {legalActions(before).map((a) => (
            <li key={a} className={a === action ? 'nc-chosen' : undefined}>
              <span className="nc-bar-label">{names[a]}</span>
              <span className="nc-bar" aria-hidden="true">
                <span style={{ width: `${probs[a] * 100}%` }} />
              </span>
              <span className="nc-bar-value">{percent(probs[a])}</span>
              <span className="nc-bar-played">{a === action ? 'played' : ''}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          Training never reached this spot, so there are no probabilities to show. NashCore used its fixed rule:{' '}
          {move.toCall ? 'call' : 'check'}.
        </p>
      )}
    </li>
  )
}

function Player({ name, session, seat }: { name: string; session: Session; seat: Seat }) {
  const { state, you, moves } = session
  const mine = seat === you
  const last = [...moves].reverse().find((m) => m.seat === seat && (state.terminal || m.round === state.round))
  const turn = !state.terminal && state.player === seat
  return (
    <div className={`nc-player ${mine ? 'nc-you' : 'nc-bot'}`} data-turn={turn || undefined}>
      {mine || state.terminal ? <CardFace key={`${session.hand}`} card={state.cards[seat]} /> : <CardBack label="NashCore's card, face down" />}
      <div className="nc-player-info">
        <p className="nc-name">{name}</p>
        <p>{chips(invested(state)[seat])} in</p>
        <p className="nc-said">{last ? describe(last, you).replace(/\.$/, '') : turn ? 'To act' : `Posted ${seat + 1}`}</p>
      </div>
    </div>
  )
}

export default function NashCoreGame({ onClose, rng = Math.random }: { onClose: () => void; rng?: Rng }) {
  const [session, dispatch] = useReducer(reduce, rng, newSession)
  const [thinking, setThinking] = useState(false)
  const { state, you, moves, spots, score, hand, untrained } = session
  const over = state.terminal
  const yourTurn = !over && state.player === you
  const result = over ? outcome(state) : null
  const controls = useRef<HTMLDivElement>(null)
  const handOver = useRef(false)

  useEffect(() => {
    if (over || yourTurn) return
    const timer = setTimeout(() => {
      const decision = botDecision(session, rng)
      dispatch({ type: 'act', action: decision.action, decision })
    }, BOT_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [session, over, yourTurn, rng])

  // The buttons are replaced when a hand starts or ends; keep keyboard focus with them.
  useEffect(() => {
    if (handOver.current === over) return
    handOver.current = over
    controls.current?.querySelector('button')?.focus()
  }, [over])

  const nextHand = () => {
    setThinking(false)
    dispatch({ type: 'next', state: deal(rng) })
  }

  return (
    <div className="nc">
      <dl className="nc-score">
        <div>
          <dt>You</dt>
          <dd>{signed(score)}</dd>
        </div>
        <div>
          <dt>NashCore</dt>
          <dd>{signed(-score)}</dd>
        </div>
        <div>
          <dt>Hand</dt>
          <dd>{hand}</dd>
        </div>
      </dl>

      <div className="nc-table">
        <Player name="NashCore" session={session} seat={(1 - you) as Seat} />
        <div className="nc-middle">
          {state.round === 1 ? <CardFace card={state.publicCard} /> : <EmptySlot />}
          <div className="nc-pot">
            <Chips count={state.pot} />
            <p>
              Pot <strong>{state.pot}</strong>
            </p>
            <p className="nc-round">{state.round ? 'Public card' : 'First round'}</p>
          </div>
        </div>
        <Player name="You" session={session} seat={you} />
      </div>

      <p className="nc-status" role="status" data-result={result ? (result.net[you] > 0 ? 'won' : result.net[you] < 0 ? 'lost' : 'split') : undefined}>
        {announcement(session)}
      </p>

      <div className="nc-actions" ref={controls} role="group" aria-label={over ? 'Hand over' : 'Your move'}>
        {over ? (
          <>
            <button type="button" className="nc-primary" onClick={nextHand}>
              Deal next hand
            </button>
            <button type="button" aria-expanded={thinking} onClick={() => setThinking(!thinking)}>
              See what NashCore was thinking
            </button>
          </>
        ) : (
          // aria-disabled rather than disabled, so focus is not lost while NashCore acts.
          ([FOLD, CALL, RAISE] as const).map((a) => {
            const can = yourTurn && legalActions(state).includes(a)
            return (
              <button
                key={a}
                type="button"
                className={a === CALL ? 'nc-primary' : undefined}
                aria-disabled={!can}
                onClick={() => can && dispatch({ type: 'act', action: a })}
              >
                {a === RAISE && !legalActions(state).includes(RAISE) ? 'No more raises' : actionLabel(session, a)}
              </button>
            )
          })
        )}
      </div>

      {over && thinking && (
        <div className="nc-thinking">
          <h5>What NashCore was thinking</h5>
          {spots.length ? (
            <>
              <p>How often its trained strategy takes each action in the spots it faced. It picks at random in these proportions.</p>
              <ol>
                {spots.map((spot, i) => (
                  <Thought key={i} spot={spot} you={you} />
                ))}
              </ol>
            </>
          ) : (
            <p>NashCore never had to decide anything this hand.</p>
          )}
          {untrained > 0 && <p>Untrained spots met since you sat down: {untrained}.</p>}
        </div>
      )}

      {moves.length > 0 && (
        <div className="nc-log">
          <h5>This hand</h5>
          <ol>
            {moves.map((m, i) => (
              <li key={i}>
                {m.round === 1 && moves[i - 1]?.round === 0 && <span className="nc-log-turn">Public card {shortCard(state.publicCard)}. </span>}
                {describe(m, you)}
              </li>
            ))}
          </ol>
        </div>
      )}

      <details className="nc-rules">
        <summary>Rules: this is Leduc, a small simplified poker game</summary>
        <ul>
          <li>Six cards: two jacks, two queens, two kings. You each get one, face down.</li>
          <li>One player posts 1 chip and the other 2. You swap every hand. Whoever posted 1 acts first in both rounds.</li>
          <li>After the first betting round, one public card is turned and there is a second round.</li>
          <li>Raises double each time: 1, 2, 4, 8 in the first round and 2, 4, 8, 16 in the second. Four raises a round at most.</li>
          <li>You may fold at any time. Matching the public card (a pair) wins; otherwise the higher card does. Equal cards split the pot.</li>
        </ul>
        <p>NashCore plays a strategy it learned by playing itself. It sees only its own card, the public card and the betting.</p>
      </details>

      <button type="button" className="nc-leave" onClick={onClose}>
        Leave the table
      </button>
    </div>
  )
}
