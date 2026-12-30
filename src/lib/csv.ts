// Step 1: turn the text of a file into a table (headers + rows of cells).
import Papa from 'papaparse'
import { config } from '../config'
import { fill, plural } from './format'

/** An error we can show to the user as is. */
export class CsvError extends Error {}

export interface CsvTable {
  headers: string[]
  rows: string[][] // every row has exactly one cell per header
}

const REQUIRED = Object.values(config.fields)
  .map((f) => f.name)
  .filter((name) => name !== config.fields.contacted_at.name)

export function parseCsv(input: string): CsvTable {
  const t = config.texts
  // Images, PDFs and Excel files contain "null" bytes. A real CSV never does.
  if (input.includes('\u0000')) throw new CsvError(t.errNotCsv)

  const text = input.replace(/^\uFEFF/, '')
  if (text.trim() === '') throw new CsvError(t.errEmpty)

  const parsed = Papa.parse<string[]>(text, {
    delimitersToGuess: [',', ';'],
    skipEmptyLines: 'greedy',
  })

  const quoteError = parsed.errors.find((e) => e.type === 'Quotes')
  if (quoteError) throw new CsvError(fill(t.errQuotes, { row: (quoteError.row ?? 0) + 1 }))

  const [first, ...rest] = parsed.data
  if (!first) throw new CsvError(t.errEmpty)

  const headers = first.map((h, i) => (h ?? '').trim() || `Column ${i + 1}`)
  if (headers.length < REQUIRED.length) {
    throw new CsvError(
      fill(t.errTooFewColumns, { found: plural(headers.length, 'column'), needed: REQUIRED.length, names: REQUIRED.join(', ') }),
    )
  }
  if (rest.length === 0) throw new CsvError(t.errNoRows)

  const rows = rest.map((cells) => headers.map((_, i) => (cells[i] ?? '').trim()))
  return { headers, rows }
}
