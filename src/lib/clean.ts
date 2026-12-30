// Step 3: check every row. A row is either kept as is or excluded and reported.
// Nothing is silently fixed.
import type { CsvTable } from './csv'
import { detectDateOrder, parseDate, type DateDetection, type DateOrder } from './dates'
import type { Mapping } from './mapping'

export interface CleanRow {
  row: number // line number in the file (the header is line 1)
  account: string
  signal: string
  contactedAt: string | null // YYYY-MM-DD
  replied: 0 | 1
  meeting: 0 | 1
  won: 0 | 1
}

export interface Issues {
  missingKey: number[] // no account or no signal: excluded
  invalidValue: { row: number; value: string }[] // e.g. "maybe" in a yes/no column: excluded
  emptyOutcome: number[] // empty replied / meeting / won: excluded unless the user accepts 0
  inconsistent: number[] // won without meeting, or meeting without reply: excluded
  badDate: number[] // unreadable date: row kept, date left empty
  duplicateAccounts: string[] // same account on several rows: kept, reported
}

export interface CleanOptions {
  emptyAsZero: boolean // true only after the user ticked the box
  dateOrder: DateOrder | null // the user's answer when dates are ambiguous
}

export interface CleanResult {
  rows: CleanRow[]
  issues: Issues
  total: number
  dates: DateDetection
  /** True while the app still needs the user's answer about the date format. */
  needsDateAnswer: boolean
}

/** 1/0, true/false, yes/no -> 1 or 0. Empty -> 'empty'. Anything else -> 'invalid'. */
export function parseBool(value: string): 0 | 1 | 'empty' | 'invalid' {
  const v = value.trim().toLowerCase()
  if (v === '') return 'empty'
  if (v === '1' || v === 'true' || v === 'yes') return 1
  if (v === '0' || v === 'false' || v === 'no') return 0
  return 'invalid'
}

export function cleanRows(table: CsvTable, mapping: Mapping, options: CleanOptions): CleanResult {
  const issues: Issues = {
    missingKey: [],
    invalidValue: [],
    emptyOutcome: [],
    inconsistent: [],
    badDate: [],
    duplicateAccounts: [],
  }
  const cell = (cells: string[], col: number | null) => (col === null ? '' : (cells[col] ?? ''))

  const dateCol = mapping.contacted_at
  const dates: DateDetection =
    dateCol === null ? { order: 'not-needed', example: null } : detectDateOrder(table.rows.map((r) => r[dateCol]))
  const order: DateOrder | null = dates.order === 'dmy' || dates.order === 'mdy' ? dates.order : options.dateOrder
  const needsDateAnswer = dates.order === 'ambiguous' && options.dateOrder === null

  const rows: CleanRow[] = []
  const seen = new Map<string, number>()

  table.rows.forEach((cells, index) => {
    const row = index + 2
    const account = cell(cells, mapping.account)
    const signal = cell(cells, mapping.signal)
    if (account === '' || signal === '') {
      issues.missingKey.push(row)
      return
    }

    const raw = [cell(cells, mapping.replied), cell(cells, mapping.meeting), cell(cells, mapping.won)]
    const parsed = raw.map(parseBool)
    const invalidAt = parsed.indexOf('invalid')
    if (invalidAt !== -1) {
      issues.invalidValue.push({ row, value: raw[invalidAt] })
      return
    }
    if (parsed.includes('empty')) {
      issues.emptyOutcome.push(row)
      if (!options.emptyAsZero) return
    }
    const [replied, meeting, won] = parsed.map((p) => (p === 1 ? 1 : 0)) as (0 | 1)[]

    // won implies meeting, meeting implies replied
    if ((won === 1 && meeting === 0) || (meeting === 1 && replied === 0)) {
      issues.inconsistent.push(row)
      return
    }

    let contactedAt: string | null = null
    const rawDate = cell(cells, dateCol)
    if (rawDate !== '' && !needsDateAnswer) {
      contactedAt = parseDate(rawDate, order)
      if (contactedAt === null) issues.badDate.push(row)
    }

    const key = account.toLowerCase()
    seen.set(key, (seen.get(key) ?? 0) + 1)
    if (seen.get(key) === 2) issues.duplicateAccounts.push(account)

    rows.push({ row, account, signal, contactedAt, replied, meeting, won })
  })

  return { rows, issues, total: table.rows.length, dates, needsDateAnswer }
}
