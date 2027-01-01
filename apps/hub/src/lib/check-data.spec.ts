// scripts/check-data.mjs reads some dates out of the code; this fails when a refactor breaks that.
import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JavaScript without types
import { checkData, dataItems } from '../../../../scripts/check-data.mjs'
import { LEGAL_INTEREST_LAST, SALARY_YEARS } from './everyday'

interface Item { what: string; until: string; warn: number }
const items: Item[] = dataItems()
const until = (start: string) => items.find((item) => item.what.startsWith(start))!.until

describe('dated figures', () => {
  it('reads the dates that the code already holds', () => {
    expect(until('Legal interest')).toBe(LEGAL_INTEREST_LAST)
    expect(until('Insurance cap')).toBe(`${Math.max(...Object.keys(SALARY_YEARS).map(Number))}-12-31`)
    for (const item of items) expect(item.until, item.what).toMatch(/^\d{4}-\d\d-\d\d$/)
  })
  it('warns before the last day and after it', () => {
    const one = [{ what: 'x', until: '2027-06-30', warn: 21, todo: '' }]
    const state = (day: string) => Object.entries(checkData(one, day)).find(([, list]) => (list as Item[]).length)![0]
    expect(['2027-06-08', '2027-06-09', '2027-06-30', '2027-07-01'].map(state)).toEqual(['later', 'soon', 'soon', 'expired'])
  })
})
