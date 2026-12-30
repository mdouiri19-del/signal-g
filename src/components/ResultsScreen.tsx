import { useState } from 'react'
import { config } from '../config'
import type { Analysis } from '../lib/analysis'
import { fill, niceDate, pct, plural } from '../lib/format'
import { SignalChart } from './SignalChart'

interface Props {
  fileName: string
  isDemo: boolean
  engine: 'loading' | 'ready' | 'error'
  analysis: Analysis | null
  total: number
  onReview: () => void
}

export function ResultsScreen({ fileName, isDemo, engine, analysis, total, onReview }: Props) {
  const t = config.texts
  const [showSql, setShowSql] = useState(false)

  if (engine === 'error') {
    return (
      <div className="results">
        <h1 tabIndex={-1}>{t.resultsTitle}</h1>
        <p className="error" role="alert">
          {t.errEngine}
        </p>
      </div>
    )
  }
  if (!analysis) {
    return (
      <div className="results">
        <h1 tabIndex={-1}>{t.resultsTitle}</h1>
        <p className="status" role="status">
          {t.loadingEngine}
        </p>
      </div>
    )
  }

  const { totals } = analysis
  if (totals.accounts === 0) {
    return (
      <div className="results">
        <h1 tabIndex={-1}>{t.resultsTitle}</h1>
        <p className="error" role="alert">
          {t.errNoUsableRows}
        </p>
        <button type="button" className="button" onClick={onReview}>
          {t.review}
        </button>
      </div>
    )
  }

  const share = (count: number) => pct(count / totals.accounts)
  const excluded = total - totals.accounts

  return (
    <div className="results">
      <div className="results-title">
        <h1 tabIndex={-1}>{t.resultsTitle}</h1>
        <p className="source">
          {fileName}
          {isDemo && <strong> {t.demoNotice}</strong>}
        </p>
      </div>

      <dl className="figures">
        <div>
          <dt>{t.figAccounts}</dt>
          <dd>{totals.accounts.toLocaleString('en-US')}</dd>
          <dd className="figure-note">
            {totals.firstContact && totals.lastContact
              ? fill(t.figPeriod, { from: niceDate(totals.firstContact), to: niceDate(totals.lastContact) })
              : fill(t.figSignals, { count: plural(analysis.signals.length, 'signal') })}
          </dd>
        </div>
        <div>
          <dt>{t.figReplied}</dt>
          <dd>{totals.replies.toLocaleString('en-US')}</dd>
          <dd className="figure-note">{fill(t.figShare, { rate: share(totals.replies) })}</dd>
        </div>
        <div>
          <dt>{t.figMeetings}</dt>
          <dd>{totals.meetings.toLocaleString('en-US')}</dd>
          <dd className="figure-note average-note">{fill(t.figAverage, { rate: share(totals.meetings) })}</dd>
        </div>
        <div>
          <dt>{t.figWon}</dt>
          <dd>{totals.wins.toLocaleString('en-US')}</dd>
          <dd className="figure-note">{fill(t.figShare, { rate: share(totals.wins) })}</dd>
        </div>
      </dl>

      <SignalChart analysis={analysis} />

      <div className="results-foot">
        <div className="method">
          <p>{fill(t.methodNote, { confidence: Math.round(config.confidenceLevel * 100) })}</p>
          <p>
            {fill(t.resultsRows, { total, file: fileName, counted: totals.accounts, excluded })}{' '}
            {excluded > 0 && (
              <button type="button" className="link" onClick={onReview}>
                {t.review}
              </button>
            )}
          </p>
        </div>
        <button
          type="button"
          className="button"
          aria-expanded={showSql}
          aria-controls="sql"
          onClick={() => setShowSql(!showSql)}
        >
          {showSql ? t.hideSql : t.viewSql}
        </button>
      </div>

      {showSql && (
        <section id="sql" className="sql" aria-label="SQL">
          <p className="note">{t.sqlNote}</p>
          <pre tabIndex={0}>{analysis.sql.totals}</pre>
          <pre tabIndex={0}>{analysis.sql.signals}</pre>
        </section>
      )}
    </div>
  )
}
