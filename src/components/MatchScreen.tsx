import { config, type FieldKey } from '../config'
import type { CleanOptions, CleanResult } from '../lib/clean'
import type { CsvTable } from '../lib/csv'
import { bothReadings, type DateOrder } from '../lib/dates'
import { fill, niceDate, plural, rowList } from '../lib/format'
import { FIELD_ORDER, missingFields, REQUIRED_FIELDS, type Mapping } from '../lib/mapping'

interface Props {
  table: CsvTable
  fileName: string
  mapping: Mapping
  cleaned: CleanResult
  options: CleanOptions
  canContinue: boolean
  onMapping: (mapping: Mapping) => void
  onOptions: (options: CleanOptions) => void
  onContinue: () => void
  onBack: () => void
}

export function MatchScreen(props: Props) {
  const { table, fileName, mapping, cleaned, options, canContinue } = props
  const t = config.texts
  const { issues } = cleaned

  function choose(field: FieldKey, value: string) {
    const col = value === '' ? null : Number(value)
    const next: Mapping = { ...mapping }
    // A column of the file can only be used once: free it if another field had it.
    if (col !== null) for (const f of FIELD_ORDER) if (next[f] === col) next[f] = null
    next[field] = col
    props.onMapping(next)
  }

  const sample = (col: number | null) =>
    col === null
      ? ''
      : table.rows
          .map((r) => r[col])
          .filter((v) => v !== '')
          .slice(0, 3)
          .join(' · ')

  // One line per kind of problem found in the file.
  const lines: { key: string; count: number; text: string; rows?: number[] }[] = [
    { key: 'missing', count: issues.missingKey.length, text: t.checkMissingKey, rows: issues.missingKey },
    {
      key: 'invalid',
      count: issues.invalidValue.length,
      text: fill(t.checkInvalid, { value: issues.invalidValue[0]?.value ?? '' }),
      rows: issues.invalidValue.map((i) => i.row),
    },
    {
      key: 'empty',
      count: issues.emptyOutcome.length,
      text: options.emptyAsZero ? t.checkEmptyAccepted : t.checkEmpty,
      rows: issues.emptyOutcome,
    },
    { key: 'inconsistent', count: issues.inconsistent.length, text: t.checkInconsistent, rows: issues.inconsistent },
    { key: 'date', count: issues.badDate.length, text: t.checkBadDate, rows: issues.badDate },
    {
      key: 'duplicates',
      count: issues.duplicateAccounts.length,
      text: fill(t.checkDuplicates, { value: issues.duplicateAccounts[0] ?? '' }),
    },
  ].filter((line) => line.count > 0)

  const missing = missingFields(mapping)
  const readings = cleaned.dates.example ? bothReadings(cleaned.dates.example) : null
  const askDate = cleaned.dates.order === 'ambiguous' && cleaned.dates.example !== null
  const blocker =
    missing.length > 0
      ? fill(t.matchMissing, { names: missing.map((f) => config.fields[f].name).join(', ') })
      : cleaned.needsDateAnswer
        ? t.matchNeedsDate
        : null

  return (
    <div className="match">
      <h1 tabIndex={-1}>{t.matchTitle}</h1>
      <p className="lead">
        {fileName}, {plural(cleaned.total, 'row')}. {t.matchLead}
      </p>

      <table className="match-table">
        <thead>
          <tr>
            <th scope="col">{t.matchOurs}</th>
            <th scope="col">{t.matchYours}</th>
            <th scope="col" className="sample-head">
              {t.matchSample}
            </th>
          </tr>
        </thead>
        <tbody>
          {FIELD_ORDER.map((field) => {
            const required = REQUIRED_FIELDS.includes(field)
            const id = `map-${field}`
            return (
              <tr key={field}>
                <th scope="row">
                  <label htmlFor={id}>{config.fields[field].name}</label>
                  {!required && <span className="optional"> {t.optional}</span>}
                  <span className="help">{config.fields[field].help}</span>
                </th>
                <td>
                  <select
                    id={id}
                    value={mapping[field] ?? ''}
                    aria-invalid={required && mapping[field] === null ? true : undefined}
                    onChange={(e) => choose(field, e.target.value)}
                  >
                    <option value="">{required ? t.chooseColumn : t.notInFile}</option>
                    {table.headers.map((header, col) => (
                      <option key={col} value={col}>
                        {header}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="sample">{sample(mapping[field])}</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <section className="check" aria-labelledby="check-title">
        <h2 id="check-title">{t.checkTitle}</h2>

        {askDate && readings && (
          <fieldset className="question">
            <legend>{fill(t.dateQuestion, { example: cleaned.dates.example! })}</legend>
            {(['dmy', 'mdy'] as DateOrder[]).map((order) => {
              const reading = readings[order]
              if (!reading) return null
              return (
                <label key={order} className="choice">
                  <input
                    type="radio"
                    name="date-order"
                    checked={options.dateOrder === order}
                    onChange={() => props.onOptions({ ...options, dateOrder: order })}
                  />
                  {fill(order === 'dmy' ? t.dateDayFirst : t.dateMonthFirst, { example: niceDate(reading) })}
                </label>
              )
            })}
          </fieldset>
        )}

        {lines.length === 0 && missing.length === 0 && !askDate && <p className="check-clean">{t.checkClean}</p>}

        {lines.length > 0 && (
          <ul className="check-list">
            {lines.map((line) => (
              <li key={line.key}>
                <span className="check-count">{line.count}</span>
                <div>
                  <p>{line.text}</p>
                  {line.rows && <p className="check-rows">In {rowList(line.rows)}.</p>}
                  {line.key === 'empty' && (
                    <label className="choice">
                      <input
                        type="checkbox"
                        checked={options.emptyAsZero}
                        onChange={(e) => props.onOptions({ ...options, emptyAsZero: e.target.checked })}
                      />
                      {t.emptyAsZero}
                    </label>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="match-foot">
        <p className="match-summary" role="status">
          {blocker ?? fill(t.rowsCounted, { counted: cleaned.rows.length, total: cleaned.total })}
        </p>
        <div className="actions">
          <button type="button" className="button primary" disabled={!canContinue} onClick={props.onContinue}>
            {t.seeResults}
          </button>
          <button type="button" className="button" onClick={props.onBack}>
            {t.back}
          </button>
        </div>
      </div>
    </div>
  )
}
