// Calendars: leap years, the lunar Hijri year, and cycles that fit months into years. Days unless noted.
// See docs/specs/2026-12-23-calendar-design.md.
import { SYNODIC_MONTH } from './solar-system';

export const YEAR = 365.24219; // tropical year
export const MONTH = SYNODIC_MONTH;
export type Rule = 'none' | 'julian' | 'gregorian';
export const RULES: Record<Rule, { name: string; mean: number }> = {
  none: { name: 'tanpa kabisat', mean: 365 },
  julian: { name: 'Julius', mean: 365.25 },
  gregorian: { name: 'Gregorius', mean: 365.2425 },
};
const leaps = (rule: Rule, years: number) =>
  rule === 'none' ? 0 : Math.floor(years / 4) - (rule === 'gregorian' ? Math.floor(years / 100) - Math.floor(years / 400) : 0);
/** Days the calendar is ahead of the Sun after whole years; negative when it lags behind. */
export const drift = (rule: Rule, years: number) => years * YEAR - (365 * years + leaps(rule, years));

export const HIJRI_YEAR = 12 * MONTH;
/** Julian day number of a date in the tabular Hijri calendar (30-year cycle with 11 leap years). */
export const hijriDay = (year: number, month: number, day: number) =>
  Math.floor((11 * year + 3) / 30) + 354 * year + 30 * month - Math.floor((month - 1) / 2) + day + 1948440 - 385;
export interface CivilDate {
  year: number;
  month: number; // 1..12
  day: number;
  share: number; // of the year, 0..1
}
/** Gregorian date of a Julian day number. */
export function civil(julianDay: number): CivilDate {
  const date = new Date((julianDay - 2440588) * 86400000);
  const year = date.getUTCFullYear();
  const start = Date.UTC(year, 0, 1);
  return { year, month: date.getUTCMonth() + 1, day: date.getUTCDate(), share: (date.getTime() - start) / (Date.UTC(year + 1, 0, 1) - start) };
}
export const FEASTS: Record<string, { name: string; month: number; day: number }> = {
  muharram: { name: '1 Muharam', month: 1, day: 1 },
  ramadan: { name: '1 Ramadan', month: 9, day: 1 },
  shawwal: { name: '1 Syawal', month: 10, day: 1 },
  adha: { name: '10 Zulhijah', month: 12, day: 10 },
};
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** Whole months closest to `years` tropical years and the mismatch in days (positive: the months are longer). */
export function fit(years: number) {
  const months = Math.round((years * YEAR) / MONTH);
  return { months, error: months * MONTH - years * YEAR, extra: months - 12 * years };
}
/** Share of the lunar month after `years` years, starting from a new moon. */
export const phaseAfter = (years: number) => ((years * YEAR) / MONTH) % 1;
