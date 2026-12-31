// The signature element: one line per signal.
// A dot for the meeting rate, a bar for its range, and one vertical line for the average of the file.
import { config } from '../config'
import type { Analysis, SignalResult } from '../lib/analysis'
import { fill, pct, plural } from '../lib/format'

/** Picks a round maximum and evenly spaced ticks for the scale. */
function scale(max: number): { top: number; ticks: number[] } {
  const step = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25].find((s) => Math.ceil(max / s) <= 7) ?? 0.25
  const count = Math.max(1, Math.ceil(max / step - 1e-9))
  return { top: Math.min(1, count * step), ticks: Array.from({ length: count + 1 }, (_, i) => Math.min(1, i * step)) }
}

function explain(s: SignalResult, average: number): string {
  return fill(config.explanations[s.verdict], {
    meetings: s.meetings,
    accounts: plural(s.accounts, 'account'),
    min: config.minAccounts,
    low: pct(s.low),
    high: pct(s.high),
    average: pct(average),
  })
}

/** `compact` shows the short version used on the home page: no sentence, fewer counts. */
export function SignalChart({ analysis, compact = false }: { analysis: Analysis; compact?: boolean }) {
  const t = config.texts
  const average = analysis.overallRate
  const { top, ticks } = scale(Math.max(average, ...analysis.signals.map((s) => s.high)))
  const at = (value: number) => `${(value / top) * 100}%`

  return (
    <section className="chart" data-compact={compact || undefined} aria-label={t.resultsTitle}>
      <div className="chart-row chart-head" aria-hidden="true">
        <span className="c-name">{t.colSignal}</span>
        <span className="c-counts">
          <span className="c-acc">{t.colAccounts}</span>
          <span className="c-rep">{t.colReplied}</span>
          <span className="c-meet">{t.colMeetings}</span>
          <span className="c-won">{t.colWon}</span>
        </span>
        <div className="c-plot">
          <div className="track">
            <span className="average-label" data-flip={average / top > 0.6 || undefined} style={{ left: at(average) }}>
              {t.averageLabel} {pct(average)}
            </span>
            <span className="average-line" style={{ left: at(average) }} />
            {ticks.map((tick, i) => (
              <span
                key={tick}
                className="tick"
                data-edge={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : undefined}
                style={{ left: at(tick) }}
              >
                {Math.round(tick * 100)}
                {i === ticks.length - 1 ? '%' : ''}
              </span>
            ))}
          </div>
        </div>
        <span className="c-rate">{t.colRate}</span>
        <span className="c-verdict">{t.colVerdict}</span>
      </div>

      <ol className="chart-rows">
        {analysis.signals.map((s, i) => (
          <li key={s.signal} className="chart-row" data-verdict={s.verdict}>
            <p className="c-name">
              <span className="rank">{i + 1}</span>
              <span>{s.signal}</span>
            </p>
            <p className="c-counts">
              <span className="c-acc">
                {s.accounts} <i>{s.accounts === 1 ? 'account' : 'accounts'}</i>
              </span>
              <span className="c-rep">
                {s.replies} <i>replied</i>
              </span>
              <span className="c-meet">
                {s.meetings} <i>{s.meetings === 1 ? 'meeting' : 'meetings'}</i>
              </span>
              <span className="c-won">
                {s.wins} <i>won</i>
              </span>
            </p>
            <div
              className="c-plot"
              role="img"
              aria-label={`${pct(s.rate)} meeting rate, range ${pct(s.low)} to ${pct(s.high)}, average ${pct(average)}`}
            >
              <div className="track">
                {ticks.map((tick) => (
                  <span key={tick} className="gridline" style={{ left: at(tick) }} />
                ))}
                <span className="average-line" style={{ left: at(average) }} />
                <span className="range" style={{ left: at(s.low), width: at(s.high - s.low) }} />
                <span className="dot" style={{ left: at(s.rate) }} />
              </div>
            </div>
            <p className="c-rate">
              <strong>{pct(s.rate)}</strong>
              <span>
                {pct(s.low).replace('%', '')} to {pct(s.high)}
              </span>
            </p>
            <p className="c-verdict">{config.verdicts[s.verdict]}</p>
            {!compact && <p className="c-why">{explain(s, average)}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}
