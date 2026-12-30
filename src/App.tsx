import { useEffect, useMemo, useRef, useState } from 'react'
import type { SqlJsStatic } from 'sql.js'
import { ImportScreen } from './components/ImportScreen'
import { MatchScreen } from './components/MatchScreen'
import { ResultsScreen } from './components/ResultsScreen'
import { config } from './config'
import { analyse } from './lib/analysis'
import { cleanRows, type CleanOptions } from './lib/clean'
import { CsvError, parseCsv, type CsvTable } from './lib/csv'
import { DEMO_FILE_NAME, demoCsv } from './lib/demo'
import { missingFields, suggestMapping, type Mapping } from './lib/mapping'
import { loadSqlite } from './lib/sqlite'

type Step = 'import' | 'match' | 'results'
type Engine = { status: 'loading' } | { status: 'ready'; SQL: SqlJsStatic } | { status: 'error' }

interface Loaded {
  name: string
  isDemo: boolean
  table: CsvTable
}

const NO_OPTIONS: CleanOptions = { emptyAsZero: false, dateOrder: null }

export function App() {
  const t = config.texts
  const [step, setStep] = useState<Step>('import')
  const [engine, setEngine] = useState<Engine>({ status: 'loading' })
  const [file, setFile] = useState<Loaded | null>(null)
  const [mapping, setMapping] = useState<Mapping | null>(null)
  const [options, setOptions] = useState<CleanOptions>(NO_OPTIONS)
  const [reading, setReading] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const main = useRef<HTMLElement>(null)

  // Start the SQL engine as soon as the app opens.
  useEffect(() => {
    let alive = true
    loadSqlite().then(
      (SQL) => alive && setEngine({ status: 'ready', SQL }),
      () => alive && setEngine({ status: 'error' }),
    )
    return () => {
      alive = false
    }
  }, [])

  // On each change of screen, go back to the top and put keyboard focus on the title.
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.scrollTo(0, 0)
    main.current?.querySelector<HTMLElement>('h1')?.focus()
  }, [step])

  const cleaned = useMemo(
    () => (file && mapping ? cleanRows(file.table, mapping, options) : null),
    [file, mapping, options],
  )

  const canSeeResults = !!mapping && !!cleaned && missingFields(mapping).length === 0 && !cleaned.needsDateAnswer

  const analysis = useMemo(() => {
    if (step !== 'results' || !cleaned || !canSeeResults || engine.status !== 'ready') return null
    return analyse(engine.SQL, cleaned.rows)
  }, [step, cleaned, canSeeResults, engine])

  function open(name: string, text: string, isDemo: boolean) {
    try {
      const table = parseCsv(text)
      setFile({ name, isDemo, table })
      setMapping(suggestMapping(table))
      setOptions(NO_OPTIONS)
      setImportError(null)
      setStep(isDemo ? 'results' : 'match')
    } catch (error) {
      setImportError(error instanceof CsvError ? error.message : t.errNotCsv)
    }
  }

  async function openFile(picked: File) {
    setReading(true)
    setImportError(null)
    try {
      open(picked.name, await picked.text(), false)
    } catch {
      setImportError(t.errNotCsv)
    } finally {
      setReading(false)
    }
  }

  const steps: { id: Step; label: string; enabled: boolean }[] = [
    { id: 'import', label: t.stepImport, enabled: true },
    { id: 'match', label: t.stepMatch, enabled: !!file },
    { id: 'results', label: t.stepResults, enabled: canSeeResults },
  ]

  return (
    <div className="page">
      <header className="masthead">
        <p className="brand">
          <strong>{config.productName}</strong>
          <span>{config.tagline}</span>
        </p>
        <nav aria-label="Steps">
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  className="step"
                  aria-current={step === s.id ? 'step' : undefined}
                  disabled={!s.enabled}
                  onClick={() => setStep(s.id)}
                >
                  <span className="step-number">{i + 1}</span>
                  {s.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <main ref={main}>
        {step === 'import' && (
          <ImportScreen
            reading={reading}
            error={importError}
            onFile={openFile}
            onDemo={() => open(DEMO_FILE_NAME, demoCsv(), true)}
          />
        )}
        {step === 'match' && file && mapping && cleaned && (
          <MatchScreen
            table={file.table}
            fileName={file.name}
            mapping={mapping}
            cleaned={cleaned}
            options={options}
            canContinue={canSeeResults}
            onMapping={setMapping}
            onOptions={setOptions}
            onContinue={() => setStep('results')}
            onBack={() => setStep('import')}
          />
        )}
        {step === 'results' && file && cleaned && (
          <ResultsScreen
            fileName={file.name}
            isDemo={file.isDemo}
            engine={engine.status}
            analysis={analysis}
            total={cleaned.total}
            onReview={() => setStep('match')}
          />
        )}
      </main>
    </div>
  )
}
