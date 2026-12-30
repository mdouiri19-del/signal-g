// Small helpers to turn numbers into text.

/** 0.1702 -> "17.0%" */
export function pct(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

/** Replaces {name} in a template with the matching value. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  )
}

/** 1 -> "1 account", 52 -> "52 accounts" */
export function plural(count: number, word: string): string {
  return `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`
}

/** Shortens a long list of row numbers: "rows 4, 9, 12 and 7 more" */
export function rowList(rows: number[], max = 6): string {
  const shown = rows.slice(0, max).join(', ')
  const rest = rows.length - max
  const label = rows.length === 1 ? 'row' : 'rows'
  return rest > 0 ? `${label} ${shown} and ${rest} more` : `${label} ${shown}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-09-03" -> "3 Sep 2026" */
export function niceDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}
