import { describe, expect, it } from 'vitest'
import { workdaysByMonth } from './holidays'
import { HOURS_PER_DAY, HOURS_PER_WEEK, workYear } from './workmonths'

// Worked by hand from a 2027 calendar (1 January 2027 is a Friday) and the Labour Code, чл. 154:
//
// January: 31 days. Saturdays 2, 9, 16, 23, 30 and Sundays 3, 10, 17, 24, 31 = 10 weekend days, so 21 weekdays.
//   Only 1 January (Friday) is a day off on a weekday. 21 - 1 = 20 working days, 20 x 8 = 160 hours.
// May: 31 days. 1 May is a Saturday: weekends 1, 2, 8, 9, 15, 16, 22, 23, 29, 30 = 10, so 21 weekdays.
//   Days off on weekdays: Mon 3 May (second day of Easter; Orthodox Easter is Sunday 2 May 2027), Tue 4 May
//   (instead of 1 May, which is a Saturday: the first working day after it is already off), Thu 6 May (Gergyovden),
//   Mon 24 May (Cyril and Methodius) = 4. 21 - 4 = 17 working days, 136 hours.
// December: 31 days, 8 weekend days (4, 5, 11, 12, 18, 19, 25, 26), 23 weekdays. Days off on weekdays: Fri 24 December and
//   Mon 27 and Tue 28 December (instead of 25 and 26, a weekend) = 3. 23 - 3 = 20 working days, 160 hours.
// Year: 365 days = 52 weeks + 1 day (a Friday): 261 weekdays and 104 weekend days. Weekday days off: 1 Jan, Wed 3 Mar,
//   Fri 30 Apr, 3, 4, 6 and 24 May, Mon 6 Sep, Wed 22 Sep, Fri 24 Dec, 27 and 28 Dec = 12. 261 - 12 = 249 working days.
const HAND: [number, number, number, number, number][] = [
  // month, calendar days, weekend days, days off on weekdays, working days
  [1, 31, 10, 1, 20],
  [2, 28, 8, 0, 20],
  [3, 31, 8, 1, 22],
  [4, 30, 8, 1, 21],
  [5, 31, 10, 4, 17],
  [6, 30, 8, 0, 22],
  [7, 31, 9, 0, 22],
  [8, 31, 9, 0, 22],
  [9, 30, 8, 2, 20],
  [10, 31, 10, 0, 21],
  [11, 30, 8, 0, 22],
  [12, 31, 8, 3, 20],
]

describe('workYear 2027', () => {
  const year = workYear(2027)

  it('matches the hand-worked January and May', () => {
    const january = year.months[0]
    expect(january).toMatchObject({ calendarDays: 31, weekendDays: 10, holidaysOnWeekdays: 1, workdays: 20, hours: 160 })
    expect(january.holidays.map((day) => day.date)).toEqual(['2027-01-01'])
    const may = year.months[4]
    expect(may).toMatchObject({ calendarDays: 31, weekendDays: 10, holidaysOnWeekdays: 4, workdays: 17, hours: 136 })
    expect(may.holidays.map((day) => day.date)).toEqual(['2027-05-03', '2027-05-04', '2027-05-06', '2027-05-24'])
  })

  it('matches the hand-worked table for every month', () => {
    expect(year.months.map((month) => [month.month, month.calendarDays, month.weekendDays, month.holidaysOnWeekdays, month.workdays])).toEqual(HAND)
  })

  it('matches the published monthly calendars (kik-info: January 20, February 20, May 17, December 20 working days)', () => {
    expect([1, 2, 5, 12].map((month) => year.months[month - 1].workdays)).toEqual([20, 20, 17, 20])
  })

  it('adds up to the year', () => {
    expect(year.totals).toEqual({ calendarDays: 365, weekendDays: 104, holidaysOnWeekdays: 12, workdays: 249, hours: 249 * HOURS_PER_DAY })
  })

  it('splits each month without a gap and agrees with workdaysByMonth', () => {
    const existing = workdaysByMonth(2027)
    for (const month of year.months) {
      expect(month.calendarDays - month.weekendDays - month.holidaysOnWeekdays).toBe(month.workdays)
      expect(month.workdays).toBe(existing[month.month - 1].workdays)
      expect(month.hours).toBe(existing[month.month - 1].hours)
    }
  })

  it('uses 8 hours a day and 40 hours a week', () => {
    expect(HOURS_PER_DAY * 5).toBe(HOURS_PER_WEEK)
  })
})

describe('workYear 2026', () => {
  it('counts 2 January 2026 (euro, Council of Ministers) as a day off: 248 working days', () => {
    expect(workYear(2026).totals.workdays).toBe(248)
  })
})
