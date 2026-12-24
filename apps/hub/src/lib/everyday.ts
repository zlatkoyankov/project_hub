// Everyday sums for the Bulgarian pages: percentages, VAT, leva and euro, dates and loan payments.

/** Fixed conversion rate set by the Council of the EU on 8 July 2025: 1 euro = 1.95583 leva. */
export const BGN_PER_EUR = 1.95583

/** VAT rates under the Bulgarian VAT Act (ЗДДС), art. 66: standard 20%, reduced 9% (for example hotel stays), 0%. */
export const VAT_RATES = [20, 9, 0] as const

export type PercentMode = 'of' | 'share' | 'change' | 'add'

export interface PercentResult {
  value: number
  /** The other figure worth showing, e.g. the difference in a change. */
  extra?: number
}

/** of: a% of b · share: a is what % of b · change: % change from a to b · add: b plus/minus a%.
 *  Sources (checked 15 Nov 2026): mathsisfun.com/percentage.html and /numbers/percentage-change.html; Eurostat glossary
 *  "Percentage change" ([(later ÷ earlier) − 1] × 100). The add mode is our own use of the same formula. */
export function percent(mode: PercentMode, a: number, b: number): PercentResult | null {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null
  if (mode === 'of') return { value: (a / 100) * b }
  if (mode === 'share') return b === 0 ? null : { value: (a / b) * 100 }
  if (mode === 'change') return a === 0 ? null : { value: ((b - a) / a) * 100, extra: b - a }
  return { value: b * (1 + a / 100), extra: (b * a) / 100 }
}

export interface VatResult {
  net: number
  vat: number
  gross: number
}

/** add: the amount is without VAT · remove: the amount already includes VAT. */
export function vat(amount: number, rate: number, mode: 'add' | 'remove'): VatResult | null {
  if (!(amount >= 0) || !(rate >= 0)) return null
  const net = mode === 'add' ? amount : amount / (1 + rate / 100)
  const gross = mode === 'add' ? amount * (1 + rate / 100) : amount
  return { net, vat: gross - net, gross }
}

/** Leva to euro or back at the fixed rate, unrounded (round to cents for display). */
export function convertEuro(amount: number, direction: 'toEur' | 'toBgn'): number | null {
  if (!(amount >= 0)) return null
  return direction === 'toEur' ? amount / BGN_PER_EUR : amount * BGN_PER_EUR
}

const DAY = 86_400_000
/** Parse yyyy-mm-dd as a calendar date (UTC, so daylight saving never shifts a day). */
export const parseDate = (value: string): number | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return Number.isNaN(time) ? null : time
}

export interface DateSpan {
  days: number
  weekdays: number
  weeks: number
  restDays: number
}

// Day counting is our own convention (the start day counts, the end day does not). Dates are written as ISO 8601 YYYY-MM-DD.
// Official days off come from the Labour Code art. 154 (see lib/holidays.ts); US/UK calendars from lib/holidays-en.ts.
/** Days from one date to another (the end date not counted, like "in 10 days"), and how many are Monday–Friday. */
export function daysBetween(from: string, to: string): DateSpan | null {
  const start = parseDate(from)
  const end = parseDate(to)
  if (start === null || end === null) return null
  const sign = end >= start ? 1 : -1
  const days = Math.round((end - start) / DAY)
  let weekdays = 0
  for (let index = 0; index < Math.abs(days); index += 1) {
    const day = new Date(start + sign * index * DAY).getUTCDay()
    if (day !== 0 && day !== 6) weekdays += 1
  }
  return { days, weekdays: sign * weekdays, weeks: Math.trunc(days / 7), restDays: days % 7 }
}

/** The date a number of days after (or before, if negative) a date, as yyyy-mm-dd. */
export function addDays(from: string, days: number): string | null {
  const start = parseDate(from)
  if (start === null || !Number.isFinite(days)) return null
  return new Date(start + Math.round(days) * DAY).toISOString().slice(0, 10)
}

/** Loan sizes that people search for, the terms and the rate used in the examples table on the loan page. The 7% is
 *  our own example (the page's headline example), not a market rate: lenders' rates differ, so the table links
 *  every amount to the calculator to enter the real one. */
export const LOAN_EXAMPLES = { amounts: [10000, 15000, 20000, 25000, 30000, 32000, 33000, 35000, 40000, 50000, 100000], years: [3, 5, 7], rate: 7 }

export interface LoanResult {
  payment: number
  total: number
  interest: number
  months: number
}

