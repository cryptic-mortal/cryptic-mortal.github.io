import type { CSSProperties } from 'react'

/** Position in the 1440px-wide art, consumed by the wide layouts as --x, --y, --w. */
export const spot = ([x, y, w]: [number, number, number]) => ({ '--x': x, '--y': y, '--w': w }) as CSSProperties
