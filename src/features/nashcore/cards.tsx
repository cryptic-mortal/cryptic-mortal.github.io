/** Original card, chip and card-back art, drawn as inline SVG. */
import { RANKS, rankOf, type Card } from './engine.ts'

const NAMES = ['jack', 'queen', 'king']
export const cardName = (c: Card) => `${NAMES[rankOf(c)]} of ${c & 1 ? 'spades' : 'hearts'}`
export const shortCard = (c: Card) => `${RANKS[rankOf(c)]}${c & 1 ? '♠' : '♥'}`
export const rankName = (c: Card) => NAMES[rankOf(c)]

const HEART = 'M0 9C-13 0-11-10-5-10C-2-10 0-7 0-5C0-7 2-10 5-10C11-10 13 0 0 9Z'
const SPADE = 'M0-11C13-1 12 7 5 7C3 7 2 6 1 4L4 11H-4L-1 4C-2 6-3 7-5 7C-12 7-13-1 0-11Z'

/** J is a kite, Q a lotus, K a skyline crown. */
const EMBLEMS = [
  <g key="j">
    <path d="M50 38L74 66L50 100L26 66Z" fill="var(--nc-mid)" />
    <path d="M50 38L74 66H50ZM50 66V100L26 66Z" fill="var(--nc-soft)" />
    <path d="M50 38V100M26 66H74" fill="none" />
    <path d="M50 100q-10 8 0 13t-4 11" fill="none" />
  </g>,
  <g key="q">
    <path d="M50 96C20 96 16 74 18 62C34 66 46 80 50 96ZM50 96C80 96 84 74 82 62C66 66 54 80 50 96Z" fill="var(--nc-mid)" />
    <path d="M50 96C30 82 26 62 30 48C44 58 52 76 50 96ZM50 96C70 82 74 62 70 48C56 58 48 76 50 96Z" fill="var(--nc-red)" />
    <path d="M50 96C36 76 38 52 50 36C62 52 64 76 50 96Z" fill="var(--nc-red)" />
    <path d="M24 104H76" fill="none" />
  </g>,
  <g key="k">
    <path d="M20 100V60l9-10 9 10v40ZM62 100V60l9-10 9 10v40Z" fill="var(--nc-mid)" />
    <path d="M38 100V54C38 46 42 42 50 34C58 42 62 46 62 54V100Z" fill="var(--nc-red)" />
    <path d="M45 100V84q5-9 10 0v16ZM26 66h6v10h-6ZM68 66h6v10h-6Z" fill="var(--nc-soft)" />
    <path d="M16 100H84" fill="none" />
  </g>,
]

export function CardFace({ card }: { card: Card }) {
  const colour = card & 1 ? 'var(--nc-dark)' : 'var(--nc-red)'
  const corner = (
    <>
      <text x="16" y="27" textAnchor="middle" fontSize="24" fill={colour}>
        {RANKS[rankOf(card)]}
      </text>
      <path d={card & 1 ? SPADE : HEART} transform="translate(16 40) scale(.8)" fill={colour} />
    </>
  )
  return (
    <svg className="nc-card" viewBox="0 0 100 144" role="img" aria-label={cardName(card)}>
      <rect x="2" y="2" width="96" height="140" rx="9" fill="var(--nc-paper)" stroke="var(--nc-edge)" strokeWidth="4" />
      <path d="M27 122V56C27 40 38 36 50 24C62 36 73 40 73 56V122Z" fill="var(--nc-soft)" opacity=".3" />
      <g stroke="var(--nc-edge)" strokeWidth="2.5" strokeLinejoin="round" transform="translate(50 74) scale(.82) translate(-50 -72)">
        {EMBLEMS[rankOf(card)]}
      </g>
      {corner}
      <g transform="rotate(180 50 72)">{corner}</g>
    </svg>
  )
}

export function CardBack({ label }: { label: string }) {
  return (
    <svg className="nc-card" viewBox="0 0 100 144" role="img" aria-label={label}>
      <rect x="2" y="2" width="96" height="140" rx="9" fill="var(--nc-dark)" stroke="var(--nc-edge)" strokeWidth="4" />
      <rect x="9" y="9" width="82" height="126" rx="5" fill="none" stroke="var(--nc-red)" strokeWidth="3" />
      {/* A game tree: what NashCore searches. */}
      <path
        d="M50 38L30 70M50 38L70 70M30 70L20 104M30 70L40 104M70 70L60 104M70 70L80 104"
        stroke="var(--nc-paper)"
        strokeWidth="2.5"
      />
      <path d="M50 38L70 70L60 104" fill="none" stroke="var(--nc-soft)" strokeWidth="5" />
      <g fill="var(--nc-soft)" stroke="var(--nc-edge)" strokeWidth="2">
        <circle cx="50" cy="38" r="8" />
        <circle cx="30" cy="70" r="6" />
        <circle cx="70" cy="70" r="6" />
        {[20, 40, 60, 80].map((x) => (
          <circle key={x} cx={x} cy="104" r="5" />
        ))}
      </g>
    </svg>
  )
}

export function EmptySlot() {
  return (
    <svg className="nc-card" viewBox="0 0 100 144" role="img" aria-label="Public card not turned yet">
      <rect x="3" y="3" width="94" height="138" rx="9" fill="var(--nc-dark)" fillOpacity=".35" stroke="var(--nc-paper)" strokeWidth="3" strokeDasharray="9 7" />
      <path d="M50 46L72 72L50 98L28 72Z" fill="none" stroke="var(--nc-paper)" strokeWidth="3" />
    </svg>
  )
}

const CHIP_COLOURS = ['var(--nc-red)', 'var(--nc-mid)', 'var(--nc-dark)']

/** Decorative stacks, one disc per chip in stacks of ten. The number is always written beside it. */
export function Chips({ count }: { count: number }) {
  const stacks = Array.from({ length: Math.ceil(count / 10) }, (_, i) => Math.min(10, count - i * 10))
  return (
    <svg className="nc-chips" viewBox={`0 0 ${Math.max(1, stacks.length) * 30} 56`} width={Math.max(1, stacks.length) * 30} height="56" aria-hidden="true">
      {stacks.map((n, i) => (
        <g key={i} transform={`translate(${i * 30 + 2} 0)`} stroke="var(--nc-edge)" strokeWidth="1.5">
          {Array.from({ length: n }, (_, j) => (
            <g key={j} transform={`translate(0 ${45 - j * 4.4})`}>
              <path d="M0 0v4c0 8 26 8 26 0V0" fill={CHIP_COLOURS[i % 3]} />
              <ellipse cx="13" rx="13" ry="5" fill={CHIP_COLOURS[i % 3]} />
              <path d="M5 4v4M13 5v4M21 4v4" stroke="var(--nc-paper)" strokeWidth="3" />
              {j === n - 1 && <ellipse cx="13" rx="7" ry="2.5" fill="var(--nc-paper)" />}
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}