/** Equal monthly payments (annuity) for a fixed annual rate: P · r / (1 − (1 + r)^−n), r = rate / 12. */
export function loanPayment(principal: number, annualRate: number, months: number): LoanResult | null {
  const n = Math.round(months)
  if (!(principal > 0) || !(n > 0) || !(annualRate >= 0)) return null
  const r = annualRate / 100 / 12
  const payment = r === 0 ? principal / n : (principal * r) / (1 - (1 + r) ** -n)
  return { payment, total: payment * n, interest: payment * n - principal, months: n }
}

// Salary under a labour contract, 3rd work category, from 1 August 2026 (ЗБДОО 2026, ДВ бр. 68 от 28.07.2026;
// rates unchanged from 1 January 2026). Table: kik-info.com/spravochnik/osigurovki-i-danaci/7354f89bb31b1bf4ab99aaa7d008b2db
/** Employee's share in percent of the insurable income. Born after 1959: pension 6.58 + ДЗПО 2.20;
 *  born before 1960: pension 8.78 and no ДЗПО. Total 13.78% either way. */
export const SALARY_EMPLOYEE = {
  after1959: { pension: 6.58, sickness: 1.4, unemployment: 0.4, supplementary: 2.2, health: 3.2 },
  before1960: { pension: 8.78, sickness: 1.4, unemployment: 0.4, supplementary: 0, health: 3.2 },
}
/** Employer's share: pension 8.22 + ДЗПО 2.80 (or 11.02 and no ДЗПО), ОЗМ 2.10, unemployment 0.60, health 4.80 = 18.52%.
 *  ТЗПБ (work accidents) is added on top: 0.4–1.1% by economic activity. */
export const SALARY_EMPLOYER = {
  after1959: { pension: 8.22, sickness: 2.1, unemployment: 0.6, supplementary: 2.8, health: 4.8 },
  before1960: { pension: 11.02, sickness: 2.1, unemployment: 0.6, supplementary: 0, health: 4.8 },
}
/** What changes from year to year; the contribution rates above are the same in 2026 and 2027.
 *  2026: maximum insurable income from 1 August (ЗБДОО 2026, ДВ бр. 68/2026); minimum wage ПМС № 243 от 13.11.2025.
 *  2027: maximum insurable income 2 400 € (ЗБДОО 2027, ДВ бр. 115 от 22.12.2026);
 *        minimum wage 660 € (ПМС № 235 от 29.10.2026, ДВ бр. 100 от 3.11.2026). Checked 24 December 2026. */
export const SALARY_YEARS = {
  2027: { maxInsurable: 2400, minWage: 660 },
  2026: { maxInsurable: 2300, minWage: 620.2 },
} as const
export type SalaryYear = keyof typeof SALARY_YEARS
export const SALARY_YEAR: SalaryYear = 2027
/** Maximum insurable income for a month (yyyy-mm): 2 111.64 € (4 130 лв.) until July 2026, then the yearly values. */
export function maxInsurableIn(month: string): number {
  if (month >= '2027-01') return SALARY_YEARS[2027].maxInsurable
  return month >= '2026-08' ? SALARY_YEARS[2026].maxInsurable : 2111.64
}
/** Flat personal income tax on employment income (ЗДДФЛ, art. 48). */
export const INCOME_TAX = 10

export type BirthGroup = keyof typeof SALARY_EMPLOYEE

export interface SalaryResult {
  gross: number
  insurable: number
  employee: { pension: number; sickness: number; unemployment: number; supplementary: number; health: number; total: number }
  taxBase: number
  tax: number
  net: number
  employer: { pension: number; sickness: number; unemployment: number; supplementary: number; health: number; accident: number; total: number }
  cost: number
}

const cents = (value: number) => Math.round(value * 100) / 100

