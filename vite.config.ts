import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { config } from './src/config.ts'

// Fills the product name and tagline into index.html from src/config.ts,
// so they are written in one place only.
function htmlFromConfig(): Plugin {
  return {
    name: 'html-from-config',
    transformIndexHtml(html) {
      return html
        .replaceAll('%PRODUCT_NAME%', config.productName)
        .replaceAll('%TAGLINE%', config.tagline)
    },
  }
}

export default defineConfig({
  plugins: [react(), htmlFromConfig()],
})
