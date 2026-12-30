// Step 2: propose which of the user's columns matches each of ours.
import type { FieldKey } from '../config'
import type { CsvTable } from './csv'
import { parseBool } from './clean'

/** For each of our fields: the position of the user's column, or null. */
export type Mapping = Record<FieldKey, number | null>

export const FIELD_ORDER: FieldKey[] = ['account', 'signal', 'contacted_at', 'replied', 'meeting', 'won']
export const REQUIRED_FIELDS: FieldKey[] = ['account', 'signal', 'replied', 'meeting', 'won']

// Words people commonly use for each column.
const SYNONYMS: Record<FieldKey, string[]> = {
  account: ['account', 'account name', 'company', 'company name', 'organisation', 'organization', 'domain', 'prospect', 'name'],
  signal: ['signal', 'buying signal', 'trigger', 'intent', 'reason', 'segment', 'campaign', 'source', 'list'],
  contacted_at: ['contacted at', 'contacted', 'contact date', 'first touch', 'first contact', 'outreach date', 'sent at', 'sent', 'date'],
  replied: ['replied', 'reply', 'replies', 'answered', 'responded', 'response'],
  meeting: ['meeting', 'meetings', 'meeting booked', 'booked', 'demo', 'call booked', 'call'],
  won: ['won', 'closed won', 'closed', 'deal', 'signed', 'sale'],
}

const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

function score(header: string, synonyms: string[]): number {
  const h = normalise(header)
  let best = 0
  for (const s of synonyms) {
    if (h === s) best = Math.max(best, 3)
    else if (` ${h} `.includes(` ${s} `)) best = Math.max(best, 2)
  }
  return best
}

export function suggestMapping(table: CsvTable): Mapping {
  const mapping: Mapping = { account: null, signal: null, contacted_at: null, replied: null, meeting: null, won: null }
  const taken = new Set<number>()

  // 1. Match on header names, best matches first.
  const candidates: { field: FieldKey; col: number; score: number }[] = []
  for (const field of FIELD_ORDER) {
    table.headers.forEach((header, col) => {
      const s = score(header, SYNONYMS[field])
      if (s > 0) candidates.push({ field, col, score: s })
    })
  }
  candidates.sort((a, b) => b.score - a.score)
  for (const c of candidates) {
    if (mapping[c.field] !== null || taken.has(c.col)) continue
    mapping[c.field] = c.col
    taken.add(c.col)
  }

  // 2. If account or signal is still missing, look at the values instead.
  //    Account names are almost all different. Signal names repeat a lot.
  const stats = table.headers.map((_, col) => {
    const values = table.rows.map((r) => r[col]).filter((v) => v !== '')
    const distinct = new Set(values).size
    const looksYesNo = values.length > 0 && values.every((v) => typeof parseBool(v) === 'number')
    const looksNumeric = values.length > 0 && values.every((v) => /^[\d\s./:-]+$/.test(v))
    return { col, filled: values.length, distinct, usable: !looksYesNo && !looksNumeric && values.length > 0 }
  })
  const free = () => stats.filter((s) => s.usable && !taken.has(s.col))

  if (mapping.account === null) {
    const best = free()
      .filter((s) => s.distinct / s.filled >= 0.9)
      .sort((a, b) => b.distinct - a.distinct)[0]
    if (best) {
      mapping.account = best.col
      taken.add(best.col)
    }
  }
  if (mapping.signal === null) {
    const best = free()
      .filter((s) => s.distinct >= 2 && s.distinct / s.filled <= 0.5)
      .sort((a, b) => a.distinct - b.distinct)[0]
    if (best) {
      mapping.signal = best.col
      taken.add(best.col)
    }
  }
  return mapping
}

export function missingFields(mapping: Mapping): FieldKey[] {
  return REQUIRED_FIELDS.filter((f) => mapping[f] === null)
}