/** Net pay and employer cost for a monthly gross salary. Each contribution is rounded to cents, as on a pay slip. */
export function salaryFromGross(gross: number, born: BirthGroup = 'after1959', accidentRate = 0.4, maxInsurable: number = SALARY_YEARS[SALARY_YEAR].maxInsurable): SalaryResult | null {
  if (!(gross > 0)) return null
  const g = cents(gross)
  const insurable = Math.min(g, maxInsurable)
  const share = (rates: Record<string, number>) => Object.fromEntries(Object.entries(rates).map(([key, rate]) => [key, cents((insurable * rate) / 100)]))
  const own = share(SALARY_EMPLOYEE[born]) as Omit<SalaryResult['employee'], 'total'>
  const ownTotal = cents(own.pension + own.sickness + own.unemployment + own.supplementary + own.health)
  const taxBase = cents(g - ownTotal)
  const tax = cents((taxBase * INCOME_TAX) / 100)
  const theirs = share(SALARY_EMPLOYER[born]) as Omit<SalaryResult['employer'], 'total' | 'accident'>
  const accident = cents((insurable * accidentRate) / 100)
  const theirTotal = cents(theirs.pension + theirs.sickness + theirs.unemployment + theirs.supplementary + theirs.health + accident)
  return {
    gross: g, insurable,
    employee: { ...own, total: ownTotal },
    taxBase, tax, net: cents(taxBase - tax),
    employer: { ...theirs, accident, total: theirTotal },
    cost: cents(g + theirTotal),
  }
}

/** The gross salary that gives a net amount: solve the formula, then step by cents so the rounded net matches. */
export function salaryFromNet(net: number, born: BirthGroup = 'after1959', accidentRate = 0.4, maxInsurable: number = SALARY_YEARS[SALARY_YEAR].maxInsurable): SalaryResult | null {
  if (!(net > 0)) return null
  const keep = (100 - INCOME_TAX) / 100
  const ownRate = 0.1378
  // Below the cap: net = gross · (1 − 0.1378) · 0.9; above it the contributions are fixed at 0.1378 · cap.
  let gross = net / ((1 - ownRate) * keep)
  if (gross > maxInsurable) gross = net / keep + ownRate * maxInsurable
  gross = cents(gross)
  for (let step = 0; step < 20; step += 1) {
    const result = salaryFromGross(gross, born, accidentRate, maxInsurable)!
    const diff = cents(net - result.net)
    if (diff === 0) return result
    gross = cents(gross + (diff > 0 ? 0.01 : -0.01))
  }
  return salaryFromGross(gross, born, accidentRate, maxInsurable)
}

export interface ScheduleRow {
  /** Month number, or year number in a yearly summary. */
  period: number
  payment: number
  interest: number
  principal: number
  balance: number
}

export interface LoanSchedule {
  months: ScheduleRow[]
  years: ScheduleRow[]
  totalInterest: number
  /** Months until the loan is paid off (fewer than the term with an extra payment). */
  paidOffIn: number
}

/** Month-by-month repayment plan of an equal-payment loan, with an optional extra payment towards the principal each
 *  month. Interest each month is the balance × annual rate ÷ 12 (the same r as in loanPayment). */
export function loanSchedule(principal: number, annualRate: number, months: number, extra = 0): LoanSchedule | null {
  const base = loanPayment(principal, annualRate, months)
  if (!base || !(extra >= 0)) return null
  const r = annualRate / 100 / 12
  const rows: ScheduleRow[] = []
  let balance = principal
  for (let month = 1; balance > 1e-9 && month <= base.months; month += 1) {
    const interest = balance * r
    const principalPart = Math.min(balance, base.payment - interest + extra)
    balance -= principalPart
    rows.push({ period: month, payment: interest + principalPart, interest, principal: principalPart, balance: Math.max(0, balance) })
  }
  const years: ScheduleRow[] = []
  rows.forEach((row) => {
    const year = Math.ceil(row.period / 12)
    const last = years[year - 1] ?? (years[year - 1] = { period: year, payment: 0, interest: 0, principal: 0, balance: 0 })
    last.payment += row.payment
    last.interest += row.interest
    last.principal += row.principal
    last.balance = row.balance
  })
  return { months: rows, years, totalInterest: rows.reduce((sum, row) => sum + row.interest, 0), paidOffIn: rows.length }
}

// ---- Compound interest with monthly deposits ----
// FV = P(1 + r/12)^(12t) + PMT × ((1 + r/12)^(12t) − 1) ÷ (r/12), deposits at the end of each month, interest
// compounded monthly (the method of the SEC's Investor.gov compound interest calculator).
export interface SavingsYear {
  year: number
  deposits: number
  interest: number
  balance: number
}

export interface SavingsResult {
  balance: number
  contributions: number
  interest: number
  years: SavingsYear[]
}

