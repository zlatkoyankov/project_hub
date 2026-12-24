// Tyre sizes (/bg/kalkulator-gumi/). Plain geometry from the size on the sidewall, e.g. 205/55 R16:
// circumference = π × (R × 25.4 + 2 × (H/W ÷ 100) × W), all in mm.
// Source: Uniroyal, "Calculating the tyre size" (uniroyal-tyres.com), checked 24 December 2026. The same page says
// the circumference should not change by more than about 1.5–2.5%.
export interface TyreSize {
  /** Section width, mm. */
  width: number
  /** Sidewall height as % of the width. */
  aspect: number
  /** Rim diameter, inches. */
  rim: number
}

/** Limits from the source: up to 1.5% is a small change, over 2.5% is too much. */
export const TYRE_LIMITS = { small: 1.5, max: 2.5 } as const

export function tyreGeometry({ width, aspect, rim }: TyreSize) {
  const sidewall = (width * aspect) / 100
  const diameter = rim * 25.4 + 2 * sidewall
  const circumference = Math.PI * diameter
  return { sidewall, diameter, circumference, turnsPerKm: 1_000_000 / circumference }
}

export function compareTyres(current: TyreSize, next: TyreSize) {
  if (![current, next].every((tyre) => tyre.width > 0 && tyre.aspect > 0 && tyre.rim > 0)) return null
  const from = tyreGeometry(current)
  const to = tyreGeometry(next)
  const ratio = to.circumference / from.circumference
  const change = (ratio - 1) * 100
  const size = Math.abs(change)
  return {
    from, to, change,
    /** Real speed when a speedometer that is exact with the old tyres shows 100 km/h. */
    speedAt100: ratio * 100,
    /** How much higher (or lower) the car sits: half of the change in diameter, mm. */
    clearance: (to.diameter - from.diameter) / 2,
    verdict: size <= TYRE_LIMITS.small ? 'small' as const : size <= TYRE_LIMITS.max ? 'edge' as const : 'over' as const,
  }
}

export const TYRE_WIDTHS = Array.from({ length: 21 }, (_, index) => 135 + index * 10)
export const TYRE_ASPECTS = Array.from({ length: 12 }, (_, index) => 25 + index * 5)
export const TYRE_RIMS = Array.from({ length: 11 }, (_, index) => 12 + index)
