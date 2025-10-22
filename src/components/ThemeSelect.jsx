import { useLayoutEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { THEME_COLORS } from '@/constants/themes'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'

const defaultTheme = THEME_COLORS.sky
const preferenceKey = 'app-theme'
const themes = Object.entries(THEME_COLORS)

function readTheme() {
  try {
    const saved = localStorage.getItem(preferenceKey)?.toUpperCase()
    return Object.values(THEME_COLORS).includes(saved) ? saved : defaultTheme
  } catch {
    return defaultTheme
  }
}

export default function ThemeSelect() {
  const { t } = useTranslation()
  const [theme, setTheme] = useState(readTheme)

  useLayoutEffect(() => {
    // Radix renders menus and dialogs in portals outside the app container.
    document.documentElement.style.setProperty('--primary', theme)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme)
  }, [theme])

  function changeTheme(color) {
    setTheme(color)
    try {
      localStorage.setItem(preferenceKey, color)
    } catch {
      // The selection still applies for this visit if storage is unavailable.
    }
  }

  return (
    <Select value={theme} onValueChange={changeTheme}>
      <SelectTrigger
        className="theme-trigger"
        aria-label={t('toolbar.theme')}
        title={t('toolbar.theme')}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {themes.map(([name, color]) => (
          <SelectItem key={color} value={color} textValue={t(`themes.${name}`)}>
            <span className="theme-choice">
              <span
                className="theme-swatch"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              <span className="theme-name">{t(`themes.${name}`)}</span>
              <span className="theme-hex">{color}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