export function compoundSavings(principal: number, monthly: number, annualRate: number, years: number): SavingsResult | null {
  const months = Math.round(years * 12)
  if (!(principal >= 0 && monthly >= 0 && annualRate >= 0 && months > 0 && months <= 1200) || principal + monthly <= 0) return null
  const r = annualRate / 100 / 12
  let balance = principal
  const table: SavingsYear[] = []
  let yearDeposits = 0
  let yearInterest = 0
  for (let month = 1; month <= months; month += 1) {
    const interest = balance * r
    balance += interest + monthly
    yearDeposits += monthly
    yearInterest += interest
    if (month % 12 === 0 || month === months) {
      table.push({ year: Math.ceil(month / 12), deposits: yearDeposits, interest: yearInterest, balance })
      yearDeposits = 0
      yearInterest = 0
    }
  }
  const contributions = principal + monthly * months
  return { balance, contributions, interest: balance - contributions, years: table }
}

// ---- Sick pay (временна неработоспособност), employees, from 1 January 2024 ----
// КСО чл. 40, ал. 5: the employer pays the first two working days at 70% of the average daily gross wage of the month
// the illness began (three days before 2024). Not paid when the leave continues an earlier one without a break.
// КСО чл. 41: from the third working day НОИ pays 80% (90% for a work accident or occupational disease, from the first
// day) of the average daily insurable income over the 18 calendar months before the month of illness, divided by the
// working days in those months; the daily benefit may not exceed the average daily net wage for the same period.
// Source: НОИ, „Парично обезщетение при временна неработоспособност“ (nssi.bg).
export const SICK_EMPLOYER_DAYS = 2
export const SICK_EMPLOYER_RATE = 0.7
export const SICK_NOI_RATE = { illness: 0.8, accident: 0.9 }
export const SICK_PERIOD_MONTHS = 18

export interface SickPayInput {
  /** Average monthly gross over the last 18 months (one figure for all months). */
  gross: number
  /** Gross for the month the illness began, for the employer's days; defaults to gross. */
  monthGross?: number
  /** First and last day of the sick leave (both included), yyyy-mm-dd. */
  from: string
  to: string
  cause: 'illness' | 'accident'
  /** The leave continues an earlier one without a break: no employer days. */
  continuation?: boolean
}

export interface SickPayResult {
  workdays: number
  employerDays: number
  noiDays: number
  employerPerDay: number
  employer: number
  noiPerDay: number
  noiGrossRate: number
  noiNetCap: number
  capped: boolean
  noi: number
  total: number
  /** Net pay you would have had for the same working days, for comparison. */
  usualNet: number
  periodWorkdays: number
}

const nextDay = (date: string) => new Date(Date.parse(`${date}T00:00:00Z`) + DAY).toISOString().slice(0, 10)
const monthStart = (date: string, shift = 0) => {
  const d = new Date(`${date}T00:00:00Z`)
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + shift, 1)).toISOString().slice(0, 10)
}

export function sickPay(input: SickPayInput, countWorkdays: (from: string, to: string) => number): SickPayResult | null {
  if (!(input.gross > 0) || parseDate(input.from) === null || parseDate(input.to) === null || input.to < input.from) return null
  // The ceiling changed twice within the 18 months, so each month uses its own.
  const caps = Array.from({ length: SICK_PERIOD_MONTHS }, (_, index) => maxInsurableIn(monthStart(input.from, index - SICK_PERIOD_MONTHS).slice(0, 7)))
  const insurableSum = caps.reduce((sum, cap) => sum + Math.min(input.gross, cap), 0)
  const netSum = caps.reduce((sum, cap) => sum + salaryFromGross(input.gross, 'after1959', 0.4, cap)!.net, 0)
  const workdays = countWorkdays(input.from, nextDay(input.to))
  const periodWorkdays = countWorkdays(monthStart(input.from, -SICK_PERIOD_MONTHS), monthStart(input.from))
  const monthWorkdays = countWorkdays(monthStart(input.from), monthStart(input.from, 1))
  if (!(periodWorkdays > 0 && monthWorkdays > 0)) return null
  const employerDays = input.cause === 'illness' && !input.continuation ? Math.min(SICK_EMPLOYER_DAYS, workdays) : 0
  const noiDays = workdays - employerDays
  const employerPerDay = cents((SICK_EMPLOYER_RATE * (input.monthGross ?? input.gross)) / monthWorkdays)
  const noiGrossRate = (SICK_NOI_RATE[input.cause] * insurableSum) / periodWorkdays
  const net = salaryFromGross(input.gross, 'after1959', 0.4, maxInsurableIn(input.from.slice(0, 7)))!.net
  const noiNetCap = netSum / periodWorkdays
  const capped = input.cause === 'illness' && noiGrossRate > noiNetCap
  const noiPerDay = cents(capped ? noiNetCap : noiGrossRate)
  const employer = cents(employerPerDay * employerDays)
  const noi = cents(noiPerDay * noiDays)
  return {
    workdays, employerDays, noiDays, employerPerDay, employer, noiPerDay, noiGrossRate: cents(noiGrossRate), noiNetCap: cents(noiNetCap), capped, noi,
    total: cents(employer + noi), usualNet: cents((net / monthWorkdays) * workdays), periodWorkdays,
  }
}

