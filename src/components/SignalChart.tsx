// The signature element: one line per signal.
// A dot for the meeting rate, a bar for its range, and one vertical line for the average of the file.
import { useEffect, useState, type CSSProperties } from 'react'
import { config } from '../config'
import type { Analysis, SignalResult } from '../lib/analysis'
import { fill, pct, plural } from '../lib/format'

/** Picks a round maximum and evenly spaced ticks for the scale. */
function scale(max: number): { top: number; ticks: number[] } {
  const step = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25].find((s) => Math.ceil(max / s) <= 7) ?? 0.25
  const count = Math.max(1, Math.ceil(max / step - 1e-9))
  return { top: Math.min(1, count * step), ticks: Array.from({ length: count + 1 }, (_, i) => Math.min(1, i * step)) }
}

/** Counts from 0 up to `target` once, when the chart appears. Skipped if the user asked for less motion. */
function useCountUp(target: number, delay: number): number {
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [value, setValue] = useState(still ? target : 0)
  useEffect(() => {
    if (still) {
      setValue(target)
      return
    }
    let frame = 0
    const start = performance.now() + delay
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 700))
      setValue(target * (1 - Math.pow(1 - t, 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, delay, still])
  return value
}

function Rate({ value, delay }: { value: number; delay: number }) {
  return <strong>{pct(useCountUp(value, delay))}</strong>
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

export function SignalChart({ analysis }: { analysis: Analysis }) {
  const t = config.texts
  const average = analysis.overallRate
  const { top, ticks } = scale(Math.max(average, ...analysis.signals.map((s) => s.high)))
  const at = (value: number) => `${(value / top) * 100}%`

  return (
    <section className="chart" aria-label={t.resultsTitle}>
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
          <li
            key={s.signal}
            className="chart-row"
            data-verdict={s.verdict}
            style={
              {
                '--i': i, // row number: each row starts drawing a little after the one above
                '--o': s.high > s.low ? `${((s.rate - s.low) / (s.high - s.low)) * 100}%` : '50%', // the bar grows out from its dot
              } as CSSProperties
            }
          >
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
              <Rate value={s.rate} delay={i * 70} />
              <span>
                {pct(s.low).replace('%', '')} to {pct(s.high)}
              </span>
            </p>
            <p className="c-verdict">{config.verdicts[s.verdict]}</p>
            <p className="c-why">{explain(s, average)}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
