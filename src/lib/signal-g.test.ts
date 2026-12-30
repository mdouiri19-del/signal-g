import { readFileSync } from 'node:fs'
import initSqlJs, { type SqlJsStatic } from 'sql.js'
import { beforeAll, describe, expect, it } from 'vitest'
import { config } from '../config'
import { analyse } from './analysis'
import { cleanRows, parseBool } from './clean'
import { CsvError, parseCsv } from './csv'
import { detectDateOrder, parseDate } from './dates'
import { demoCsv } from './demo'
import { pct } from './format'
import { missingFields, suggestMapping } from './mapping'
import { wilson, zFor } from './stats'

let SQL: SqlJsStatic
beforeAll(async () => {
  SQL = await initSqlJs({ useOldExtensionFunctions: false })
})

/** Runs a CSV text through the whole pipeline, like the app does. */
function run(text: string, options = { emptyAsZero: false, dateOrder: null as 'dmy' | 'mdy' | null }) {
  const table = parseCsv(text)
  const mapping = suggestMapping(table)
  const cleaned = cleanRows(table, mapping, options)
  return { table, mapping, cleaned, analysis: analyse(SQL, cleaned.rows) }
}

describe('demo data', () => {
  it('has 282 accounts and a 17.0% meeting rate (48 of 282)', () => {
    const { cleaned, analysis } = run(demoCsv())
    expect(cleaned.total).toBe(282)
    expect(cleaned.rows).toHaveLength(282)
    expect(analysis.totals).toMatchObject({ accounts: 282, replies: 76, meetings: 48, wins: 11 })
    expect(pct(analysis.overallRate)).toBe('17.0%')
  })

  it('reproduces the exact counts per signal', () => {
    const { analysis } = run(demoCsv())
    const counts = Object.fromEntries(
      analysis.signals.map((s) => [s.signal, [s.accounts, s.replies, s.meetings, s.wins]]),
    )
    expect(counts).toEqual({
      'Hiring for a key role': [52, 24, 18, 5],
      'New regulation': [48, 17, 11, 3],
      'Recent funding round': [60, 14, 7, 1],
      'New office opened': [40, 10, 6, 1],
      'Generic industry list': [70, 6, 2, 0],
      'Competitor contract ending': [12, 5, 4, 1],
    })
  })

  it('gives the expected verdicts', () => {
    const { analysis } = run(demoCsv())
    const verdicts = Object.fromEntries(analysis.signals.map((s) => [s.signal, config.verdicts[s.verdict]]))
    expect(verdicts).toEqual({
      'Hiring for a key role': 'Scale',
      'Generic industry list': 'Stop',
      'Competitor contract ending': 'Need more data',
      'New regulation': 'Keep testing',
      'Recent funding round': 'Keep testing',
      'New office opened': 'Keep testing',
    })
  })

  it('ranks signals by meeting rate, has no data issue and unique account names', () => {
    const { cleaned, analysis } = run(demoCsv())
    const rates = analysis.signals.map((s) => s.rate)
    expect(rates).toEqual([...rates].sort((a, b) => b - a))
    expect(analysis.signals[0].signal).toBe('Hiring for a key role')
    expect(Object.values(cleaned.issues).every((list) => list.length === 0)).toBe(true)
    expect(new Set(cleaned.rows.map((r) => r.account)).size).toBe(282)
  })

  it('is the same every time', () => {
    expect(demoCsv()).toBe(demoCsv())
  })
})

