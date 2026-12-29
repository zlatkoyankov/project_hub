import { describe, expect, it } from 'vitest'
import { compareTyres, tyreGeometry } from './tyres'

describe('tyre sizes', () => {
  it('matches the worked example of the source: 245/45 R18 is about 2 129 mm', () => {
    expect(Math.round(tyreGeometry({ width: 245, aspect: 45, rim: 18 }).circumference)).toBe(2129)
  })
  it('205/55 R16 to 225/45 R17, by hand', () => {
    // 16 × 25.4 + 2 × 112.75 = 631.9 mm; 17 × 25.4 + 2 × 101.25 = 634.3 mm
    const r = compareTyres({ width: 205, aspect: 55, rim: 16 }, { width: 225, aspect: 45, rim: 17 })!
    expect(r.from.diameter).toBeCloseTo(631.9, 5)
    expect(r.to.diameter).toBeCloseTo(634.3, 5)
    expect(r.change).toBeCloseTo(0.38, 2)
    expect(r.speedAt100).toBeCloseTo(100.38, 2)
    expect(r.clearance).toBeCloseTo(1.2, 5)
    expect(r.verdict).toBe('small')
  })
  it('sorts the change by the limits in the source', () => {
    const from = { width: 205, aspect: 55, rim: 16 }
    expect(compareTyres(from, { width: 195, aspect: 55, rim: 16 })!.verdict).toBe('edge') // −1.74%
    expect(compareTyres(from, { width: 205, aspect: 60, rim: 16 })!.verdict).toBe('over') // +3.24%
    expect(compareTyres(from, { width: 0, aspect: 60, rim: 16 })).toBeNull()
  })
})
