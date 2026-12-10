import { describe, expect, it } from 'vitest'
import { WOOD_MOISTURE, estimateFuelAmount } from './materials'

// klimaaktiv, Heizwerttabellen, Tabelle 1: heat of one stacked m³ (MWh) of hardwood by water content.
const KLIMAAKTIV_HARD = { 20: 1.975, 25: 1.856, 35: 1.616, 50: 1.257 }
// the same table for softwood and the mixed assortment
const KLIMAAKTIV_SOFT = { 20: 1.429, 25: 1.344, 35: 1.172, 50: 0.915 }
const KLIMAAKTIV_MIXED = { 20: 1.702, 25: 1.599, 35: 1.394, 50: 1.086 }

const base = {
  area: 80, insulation: 1, climate: 1, homeType: 0, heatedShare: 100,
  fuel: 'wood' as const, species: 0, efficiency: 70, price: 0, pelletKwhPerKg: 4.7, bag: 15,
}

describe('wood moisture factors', () => {
  it('are the klimaaktiv ratios to 20% water content, rounded to two decimals', () => {
    const table = [KLIMAAKTIV_HARD, KLIMAAKTIV_SOFT, KLIMAAKTIV_MIXED]
    const expected = [1, ...[25, 35, 50].map((w) => Math.round((KLIMAAKTIV_HARD[w as 25] / KLIMAAKTIV_HARD[20]) * 100) / 100)]
    expect(WOOD_MOISTURE.map((item) => item.factor)).toEqual(expected)
    expect(expected).toEqual([1, 0.94, 0.82, 0.64])
    for (const t of table) {
      for (const w of [25, 35, 50] as const) {
        const factor = WOOD_MOISTURE[[25, 35, 50].indexOf(w) + 1].factor
        expect(t[w] / t[20]).toBeCloseTo(factor, 2)
      }
    }
  })

  it('need more stacked cubic metres the wetter the wood is', () => {
    const cubes = WOOD_MOISTURE.map((_, moisture) => estimateFuelAmount({ ...base, moisture })!.stacked)
    for (let i = 1; i < cubes.length; i++) expect(cubes[i]).toBeGreaterThan(cubes[i - 1])
    // dry beech: 11 200 kWh ÷ (1900 × 1 × 0.7) = 8.42; fresh: 8.42 ÷ 0.64 = 13.16
    expect(cubes[0]).toBeCloseTo(11200 / (1900 * 0.7), 1)
    expect(cubes[3]).toBeCloseTo(11200 / (1900 * 0.64 * 0.7), 1)
  })

  it('weigh wet wood like the same dry matter plus its water (our own check, within 3%)', () => {
    // Per stacked m³ the dry matter is fixed: weight at water share w = weight at 20% × 0.8 / (1 − w).
    const water = [0.2, 0.25, 0.35, 0.5]
    const dryTonnes = estimateFuelAmount({ ...base, moisture: 0 })!
    const dryPerStacked = dryTonnes.tonnes / dryTonnes.stacked
    for (let i = 1; i < water.length; i++) {
      const wet = estimateFuelAmount({ ...base, moisture: i })!
      const perStacked = wet.tonnes / wet.stacked
      const expected = (dryPerStacked * 0.8) / (1 - water[i])
      expect(Math.abs(perStacked / expected - 1)).toBeLessThan(0.03)
    }
    // dry beech: 1900 kWh ÷ 4 kWh/kg = 475 kg per stacked m³; fresh: 475 ÷ 0.64 = 742 kg
    expect(dryPerStacked * 1000).toBeCloseTo(475, 0)
    expect((estimateFuelAmount({ ...base, moisture: 3 })!.tonnes / estimateFuelAmount({ ...base, moisture: 3 })!.stacked) * 1000).toBeCloseTo(742, 0)
  })
})
