import { describe, expect, it } from 'vitest'
import { maxInsurableIn, salaryFromGross, salaryFromNet, SALARY_YEARS, sickPay } from './everyday'
import { workdaysBetween } from './workdays'

const max = (year: 2026 | 2027) => SALARY_YEARS[year].maxInsurable

describe('salary 2027', () => {
  it('1 500 € gross is the same in both years: the rates did not change', () => {
    for (const year of [2026, 2027] as const) {
      const r = salaryFromGross(1500, 'after1959', 0.4, max(year))!
      expect([r.employee.total, r.tax, r.net, r.employer.total, r.cost]).toEqual([206.7, 129.33, 1163.97, 283.8, 1783.8])
    }
  })
  it('above the ceiling the contributions follow the year', () => {
    expect(salaryFromGross(3000, 'after1959', 0.4, max(2026))!.employee.total).toBe(316.94)
    expect(salaryFromGross(3000)!.employee.total).toBe(330.72)
    expect(salaryFromGross(3000)!.net).toBe(2402.35)
  })
  it('net to gross and back, below and above the ceiling', () => {
    for (const net of [1000, 1861, 1870, 2500, 4000]) expect(salaryFromNet(net)!.net).toBeCloseTo(net, 2)
  })
  it('knows the ceiling for each month', () => {
    expect(['2026-07', '2026-08', '2026-12', '2027-01'].map(maxInsurableIn)).toEqual([2111.64, 2300, 2300, 2400])
  })
})

describe('sick pay across the change of the ceiling', () => {
  const count = (a: string, b: string) => workdaysBetween(a, b, 'bg')?.workdays ?? 0
  it('a high salary is averaged with the ceiling of each month', () => {
    const r = sickPay({ gross: 3000, from: '2027-01-11', to: '2027-01-15', cause: 'accident' }, count)!
    // 13 months to July 2026 at 2 111.64 and 5 months at 2 300
    expect(r.noiGrossRate).toBeCloseTo((0.9 * (13 * 2111.64 + 5 * 2300)) / r.periodWorkdays, 2)
  })
})