// Fuel for a trip (/bg/razhod-na-gorivo/).
// Average pump prices in Bulgaria, all taxes included, for the week to 7 December 2026 (petrol and diesel),
// from the European Commission's Weekly Oil Bulletin as reported by fuel-prices.eu; the LPG figure is
// still the bulletin's week to 2 November 2026 (fuelwide.com), because no December LPG figure was found. They are defaults: the form shows them
// and the user types the price at their own station.
export const FUEL_PRICES_EUR = { petrol: 1.427, diesel: 1.758, lpg: 0.641 } as const
export const FUEL_PRICES_CHECKED = '17 декември 2026'
/** The week the prices are for. Re-check monthly (next: mid-January 2027) and update both dates. */
export const FUEL_PRICES_WEEK = '2026-12-07'

export interface TripFuelInput {
  /** One way, in km. */
  distance: number
  roundTrip: boolean
  /** Litres per 100 km. */
  consumption: number
  /** € per litre. */
  price: number
  people: number
  /** Tolls, vignette, parking: added to the total before splitting. */
  extra?: number
}

export interface TripFuelResult {
  km: number
  litres: number
  fuel: number
  total: number
  perPerson: number
  per100km: number
  perKm: number
}

export function tripFuelCost(input: TripFuelInput): TripFuelResult | null {
  const { distance, consumption, price } = input
  if (!(distance > 0 && consumption > 0 && price > 0)) return null
  const people = Math.max(1, Math.floor(input.people || 1))
  const km = distance * (input.roundTrip ? 2 : 1)
  const litres = (km * consumption) / 100
  const fuel = cents(litres * price)
  const total = cents(fuel + Math.max(0, input.extra ?? 0))
  return { km, litres, fuel, total, perPerson: cents(total / people), per100km: cents(consumption * price), perKm: (consumption * price) / 100 }
}

// Statutory late-payment interest, законна лихва за забава (/bg/zakonna-lihva/).
// ЗЗД art. 86(2): the Council of Ministers sets the rate. ПМС № 426 of 18.12.2014 (ДВ 106/2014), as amended by
// ПМС № 347 of 29.12.2025 (ДВ 115/2025, in force 1.1.2026):
// - until 31.12.2025: the BNB base rate (ОЛП) + 10 percentage points;
// - from 1.1.2026: the ECB main refinancing operations (MRO) rate + 8 percentage points;
// - the reference rate in force on 1 January applies to the first half-year, the one on 1 July to the second;
// - the daily interest is 1/360 of the annual rate.
// Sources: consolidated text on kik-info.com/normativna-baza/postanovlenia/p-426/; the pre-2026 text on
// e-justice.europa.eu (Interest rates, Bulgaria). Checked 14 November 2026.

/** Earliest date the table covers. */
export const LEGAL_INTEREST_FIRST = '2022-01-01'
/** Last date the table covers. Add the next half-year when its reference rate is known (1 January / 1 July). */
export const LEGAL_INTEREST_LAST = '2027-06-30'
export const LEGAL_INTEREST_CHECKED = '14 ноември 2026'

export interface LegalInterestRate {
  /** First day of the half-year, yyyy-mm-dd. */
  from: string
  /** Last day of the half-year, yyyy-mm-dd. */
  to: string
  /** Reference rate in force on the first day, %. */
  reference: number
  referenceName: 'ОЛП' | 'ЕЦБ'
  /** Margin in percentage points. */
  margin: number
  /** Annual legal interest, %. */
  rate: number
}

const half = (year: number, second: boolean, reference: number, referenceName: 'ОЛП' | 'ЕЦБ'): LegalInterestRate => {
  const margin = referenceName === 'ОЛП' ? 10 : 8
  return {
    from: `${year}-${second ? '07-01' : '01-01'}`, to: `${year}-${second ? '12-31' : '06-30'}`,
    reference, referenceName, margin, rate: cents(reference + margin),
  }
}

