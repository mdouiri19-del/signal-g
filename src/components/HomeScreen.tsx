// The home page: a title, two buttons, a live preview of the product, and the tools it is built with.
import { siGithub, siReact, siRender, siSqlite, siTypescript, siVite, type SimpleIcon } from 'simple-icons'
import type { Engine } from '../App'
import { config } from '../config'
import { fill } from '../lib/format'
import { Tour } from './Tour'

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

      {engine.status === 'ready' && <Tour SQL={engine.SQL} />}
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

      <div className="band">
        <div className="band-group">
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
        <div className="band-group">
          <span>{h.hostTitle}</span>
          <ul>
            <li>
              <Logo icon={siRender} />
              {siRender.title}
            </li>
          </ul>
        </div>
        {config.repoUrl && (
          <div className="band-group">
            <span>{h.codeTitle}</span>
            <a href={config.repoUrl}>
              <Logo icon={siGithub} />
              {siGithub.title}
            </a>
          </div>
        )}
      </div>

      <footer className="home-foot">
        <p>{h.footer}</p>
        {config.author && <p>{config.author}</p>}
      </footer>
    </div>
  )
}
