// The home page. Its chart is not a picture: it is the real Results chart, computed from the demo file.
import { useMemo } from 'react'
import { siGithub, siReact, siSqlite, siTypescript, siVite, type SimpleIcon } from 'simple-icons'
import type { Engine } from '../App'
import { config } from '../config'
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

// The tools this app is really built with. Their official logos come from the simple-icons package.
const STACK: SimpleIcon[] = [siReact, siTypescript, siVite, siSqlite]

function Logo({ icon }: { icon: SimpleIcon }) {
  return (
    <svg className="logo" viewBox="0 0 24 24" aria-hidden="true">
      <path d={icon.path} />
    </svg>
  )
}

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
        {demo && <SignalChart analysis={demo} compact />}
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

      <ol className="home-steps">
        {[t.stepImport, t.stepMatch, t.stepResults].map((name, i) => (
          <li key={name}>
            <span className="home-step-number">{i + 1}</span>
            <p>
              <strong>{name}</strong>
              {h.steps[i]}
            </p>
          </li>
        ))}
      </ol>

      <footer className="home-foot">
        <div className="stack">
          <span>{h.stackTitle}</span>
          <ul>
            {STACK.map((icon) => (
              <li key={icon.slug}>
                <Logo icon={icon} />
                {icon.title}
              </li>
            ))}
          </ul>
        </div>
        <p className="home-sign">
          <span>{h.footer}</span>
          {config.author && <span>{config.author}</span>}
          {config.repoUrl && (
            <a href={config.repoUrl}>
              <Logo icon={siGithub} />
              {h.sourceLink}
            </a>
          )}
        </p>
      </footer>
    </div>
  )
}
