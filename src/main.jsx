import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './i18n'
import { THEME_COLORS } from './constants/themes'

// The quadrant palette is also used by dialogs and drag previews in portals.
for (const [name, color] of Object.entries(THEME_COLORS)) {
  document.documentElement.style.setProperty(`--palette-${name}`, color)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
