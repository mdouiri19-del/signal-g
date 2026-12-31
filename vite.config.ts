import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { config } from './src/config.ts'

// Fills the product name and tagline into index.html from src/config.ts,
// so they are written in one place only.
function htmlFromConfig(): Plugin {
  // The tab icon: a dot on its range bar, crossed by the average line. Drawn here so it uses the accent colour.
  const icon =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#fff"/>` +
    `<rect x="5" y="15" width="22" height="2" fill="#141414"/><circle cx="19" cy="16" r="5" fill="#141414"/>` +
    `<rect x="10" y="3" width="2" height="26" fill="${config.accentColor}"/></svg>`
  const confidence = Math.round(config.confidenceLevel * 100)
  const description = config.home.lead.replace('{confidence}', String(confidence))
  return {
    name: 'html-from-config',
    transformIndexHtml(html) {
      return html
        .replaceAll('%PRODUCT_NAME%', config.productName)
        .replaceAll('%TAGLINE%', config.tagline)
        .replaceAll('%DESCRIPTION%', description)
        .replaceAll('%SHARE_IMAGE%', `${config.siteUrl}/share.jpg`)
        .replaceAll('%ICON%', `data:image/svg+xml,${encodeURIComponent(icon)}`)
    },
  }
}

export default defineConfig({
  plugins: [react(), htmlFromConfig()],
})
