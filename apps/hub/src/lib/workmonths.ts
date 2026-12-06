// "Работни дни и работни часове по месеци" (/bg/rabotni-dni-2027/): for every month the calendar days, the weekend days,
// the official days off that fall on weekdays, the working days and the working hours.
// Nothing is typed by hand: the days off come from daysOff (lib/holidays.ts: Кодекс на труда чл. 154, ал. 1 and 2, the
// Orthodox Easter days and the moved days). Extra days the Council of Ministers declares (чл. 154, ал. 3) are only
// counted where EXTRA_DAYS_OFF lists them; for 2027 there is none yet.
import { daysOff, type DayOff } from './holidays'

/** Normal working time: up to 8 hours a day, five days and up to 40 hours a week (Кодекс на труда, чл. 136, ал. 3 and ал. 1; checked against the MLSP English translation, 6 Dec 2026). */
export const HOURS_PER_DAY = 8
export const HOURS_PER_WEEK = 40

const DAY = 86_400_000
const isWeekend = (time: number) => [0, 6].includes(new Date(time).getUTCDay())

export interface WorkMonth {
  /** 1–12 */
  month: number
  calendarDays: number
  /** Saturdays and Sundays. */
  weekendDays: number
  /** Official days off (including moved ones) that fall on Monday–Friday. */
  holidaysOnWeekdays: number
  workdays: number
  hours: number
  /** The weekday days off, in date order. */
  holidays: DayOff[]
}

export interface WorkYear {
  year: number
  months: WorkMonth[]
  totals: Omit<WorkMonth, 'month' | 'holidays'>
}

export function workYear(year: number): WorkYear {
  const off = new Map(daysOff(year).map((day) => [day.date, day]))
  const months: WorkMonth[] = Array.from({ length: 12 }, (_, index) => {
    let calendarDays = 0
    let weekendDays = 0
    const holidays: DayOff[] = []
    for (let time = Date.UTC(year, index, 1); new Date(time).getUTCMonth() === index; time += DAY) {
      calendarDays += 1
      if (isWeekend(time)) {
        weekendDays += 1
        continue
      }
      const day = off.get(new Date(time).toISOString().slice(0, 10))
      if (day) holidays.push(day)
    }
    const workdays = calendarDays - weekendDays - holidays.length
    return { month: index + 1, calendarDays, weekendDays, holidaysOnWeekdays: holidays.length, workdays, hours: workdays * HOURS_PER_DAY, holidays }
  })
  const sum = (pick: (month: WorkMonth) => number) => months.reduce((total, month) => total + pick(month), 0)
  return {
    year,
    months,
    totals: {
      calendarDays: sum((month) => month.calendarDays),
      weekendDays: sum((month) => month.weekendDays),
      holidaysOnWeekdays: sum((month) => month.holidaysOnWeekdays),
      workdays: sum((month) => month.workdays),
      hours: sum((month) => month.hours),
    },
  }
}
