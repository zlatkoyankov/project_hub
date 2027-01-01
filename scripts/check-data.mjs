// Warns before dated figures on the site go out of date: rates, holidays, prices, the domain.
//
//   npm run check:data                     what is due now and what comes next
//   npm run check:data -- --on=2027-07-01  the same, as of another day
//
// It never fails a build or a release: an old figure needs a person to check the source. `npm run release` runs it first.
// Where the code already knows the date (the legal interest table, the salary years, the fuel price hints) it is read
// from there, so updating the figure also clears the warning. The other dates are set here: change them after a re-check.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const DAY = 86_400_000
const root = resolve(fileURLToPath(new URL('..', import.meta.url)))

const match = (text, pattern, what) => {
  const found = [...text.matchAll(pattern)]
  if (found.length === 0) throw new Error(`check-data: cannot find ${what}; update the pattern in scripts/check-data.mjs`)
  return found
}
export const addDays = (iso, days) => new Date(Date.parse(iso) + days * DAY).toISOString().slice(0, 10)
const daysFrom = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY)

/** `until` is the last day the figure is right; the warning starts `warn` days before it. */
export function dataItems(read = (file) => readFileSync(resolve(root, file), 'utf8')) {
  const everyday = read('apps/hub/src/lib/everyday.ts')
  const calculators = read('apps/hub/src/components/MaterialCalculatorBg.astro')
  const interestLast = match(everyday, /LEGAL_INTEREST_LAST = '(\d{4}-\d\d-\d\d)'/g, 'LEGAL_INTEREST_LAST')[0][1]
  const years = match(everyday.slice(everyday.indexOf('SALARY_YEARS = {')), /^ {2}(\d{4}): \{ maxInsurable/gm, 'SALARY_YEARS')
  const salaryYear = Math.max(...years.map((m) => Number(m[1])))
  // Average fuel prices: each hint says "Средна към 7.12.2026 г."; the petrol and diesel dates count, a price is fresh for 45 days.
  const fuel = match(calculators, /name: 'price(?:Petrol|Diesel)'.*?Средна към (\d+)\.(\d+)\.(\d{4}) г\./g, 'the fuel price dates')
    .map(([, d, m, y]) => `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`).sort()[0]
  return [
    { what: 'Domain zyankov.eu', until: '2027-02-13', warn: 45, todo: 'Renew it at Bulinfo; it does not renew by itself. Then set the new date here.' },
    { what: 'Average fuel prices', until: addDays(fuel, 45), warn: 0, todo: 'New averages and dates in the fuel config of MaterialCalculatorBg.astro and the fuel article.' },
    { what: 'Electricity prices (KEVR, from 1 July 2026)', until: '2027-06-30', warn: 14, todo: 'New KEVR decision: lib/electricity.ts, EnergyCalculator.astro, the heating calculator and every article about electricity.' },
    { what: 'Legal interest', until: interestLast, warn: 21, todo: 'ECB rate on 1 January or 1 July: LEGAL_INTEREST_RATES and LEGAL_INTEREST_LAST in lib/everyday.ts.' },
    { what: 'Firewood and pellet prices (autumn 2026)', until: '2027-09-30', warn: 30, todo: 'New example prices in the firewood, heating and pellet calculators and their articles.' },
    { what: 'English daily word list (repeats after its last word)', until: '2027-11-02', warn: 60, todo: 'Append words to DAILY_WORDS_EN in apps/letterwell/src/daily.ts.' },
    { what: `Insurance cap and minimum wage ${salaryYear}`, until: `${salaryYear}-12-31`, warn: 45, todo: 'Budget for the next year: SALARY_YEARS in lib/everyday.ts, the salary and sick pay pages.' },
    { what: 'Holiday and working-day pages 2027 (BG, US, UK)', until: '2027-12-31', warn: 90, todo: 'Pages for 2028: lib/holidays.ts, lib/holidays-en.ts, lib/workmonths.ts.' },
  ]
}

/** Splits the items on a day into expired, due soon and later, each sorted by date. */
export function checkData(items, today) {
  const sorted = items.map((item) => ({ ...item, left: daysFrom(today, item.until) })).sort((a, b) => a.left - b.left)
  return {
    expired: sorted.filter((item) => item.left < 0),
    soon: sorted.filter((item) => item.left >= 0 && item.left <= item.warn),
    later: sorted.filter((item) => item.left > item.warn),
  }
}

/** Prints the result. In a release only what needs attention is shown. */
export function reportData(today, { all = true } = {}) {
  const { expired, soon, later } = checkData(dataItems(), today)
  for (const item of expired) console.log(`! OUT OF DATE since ${item.until}: ${item.what}\n    ${item.todo}`)
  for (const item of soon) console.log(`! ${item.left} days left (until ${item.until}): ${item.what}\n    ${item.todo}`)
  if (all) for (const item of later) console.log(`  ok until ${item.until}: ${item.what}`)
  if (expired.length + soon.length === 0) console.log(`✓ No dated figures to update${later[0] ? `; next: ${later[0].what}, ${later[0].until}` : ''}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const on = process.argv.slice(2).find((arg) => arg.startsWith('--on='))?.slice(5)
  if (on !== undefined && (!/^\d{4}-\d\d-\d\d$/.test(on) || Number.isNaN(Date.parse(on)))) {
    console.error('Use --on=yyyy-mm-dd.')
    process.exit(1)
  }
  reportData(on ?? new Date().toISOString().slice(0, 10))
}
