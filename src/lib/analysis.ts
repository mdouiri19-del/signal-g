// Step 4: the numbers. Everything on the Results screen comes from the two SQL queries below,
// run by SQLite inside the browser (sql.js).
import type { SqlJsStatic } from 'sql.js'
import { config, type VerdictKey } from '../config'
import type { CleanRow } from './clean'
import { zFor } from './stats'

export interface Totals {
  accounts: number
  replies: number
  meetings: number
  wins: number
  firstContact: string | null
  lastContact: string | null
}

export interface SignalResult {
  signal: string
  accounts: number
  replies: number
  meetings: number
  wins: number
  rate: number // meeting rate, 0 to 1
  low: number // low end of the Wilson interval
  high: number // high end of the Wilson interval
  verdict: VerdictKey
}

export interface Analysis {
  totals: Totals
  overallRate: number
  signals: SignalResult[]
  sql: { totals: string; signals: string }
}

const CREATE_TABLE = `
CREATE TABLE accounts (
  account      TEXT    NOT NULL,
  signal       TEXT    NOT NULL,
  contacted_at TEXT,
  replied      INTEGER NOT NULL,
  meeting      INTEGER NOT NULL,
  won          INTEGER NOT NULL
);`

export const TOTALS_SQL = `-- Key figures for the whole file.
SELECT
  COUNT(*)          AS accounts,
  SUM(replied)      AS replies,
  SUM(meeting)      AS meetings,
  SUM(won)          AS wins,
  MIN(contacted_at) AS first_contact,
  MAX(contacted_at) AS last_contact
FROM accounts;`

const quote = (text: string) => `'${text.replace(/'/g, "''")}'`

/** Builds the ranking query. The numbers and verdict names come from src/config.ts. */
export function buildSignalsSql(): string {
  const z = zFor(config.confidenceLevel).toFixed(6)
  const level = Math.round(config.confidenceLevel * 100)
  const v = config.verdicts
  return `-- Meeting rate per signal with its ${level}% Wilson interval,
-- then a verdict from comparing that interval with the overall meeting rate.
WITH settings AS (
  SELECT ${z} AS z, ${config.minAccounts} AS min_accounts
),
overall AS (
  SELECT 1.0 * SUM(meeting) / COUNT(*) AS overall_rate
  FROM accounts
),
by_signal AS (
  SELECT
    signal,
    COUNT(*)     AS accounts,
    SUM(replied) AS replies,
    SUM(meeting) AS meetings,
    SUM(won)     AS wins,
    1.0 * SUM(meeting) / COUNT(*) AS rate
  FROM accounts
  GROUP BY signal
),
wilson AS (
  SELECT
    by_signal.*,
    (rate + z * z / (2 * accounts)) / (1 + z * z / accounts) AS centre,
    z * SQRT(rate * (1 - rate) / accounts + z * z / (4.0 * accounts * accounts))
      / (1 + z * z / accounts) AS margin
  FROM by_signal, settings
),
ranges AS (
  SELECT
    signal, accounts, replies, meetings, wins, rate,
    CASE WHEN meetings = 0        THEN 0.0 ELSE centre - margin END AS low,
    CASE WHEN meetings = accounts THEN 1.0 ELSE centre + margin END AS high
  FROM wilson
)
SELECT
  ranges.*,
  CASE
    WHEN accounts < min_accounts THEN ${quote(v.needMoreData)}
    WHEN low  > overall_rate     THEN ${quote(v.scale)}
    WHEN high < overall_rate     THEN ${quote(v.stop)}
    ELSE ${quote(v.keepTesting)}
  END AS verdict
FROM ranges, overall, settings
ORDER BY rate DESC, accounts DESC, signal ASC;`
}

function verdictKey(label: string): VerdictKey {
  const found = (Object.keys(config.verdicts) as VerdictKey[]).find((k) => config.verdicts[k] === label)
  if (!found) throw new Error(`Unknown verdict: ${label}`)
  return found
}

export function analyse(SQL: SqlJsStatic, rows: CleanRow[]): Analysis {
  const db = new SQL.Database()
  try {
    db.run(CREATE_TABLE)
    db.run('BEGIN')
    const insert = db.prepare('INSERT INTO accounts VALUES (?, ?, ?, ?, ?, ?)')
    for (const r of rows) insert.run([r.account, r.signal, r.contactedAt, r.replied, r.meeting, r.won])
    insert.free()
    db.run('COMMIT')

    const signalsSql = buildSignalsSql()
    const t = db.exec(TOTALS_SQL)[0].values[0]
    const totals: Totals = {
      accounts: Number(t[0]),
      replies: Number(t[1] ?? 0),
      meetings: Number(t[2] ?? 0),
      wins: Number(t[3] ?? 0),
      firstContact: (t[4] as string | null) ?? null,
      lastContact: (t[5] as string | null) ?? null,
    }

    const result = db.exec(signalsSql)[0]
    const signals: SignalResult[] = (result?.values ?? []).map((v) => ({
      signal: String(v[0]),
      accounts: Number(v[1]),
      replies: Number(v[2]),
      meetings: Number(v[3]),
      wins: Number(v[4]),
      rate: Number(v[5]),
      low: Number(v[6]),
      high: Number(v[7]),
      verdict: verdictKey(String(v[8])),
    }))

    return {
      totals,
      overallRate: totals.accounts > 0 ? totals.meetings / totals.accounts : 0,
      signals,
      sql: { totals: TOTALS_SQL, signals: signalsSql },
    }
  } finally {
    db.close()
  }
}
