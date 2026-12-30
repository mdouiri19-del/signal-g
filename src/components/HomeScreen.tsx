// The home page. Its chart is not a picture: it is the real Results chart, computed from the demo file.
import { useMemo } from 'react'
import type { Engine } from '../App'
import { config, type VerdictKey } from '../config'
import { analyse } from '../lib/analysis'
import { cleanRows } from '../lib/clean'
import { parseCsv } from '../lib/csv'
import { demoCsv } from '../lib/demo'
import { fill } from '../lib/format'
import { suggestMapping } from '../lib/mapping'
import { SignalChart } from './SignalChart'

interface Props {
  engine: Engine
  toolHref: string
  onOpen: () => void
  onDemo: () => void
}

// The order in which the rules are checked.
const RULE_ORDER: VerdictKey[] = ['needMoreData', 'scale', 'stop', 'keepTesting']

export function HomeScreen({ engine, toolHref, onOpen, onDemo }: Props) {
  const h = config.home
  const t = config.texts
  const confidence = Math.round(config.confidenceLevel * 100)

  const demo = useMemo(() => {
    if (engine.status !== 'ready') return null
    const table = parseCsv(demoCsv())
    const cleaned = cleanRows(table, suggestMapping(table), { emptyAsZero: false, dateOrder: null })
    return analyse(engine.SQL, cleaned.rows)
  }, [engine])

  return (
    <div className="home">
      <section className="home-top">
        <h1 tabIndex={-1}>{h.title}</h1>
        <p className="lead">{fill(h.lead, { confidence })}</p>
        <div className="actions">
          <button type="button" className="button primary" onClick={onDemo}>
            {t.tryDemo}
          </button>
          <a className="button" href={toolHref} onClick={onOpen}>
            {h.openTool}
          </a>
        </div>
        <p className="note">{t.privacyNote}</p>
      </section>

      <section className="home-demo" aria-labelledby="demo-title">
        <div className="home-demo-head">
          <h2 id="demo-title">{h.demoTitle}</h2>
          <p className="note">
            {demo && fill(h.demoNote, { accounts: demo.totals.accounts, meetings: demo.totals.meetings })}{' '}
            <strong>{t.demoNotice}</strong>
          </p>
        </div>
        {demo && <SignalChart analysis={demo} />}
        {engine.status === 'loading' && (
          <p className="status" role="status">
            {t.loadingEngine}
          </p>
        )}
        {engine.status === 'error' && (
          <p className="error" role="alert">
            {t.errEngine}
          </p>
        )}
      </section>

      <div className="home-notes">
        <section aria-labelledby="rules-title">
          <h2 id="rules-title">{h.rulesTitle}</h2>
          <ol className="ruled">
            {RULE_ORDER.map((key, i) => (
              <li key={key}>
                <span className="ruled-number">{i + 1}</span>
                <p>
                  <strong>{config.verdicts[key]}</strong>
                  {fill(h.rules[key], { min: config.minAccounts })}
                </p>
              </li>
            ))}
          </ol>
          <p className="note">{fill(h.rulesNote, { confidence })}</p>
        </section>

        <section aria-labelledby="steps-title">
          <h2 id="steps-title">{h.stepsTitle}</h2>
          <ol className="ruled">
            {[t.stepImport, t.stepMatch, t.stepResults].map((name, i) => (
              <li key={name}>
                <span className="ruled-number">{i + 1}</span>
                <p>
                  <strong>{name}</strong>
                  {h.steps[i]}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="limits-title">
          <h2 id="limits-title">{h.limitsTitle}</h2>
          <ul className="ruled">
            {h.limits.map((limit) => (
              <li key={limit}>
                <p>{limit}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="home-foot">
        <p>{h.footer}</p>
        <p>
          {config.author}
          {config.author && config.repoUrl && ' · '}
          {config.repoUrl && <a href={config.repoUrl}>{h.sourceLink}</a>}
        </p>
      </footer>
    </div>
  )
}
