import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Hand, X } from 'lucide-react'
import { Button } from './ui/button'

const hintKey = 'mobile-drag-hint-shown'

export default function MobileDragHint() {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(() => {
    try {
      return (
        window.matchMedia('(pointer: coarse)').matches &&
        !localStorage.getItem(hintKey)
      )
    } catch {
      return false
    }
  })

  function dismiss() {
    setVisible(false)
    try {
      localStorage.setItem(hintKey, 'true')
    } catch {
      // The hint can still be dismissed when browser storage is unavailable.
    }
  }

  useEffect(() => {
    if (!visible) return
    const timer = window.setTimeout(dismiss, 5000)
    return () => window.clearTimeout(timer)
  }, [visible])

  if (!visible) return null
  return (
    <aside className="mobile-drag-hint">
      <Hand aria-hidden="true" />
      <span>{t('hints.dragDescription')}</span>
      <Button
        size="icon"
        variant="ghost"
        onClick={dismiss}
        aria-label={t('actions.close')}
      >
        <X />
      </Button>
    </aside>
  )
}
