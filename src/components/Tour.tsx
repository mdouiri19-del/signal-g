// The animated preview on the home page.
// It is not a video or a picture: it shows the three real screens, filled with the demo file,
// and walks through them once (Import, Match columns, Results).
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import type { SqlJsStatic } from 'sql.js'
import { config } from '../config'
import { analyse } from '../lib/analysis'
import { cleanRows } from '../lib/clean'
import { parseCsv } from '../lib/csv'
import { DEMO_FILE_NAME, demoCsv } from '../lib/demo'
import { suggestMapping } from '../lib/mapping'
import { ImportScreen } from './ImportScreen'
import { MatchScreen } from './MatchScreen'
import { ResultsScreen } from './ResultsScreen'

const HOLD = 2400 // how long each of the first two screens stays, in milliseconds
const LAST = 2
const nothing = () => {}

export function Tour({ SQL }: { SQL: SqlJsStatic }) {
  const t = config.texts
  const h = config.home
  const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const [screen, setScreen] = useState(still ? LAST : 0)
  const [playing, setPlaying] = useState(!still)
  const [run, setRun] = useState(0) // changes on Replay, so the animations start again

  const demo = useMemo(() => {
    const table = parseCsv(demoCsv())
    const mapping = suggestMapping(table)
    const options = { emptyAsZero: false, dateOrder: null }
    const cleaned = cleanRows(table, mapping, options)
    return { table, mapping, options, cleaned, analysis: analyse(SQL, cleaned.rows) }
  }, [SQL])

  // While playing, move to the next screen after a pause, and stop on Results.
  useEffect(() => {
    if (!playing) return
    if (screen === LAST) {
      setPlaying(false)
      return
    }
    const timer = window.setTimeout(() => setScreen(screen + 1), HOLD)
    return () => window.clearTimeout(timer)
  }, [playing, screen])

  const tabs = [t.stepImport, t.stepMatch, t.stepResults]

  return (
    <section className="tour" aria-label={h.tourLabel}>
      <div className="tour-bar">
        <ol className="steps">
          {tabs.map((label, i) => (
            <li key={label}>
              <button
                type="button"
                className="step tour-tab"
                aria-current={screen === i ? 'step' : undefined}
                data-playing={(playing && screen === i && i < LAST) || undefined}
                style={{ '--hold': `${HOLD}ms` } as CSSProperties}
                onClick={() => {
                  setPlaying(false)
                  setScreen(i)
                }}
              >
                <span className="step-number">{i + 1}</span>
                {label}
              </button>
            </li>
          ))}
        </ol>
        <p className="tour-meta">
          <strong>{t.demoNotice}</strong>
          {!still && (
            <button
              type="button"
              className="link"
              onClick={() => {
                setRun(run + 1)
                setScreen(0)
                setPlaying(true)
              }}
            >
              {h.replay}
            </button>
          )}
        </p>
      </div>

      {/* `inert` keeps the preview out of reach of the keyboard and of screen readers: it is an illustration. */}
      <div className="tour-view" inert aria-hidden="true">
        <div className="tour-screen" key={`${run}-${screen}`}>
          {screen === 0 && <ImportScreen reading={false} error={null} onFile={nothing} onDemo={nothing} />}
          {screen === 1 && (
            <MatchScreen
              table={demo.table}
              fileName={DEMO_FILE_NAME}
              mapping={demo.mapping}
              cleaned={demo.cleaned}
              options={demo.options}
              canContinue
              onMapping={nothing}
              onOptions={nothing}
              onContinue={nothing}
              onBack={nothing}
            />
          )}
          {screen === 2 && (
            <ResultsScreen
              fileName={DEMO_FILE_NAME}
              isDemo
              engine="ready"
              analysis={demo.analysis}
              total={demo.cleaned.total}
              onReview={nothing}
            />
          )}
        </div>
      </div>
    </section>
  )
}
