import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { estimateFuelAmount, heatDemand, HOME_INSULATION } from './materials'
import { estimatePellets, PALLET_KG, palletText, PELLET_DEFAULTS, type PelletInput } from './pellets'

const base = { ...PELLET_DEFAULTS, price: 0, priceUnit: 'bag' as const }
const run = (input: Partial<PelletInput> & Pick<PelletInput, 'need'>) => estimatePellets({ ...base, ...input })!

describe('pellets', () => {
  it('a house of 80 m² with new windows in Sofia, by hand', () => {
    // 80 × 140 = 11 200 kWh; ÷ (4.7 × 0.85) = 2803.5 kg; ÷ 15 = 186.9 → 187 bags = 2 pallets of 70 and 47 bags
    const r = run({ need: { kwh: heatDemand({ area: 80, insulation: 1, climate: 1, homeType: 0, heatedShare: 100 }) }, price: 7 })
    expect(Math.round(r.kg)).toBe(2804)
    expect([r.bags, r.bagsPerPallet, r.fullPallets, r.looseBags]).toEqual([187, 70, 2, 47])
    expect(r.cost).toBeCloseTo(1309, 5)
    expect(r.pricePerTonne).toBeCloseTo(466.67, 2)
    expect(r.centsPerKwh).toBeCloseTo(11.68, 2)
    expect(r.kgPerDay).toBeCloseTo(18.4, 1)
    expect(r.looseM3).toBeCloseTo(4.2, 1)
  })
  it('agrees with the firewood calculator', () => {
    for (const insulation of HOME_INSULATION.keys()) {
      const home = { area: 100, insulation, climate: 1, homeType: 0, heatedShare: 100 }
      const wood = estimateFuelAmount({ ...home, fuel: 'pellets', species: 0, moisture: 0, efficiency: 85, price: 0, pelletKwhPerKg: 4.7, bag: 15 })!
      const r = run({ need: { kwh: heatDemand(home) } })
      expect(r.kg / 1000).toBeCloseTo(wood.tonnes, 9)
      expect(r.bags).toBe(wood.bags)
    }
  })
  it('turns a tonne or a pallet into bags', () => {
    expect(PALLET_KG.map((pallet) => run({ need: { amount: 1, unit: 'pallet' }, pallet }).bags)).toEqual([65, 66, 70, 72])
    expect(run({ need: { amount: 1, unit: 'tonne' } }).bags).toBe(67)
    expect(run({ need: { amount: 1, unit: 'tonne' } }).usefulKwh).toBeCloseTo(3995, 5)
    expect(run({ need: { amount: 1, unit: 'tonne' }, price: 436, priceUnit: 'tonne' }).cost).toBeCloseTo(436, 5)
    expect(run({ need: { amount: 1, unit: 'pallet' }, price: 522.9, priceUnit: 'pallet' }).pricePerTonne).toBeCloseTo(498, 5)
  })
  it('needs sensible input', () => {
    expect(estimatePellets({ ...base, need: { kwh: 0 } })).toBeNull()
    expect(estimatePellets({ ...base, efficiency: 0, need: { amount: 1, unit: 'bag' } })).toBeNull()
  })
  it('writes pallets and bags', () => {
    expect([palletText(0, 12), palletText(1, 0), palletText(1, 1), palletText(2, 47)]).toEqual(['12 торби', '1 палет', '1 палет и 1 торба', '2 палета и 47 торби'])
  })
})

describe('the pellet article', () => {
  const article = readFileSync(new URL('../content/blog/bg/kolko-peleti-za-edna-zima.md', import.meta.url), 'utf8')
  const one = (value: number) => value.toLocaleString('bg-BG', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  it('winter table', () => {
    for (const [name, area, insulation, homeType] of [
      ['Апартамент 60 м², среден етаж, нова дограма', 60, 1, 2],
      ['Къща 80 м², нова дограма', 80, 1, 0],
      ['Къща 120 м², изолирана фасада и дограма', 120, 2, 0],
      ['Къща 100 м², нова дограма', 100, 1, 0],
      ['Къща 120 м², стара, без изолация', 120, 0, 0],
    ] as const) {
      const r = run({ need: { kwh: heatDemand({ area, insulation, climate: 1, homeType, heatedShare: 100 }) }, price: 7 })
      expect(article).toContain(`| ${name} | ${one(r.kg / 1000)} | ${r.bags} | ${String(Math.round(r.cost)).replace(/\B(?=(\d{3})+$)/g, ' ')} € |`)
    }
  })
  it('kg per m² table', () => {
    HOME_INSULATION.forEach((item, insulation) => {
      const r = run({ need: { kwh: heatDemand({ area: 1, insulation, climate: 1, homeType: 0, heatedShare: 100 }) } })
      const house = run({ need: { kwh: heatDemand({ area: 100, insulation, climate: 1, homeType: 0, heatedShare: 100 }) } })
      expect(article).toContain(`| ${item.label} | ${Math.round(r.kg)} кг | ${one(house.kg / 1000)} т |`)
    })
  })
  it('price table', () => {
    for (const [label, price, priceUnit] of [['Торба 15 кг за 7,10 €', 7.1, 'bag'], ['Тон за 436 €', 436, 'tonne'], ['Палет 1050 кг за 522,90 €', 522.9, 'pallet']] as const) {
      const r = run({ need: { amount: 1, unit: 'tonne' }, price, priceUnit })
      expect(article).toContain(`| ${label} | ${Math.round(r.pricePerTonne)} € | ${one(r.centsPerKwh)} цента |`)
    }
  })
})
