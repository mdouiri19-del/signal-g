import { useRef, useState, type DragEvent } from 'react'
import { config } from '../config'
import { FIELD_ORDER } from '../lib/mapping'

interface Props {
  reading: boolean
  error: string | null
  onFile: (file: File) => void
  onDemo: () => void
}

export function ImportScreen({ reading, error, onFile, onDemo }: Props) {
  const t = config.texts
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  function drop(event: DragEvent) {
    event.preventDefault()
    setOver(false)
    const file = event.dataTransfer.files[0]
    if (file) onFile(file)
  }

  return (
    <div className="import">
      <section className="import-main">
        <h1 tabIndex={-1}>{t.importTitle}</h1>
        <p className="lead">{t.importLead}</p>

        <div
          className="drop"
          data-over={over || undefined}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={drop}
        >
          <p className="drop-prompt">{over ? t.dropActive : t.dropPrompt}</p>
          <div className="actions">
            <button type="button" className="button primary" onClick={() => input.current?.click()} disabled={reading}>
              {t.chooseFile}
            </button>
            <button type="button" className="button" onClick={onDemo} disabled={reading}>
              {t.tryDemo}
            </button>
          </div>
          <input
            ref={input}
            type="file"
            accept=".csv,text/csv,text/plain"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onFile(file)
              e.target.value = '' // lets the user pick the same file again
            }}
          />
        </div>

        <p className="status" role="status">
          {reading ? t.reading : ''}
        </p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <p className="note">{t.privacyNote}</p>
      </section>

      <section className="import-spec" aria-labelledby="spec-title">
        <h2 id="spec-title">{t.formatTitle}</h2>
        <dl className="spec">
          {FIELD_ORDER.map((field) => (
            <div key={field}>
              <dt>{config.fields[field].name}</dt>
              <dd>{config.fields[field].help}</dd>
            </div>
          ))}
        </dl>
        <p className="note">{t.formatNote}</p>
      </section>
    </div>
  )
}
