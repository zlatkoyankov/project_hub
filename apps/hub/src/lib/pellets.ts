// Wood pellets (/bg/kalkulator-peleti/): tonnes, bags and pallets for a winter, and the price per tonne and per kWh.
// The heat demand and the energy per kg are the same as in the firewood and heating calculators (lib/materials.ts).
import { FUEL } from './materials'

/** kg of pellets on a pallet, as sold in Bulgaria: 990, 1050 and 1080 in the peletivarna.eu price list (1 January 2027);
 *  975 (65 bags of 15 kg) is a common size abroad (kotly.com.pl, Stelmet). */
export const PALLET_KG = [975, 990, 1050, 1080] as const

/** m³ of loose pellets per tonne: ENplus GD 3001:2023, 5.2.1 (1.5 = reciprocal of a bulk density of 650–670 kg/m³). */
export const LOOSE_M3_PER_TONNE = 1.5

/** Days in an average month, for the daily average. */
const DAYS_PER_MONTH = 365 / 12

export type PelletUnit = 'bag' | 'pallet' | 'tonne'

export interface PelletInput {
  /** What is being counted: useful heat for the season in kWh, or an amount that is already known. */
  need: { kwh: number } | { amount: number; unit: PelletUnit }
  /** kg */
  bag: number
  /** kg */
  pallet: number
  kwhPerKg: number
  /** % */
  efficiency: number
  /** €; 0 when not given */
  price: number
  priceUnit: PelletUnit
  months?: number
}

export interface PelletEstimate {
  kg: number
  /** whole bags */
  bags: number
  bagsPerPallet: number
  fullPallets: number
  /** bags on top of the full pallets */
  looseBags: number
  usefulKwh: number
  kgPerDay: number
  looseM3: number
  /** €, for the whole bags of a winter or for exactly the amount entered; 0 without a price */
  cost: number
  pricePerTonne: number
  /** euro cents per kWh of useful heat */
  centsPerKwh: number
}

const kgOf = (unit: PelletUnit, bag: number, pallet: number) => (unit === 'bag' ? bag : unit === 'pallet' ? pallet : 1000)

export function estimatePellets(input: PelletInput): PelletEstimate | null {
  const { bag, pallet, kwhPerKg, price, need } = input
  const efficiency = Math.min(100, input.efficiency) / 100
  if (!(bag > 0 && pallet >= bag && kwhPerKg > 0 && efficiency > 0)) return null
  const useful = kwhPerKg * efficiency
  const kg = 'kwh' in need ? need.kwh / useful : need.amount * kgOf(need.unit, bag, pallet)
  if (!(kg > 0)) return null
  const bags = Math.ceil(kg / bag - 1e-6)
  const bagsPerPallet = Math.max(1, Math.round(pallet / bag))
  const perKg = price > 0 ? price / kgOf(input.priceUnit, bag, pallet) : 0
  const months = input.months && input.months > 0 ? input.months : 5
  return {
    kg, bags, bagsPerPallet,
    fullPallets: Math.floor(bags / bagsPerPallet),
    looseBags: bags % bagsPerPallet,
    usefulKwh: kg * useful,
    kgPerDay: kg / (months * DAYS_PER_MONTH),
    looseM3: (kg / 1000) * LOOSE_M3_PER_TONNE,
    cost: ('kwh' in need ? bags * bag : kg) * perKg,
    pricePerTonne: perKg * 1000,
    centsPerKwh: (perKg / useful) * 100,
  }
}

export const PELLET_DEFAULTS = { bag: 15, pallet: 1050, kwhPerKg: FUEL.pelletKwhPerKg, efficiency: FUEL.pelletEfficiency * 100 } as const

/** "2 палета и 47 торби", "1 палет", "12 торби". */
export function palletText(full: number, loose: number): string {
  const pallets = full === 1 ? '1 палет' : `${full} палета`
  const bags = loose === 1 ? '1 торба' : `${loose} торби`
  if (full === 0) return bags
  return loose === 0 ? pallets : `${pallets} и ${bags}`
}
