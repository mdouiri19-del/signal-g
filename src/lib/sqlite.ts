// Loads SQLite (sql.js) in the browser. The .wasm file is the database engine itself.
import initSqlJs, { type SqlJsStatic } from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url'

let loading: Promise<SqlJsStatic> | null = null

export function loadSqlite(): Promise<SqlJsStatic> {
  loading ??= initSqlJs({ locateFile: () => wasmUrl, useOldExtensionFunctions: false })
  loading.catch(() => {
    loading = null // allow a retry after a failure
  })
  return loading
}
