import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ChevronDown,
  Database,
  Download,
  Globe,
  Trash2,
  Upload,
} from 'lucide-react'
import { Button } from './ui/button'
import ThemeSelect from './ThemeSelect'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'

export default function Toolbar({
  onImport,
  onExport,
  onClear,
  dataButtonRef,
}) {
  const { t, i18n } = useTranslation()
  const fileInput = useRef(null)

  function changeLanguage(language) {
    i18n.changeLanguage(language)
    try {
      localStorage.setItem('app-language', language)
    } catch (error) {
      console.error('Error saving language setting:', error)
    }
  }

  return (
    <header className="toolbar">
      <div className="page-width toolbar-inner">
        <div className="wordmark" lang="en">
          <span className="brand-mark">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 15H22 M18 11L22 15L18 19" />
              <path d="M9 22V2 M5 6L9 2L13 6" />
            </svg>
          </span>
          Todo
        </div>
        <div className="toolbar-actions">
          <ThemeSelect />
          <Select value={i18n.resolvedLanguage} onValueChange={changeLanguage}>
            <SelectTrigger
              className="language-trigger"
              aria-label={t('toolbar.language')}
              title={t('toolbar.language')}
            >
              <Globe size={16} aria-hidden="true" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="zh">中文</SelectItem>
              <SelectItem value="en">English</SelectItem>
            </SelectContent>
          </Select>
          <span className="toolbar-divider" aria-hidden="true" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                ref={dataButtonRef}
                aria-label={t('toolbar.data')}
                variant="outline"
                className="data-button"
              >
                <Database />
                <span>{t('toolbar.data')}</span>
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => fileInput.current?.click()}>
                <Upload />
                {t('toolbar.import')}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onExport}>
                <Download />
                {t('toolbar.export')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="danger-item" onSelect={onClear}>
                <Trash2 />
                {t('toolbar.clear')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="toolbar-divider" aria-hidden="true" />
          <a
            href="https://github.com/lazyatwell/todo"
            target="_blank"
            rel="noopener noreferrer"
            className="github-link"
            title="GitHub Repository"
          >
            <svg height="24" viewBox="0 0 16 16" width="24" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
              ></path>
            </svg>
          </a>
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={onImport}
          />
        </div>
      </div>
    </header>
  )
}