/** Legal interest per half-year. Reference rates on 1 January / 1 July. */
export const LEGAL_INTEREST_RATES: readonly LegalInterestRate[] = [
  // ОЛП 0.00% in January and July 2022: BNB Annual report 2022, table 1.13 (ОЛП, ЛЕОНИА Плюс).
  half(2022, false, 0, 'ОЛП'),
  half(2022, true, 0, 'ОЛП'),
  // ОЛП 1.42% (January) and 3.12% (July) 2023: BNB Annual report 2023, table 1.13; July also in the BNB
  // interest rate statistics press release for July 2024 (202407_s_irs_press_a1_bg.pdf).
  half(2023, false, 1.42, 'ОЛП'),
  half(2023, true, 3.12, 'ОЛП'),
  // ОЛП 3.79% from 1 January 2024: BNR, "BNB starts the new year by lowering the main interest rate"
  // (matches the December 2023 LEONIA Plus average in BNB Annual report 2023, table 1.13).
  half(2024, false, 3.79, 'ОЛП'),
  // ОЛП 3.63% in July 2024: BNB interest rate statistics press releases for July 2024 and July 2025.
  half(2024, true, 3.63, 'ОЛП'),
  // ОЛП 2.95% from 1 January 2025: BNB press release of 31 December 2024, "основен лихвен процент (проста годишна
  // лихва) в размер на 2.95 на сто" (bnb.bg/AboutUs/PressOffice/POPressReleases/POPRDate/PR_20241231_BIR_BG).
  half(2025, false, 2.95, 'ОЛП'),
  // ОЛП 1.91% in July 2025: BNB interest rate statistics press release for July 2025 (202507_s_irs_press_a1_bg.pdf).
  half(2025, true, 1.91, 'ОЛП'),
  // ECB MRO 2.15% on 1 January 2026: unchanged by the ECB decision of 18 December 2025 (ecb.mp251218).
  half(2026, false, 2.15, 'ЕЦБ'),
  // ECB MRO 2.40% on 1 July 2026: raised from 17 June 2026 (ecb.mp260611), unchanged on 23 July 2026 (ecb.mp260723).
  half(2026, true, 2.4, 'ЕЦБ'),
  // ECB MRO 2.90% on 1 January 2027: raised on 17 December from 23 December 2026 (dnb.nl, ECB interest rates;
  // checked 24 December 2026). The next ECB rate meeting is on 4 February 2027.
  half(2027, false, 2.9, 'ЕЦБ'),
]

export interface LegalInterestPeriod extends LegalInterestRate {
  /** Part of the half-year inside the delay, yyyy-mm-dd, both days included. */
  start: string
  end: string
  days: number
  /** Interest for this part, rounded to cents. */
  interest: number
}

export interface LegalInterestResult {
  periods: LegalInterestPeriod[]
  days: number
  /** Sum of the rounded period amounts, so the rows add up. */
  interest: number
  total: number
}

export type LegalInterestError = 'input' | 'order' | 'range'

/**
 * Simple statutory interest on a principal for the days of delay from `from` to `to`, both days included,
 * split at each half-year: principal × annual rate × days ÷ 360 per half-year. No interest on interest (ЗЗД art. 10(3)).
 */
export function legalInterest(principal: number, from: string, to: string): LegalInterestResult | LegalInterestError {
  const start = parseDate(from)
  const end = parseDate(to)
  if (!(principal > 0) || start === null || end === null) return 'input'
  if (end < start) return 'order'
  if (start < parseDate(LEGAL_INTEREST_FIRST)! || end > parseDate(LEGAL_INTEREST_LAST)!) return 'range'
  const periods: LegalInterestPeriod[] = []
  for (const rate of LEGAL_INTEREST_RATES) {
    const a = Math.max(start, parseDate(rate.from)!)
    const b = Math.min(end, parseDate(rate.to)!)
    if (b < a) continue
    const days = Math.round((b - a) / DAY) + 1
    const iso = (time: number) => new Date(time).toISOString().slice(0, 10)
    periods.push({ ...rate, start: iso(a), end: iso(b), days, interest: cents((principal * rate.rate * days) / 100 / 360) })
  }
  const interest = cents(periods.reduce((sum, period) => sum + period.interest, 0))
  return { periods, days: periods.reduce((sum, period) => sum + period.days, 0), interest, total: cents(principal + interest) }
}