describe('Wilson interval', () => {
  it('uses z = 1.96 for 95%', () => {
    expect(zFor(0.95)).toBeCloseTo(1.959964, 5)
  })

  it('matches a known value: 18 of 52', () => {
    const { low, high } = wilson(18, 52, zFor(0.95))
    expect(low).toBeCloseTo(0.2315, 3)
    expect(high).toBeCloseTo(0.4819, 3)
  })

  it('SQL and TypeScript agree on every demo signal', () => {
    const { analysis } = run(demoCsv())
    for (const s of analysis.signals) {
      const expected = wilson(s.meetings, s.accounts, zFor(config.confidenceLevel))
      expect(s.low).toBeCloseTo(expected.low, 6)
      expect(s.high).toBeCloseTo(expected.high, 6)
    }
  })

  it('stays between 0 and 1 when no account or every account booked', () => {
    const none = Array.from({ length: 25 }, (_, i) => `A${i},Cold,0,0,0`)
    const all = Array.from({ length: 25 }, (_, i) => `B${i},Warm,1,1,0`)
    const { analysis } = run(['account,signal,replied,meeting,won', ...none, ...all].join('\n'))
    const cold = analysis.signals.find((s) => s.signal === 'Cold')!
    const warm = analysis.signals.find((s) => s.signal === 'Warm')!
    expect(cold.low).toBe(0)
    expect(cold.high).toBeGreaterThan(0)
    expect(warm.high).toBe(1)
    expect(config.verdicts[warm.verdict]).toBe('Scale')
    expect(config.verdicts[cold.verdict]).toBe('Stop')
  })
})

describe('a second file from another industry', () => {
  const text = readFileSync('samples/dental-software.csv', 'utf8')

  it('reads semicolons and proposes the right columns', () => {
    const { table, mapping } = run(text)
    expect(table.headers).toEqual(['Practice', 'Trigger', 'First touch', 'Answered', 'Demo booked', 'Closed'])
    expect(mapping).toEqual({ account: 0, signal: 1, contacted_at: 2, replied: 3, meeting: 4, won: 5 })
    expect(missingFields(mapping)).toEqual([])
  })

  it('reads yes/no, detects day-first dates and reports the two flawed rows', () => {
    const { cleaned, analysis } = run(text)
    expect(cleaned.total).toBe(140)
    expect(cleaned.rows).toHaveLength(138)
    expect(cleaned.issues.inconsistent).toHaveLength(1)
    expect(cleaned.issues.emptyOutcome).toHaveLength(1)
    expect(cleaned.dates.order).toBe('dmy')
    expect(cleaned.needsDateAnswer).toBe(false)
    expect(analysis.totals).toMatchObject({ accounts: 138, replies: 39, meetings: 24, wins: 7 })
    expect(analysis.totals.firstContact! >= '2026-04-13').toBe(true)
  })

  it('uses the signal names of the file, with sensible verdicts', () => {
    const { analysis } = run(text)
    const verdicts = Object.fromEntries(analysis.signals.map((s) => [s.signal, config.verdicts[s.verdict]]))
    expect(verdicts).toEqual({
      'New practice manager': 'Scale',
      'Opened second location': 'Keep testing',
      'Switched insurer network': 'Keep testing',
      'Trade show badge scan': 'Stop',
      'Bad review about wait times': 'Need more data',
    })
  })
})

describe('data check', () => {
  const header = 'account,signal,replied,meeting,won'

  it('accepts 1/0, true/false and yes/no in any case', () => {
    expect(['1', 'TRUE', 'Yes', ' yes '].map(parseBool)).toEqual([1, 1, 1, 1])
    expect(['0', 'false', 'NO'].map(parseBool)).toEqual([0, 0, 0])
    expect(parseBool('')).toBe('empty')
    expect(parseBool('maybe')).toBe('invalid')
  })

  it('reports and excludes rows where won has no meeting or meeting has no reply', () => {
    const { cleaned } = run([header, 'A,S,1,1,1', 'B,S,1,0,1', 'C,S,0,1,0', 'D,S,1,0,0'].join('\n'))
    expect(cleaned.issues.inconsistent).toEqual([3, 4])
    expect(cleaned.rows.map((r) => r.account)).toEqual(['A', 'D'])
  })

  it('never turns an empty cell into 0 without the user agreeing', () => {
    const text = [header, 'A,S,1,1,0', 'B,S,1,,0', 'C,S,,,'].join('\n')
    const refused = run(text)
    expect(refused.cleaned.issues.emptyOutcome).toEqual([3, 4])
    expect(refused.cleaned.rows).toHaveLength(1)

    const agreed = run(text, { emptyAsZero: true, dateOrder: null })
    expect(agreed.cleaned.issues.emptyOutcome).toEqual([3, 4])
    expect(agreed.cleaned.rows).toHaveLength(3)
    expect(agreed.cleaned.rows[1]).toMatchObject({ replied: 1, meeting: 0, won: 0 })
  })

  it('reports unknown values, missing names and repeated accounts', () => {
    const { cleaned } = run([header, 'A,S,maybe,0,0', ',S,1,0,0', 'B,,1,0,0', 'C,S,1,0,0', 'c,S,0,0,0'].join('\n'))
    expect(cleaned.issues.invalidValue).toEqual([{ row: 2, value: 'maybe' }])
    expect(cleaned.issues.missingKey).toEqual([3, 4])
    expect(cleaned.issues.duplicateAccounts).toEqual(['c'])
    expect(cleaned.rows).toHaveLength(2)
  })
})

