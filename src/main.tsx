import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// The typeface, in the two weights the design uses (regular and semi-bold).
import '@fontsource/schibsted-grotesk/400.css'
import '@fontsource/schibsted-grotesk/600.css'
import './styles.css'
import { App } from './App'
import { config } from './config'

// Hand the colour and the typeface from config.ts to the stylesheet.
document.documentElement.style.setProperty('--accent', config.accentColor)
document.documentElement.style.setProperty('--font', `'${config.fontFamily}'`)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
