// Dates. 2026-03-04 is clear. 03/04/2026 is not: it can be 3 April or 4 March.
// We never guess. If the file cannot tell us, the app asks the user.

export type DateOrder = 'dmy' | 'mdy'

export interface DateDetection {
  /** What the file tells us about dates written like 03/04/2026. */
  order: DateOrder | 'ambiguous' | 'not-needed'
  /** A value from the file to show in the question. */
  example: string | null
}

const ISO = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T ].*)?$/
const SLASHED = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})$/

export function detectDateOrder(values: string[]): DateDetection {
  let firstOver12 = false
  let secondOver12 = false
  let example: string | null = null
  for (const value of values) {
    const m = SLASHED.exec(value)
    if (!m) continue
    example ??= value
    if (Number(m[1]) > 12) firstOver12 = true
    if (Number(m[2]) > 12) secondOver12 = true
  }
  if (example === null) return { order: 'not-needed', example: null }
  if (firstOver12 && !secondOver12) return { order: 'dmy', example }
  if (secondOver12 && !firstOver12) return { order: 'mdy', example }
  return { order: 'ambiguous', example }
}

function toIso(year: number, month: number, day: number): string | null {
  const date = new Date(Date.UTC(year, month - 1, day))
  const real = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  if (!real) return null
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Returns the date as YYYY-MM-DD, or null if it cannot be read. */
export function parseDate(value: string, order: DateOrder | null): string | null {
  const iso = ISO.exec(value)
  if (iso) return toIso(Number(iso[1]), Number(iso[2]), Number(iso[3]))
  const m = SLASHED.exec(value)
  if (!m || !order) return null
  const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])
  const [day, month] = order === 'dmy' ? [Number(m[1]), Number(m[2])] : [Number(m[2]), Number(m[1])]
  return toIso(year, month, day)
}

/** The two readings of an ambiguous date, to show in the question. */
export function bothReadings(example: string): { dmy: string | null; mdy: string | null } {
  return { dmy: parseDate(example, 'dmy'), mdy: parseDate(example, 'mdy') }
}