describe('dates', () => {
  it('reads ISO dates without asking', () => {
    expect(detectDateOrder(['2026-03-04', '2026-11-30']).order).toBe('not-needed')
    expect(parseDate('2026-03-04', null)).toBe('2026-03-04')
  })

  it('works out the order when one date makes it obvious', () => {
    expect(detectDateOrder(['03/04/2026', '25/04/2026']).order).toBe('dmy')
    expect(detectDateOrder(['03/04/2026', '04/25/2026']).order).toBe('mdy')
  })

  it('asks when every date can be read two ways, and when the file contradicts itself', () => {
    expect(detectDateOrder(['03/04/2026', '05/06/2026'])).toEqual({ order: 'ambiguous', example: '03/04/2026' })
    expect(detectDateOrder(['25/04/2026', '04/25/2026']).order).toBe('ambiguous')
  })

  it('keeps dates empty until the user answers, then uses the answer', () => {
    const text = ['account,signal,contacted_at,replied,meeting,won', 'A,S,03/04/2026,1,0,0', 'B,S,05/06/2026,0,0,0'].join('\n')
    const waiting = run(text)
    expect(waiting.cleaned.needsDateAnswer).toBe(true)
    expect(waiting.cleaned.rows.map((r) => r.contactedAt)).toEqual([null, null])

    const answered = run(text, { emptyAsZero: false, dateOrder: 'mdy' })
    expect(answered.cleaned.needsDateAnswer).toBe(false)
    expect(answered.cleaned.rows.map((r) => r.contactedAt)).toEqual(['2026-03-04', '2026-05-06'])
  })

  it('reports a date that does not exist but keeps the row', () => {
    const { cleaned } = run(['account,signal,contacted_at,replied,meeting,won', 'A,S,2026-02-30,1,0,0', 'B,S,soon,0,0,0'].join('\n'))
    expect(cleaned.issues.badDate).toEqual([2, 3])
    expect(cleaned.rows).toHaveLength(2)
  })
})

describe('invalid files', () => {
  const message = (text: string) => {
    try {
      parseCsv(text)
    } catch (error) {
      expect(error).toBeInstanceOf(CsvError)
      return (error as Error).message
    }
    throw new Error('parseCsv should have refused this file')
  }

  it('explains what is wrong with a file that is not a table', () => {
    const text = message(readFileSync('samples/invalid.csv', 'utf8'))
    expect(text).toContain('Only 1 column(s) found')
    expect(text).toContain('account, signal, replied, meeting, won')
  })

  it('refuses empty files, header-only files and binary files', () => {
    expect(message('')).toBe(config.texts.errEmpty)
    expect(message('  \n \n')).toBe(config.texts.errEmpty)
    expect(message('account,signal,replied,meeting,won\n')).toBe(config.texts.errNoRows)
    expect(message('\u0089PNG\u0000\u0000\u0001')).toBe(config.texts.errNotCsv)
  })

  it('leaves required columns unmatched rather than guessing wrong', () => {
    const table = parseCsv(['a,b,c,d,e', '1,2,3,4,5', '6,7,8,9,10'].join('\n'))
    expect(missingFields(suggestMapping(table))).toEqual(['account', 'signal', 'replied', 'meeting', 'won'])
  })

  it('returns no signal when no row is usable', () => {
    const { analysis } = run(['account,signal,replied,meeting,won', 'A,S,,,'].join('\n'))
    expect(analysis.totals.accounts).toBe(0)
    expect(analysis.signals).toEqual([])
  })
})
