import { useTranslation } from 'react-i18next'
import { Button } from './ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from './ui/alert-dialog'

export default function BoardAlert({ notice, onClose, onCloseAutoFocus }) {
  const { t } = useTranslation()
  if (!notice) return null

  return (
    <AlertDialog
      open={notice.open}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <AlertDialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <AlertDialogTitle>{t(notice.title)}</AlertDialogTitle>
        <AlertDialogDescription>
          {t(notice.description, { name: notice.name })}
        </AlertDialogDescription>
        <div className="dialog-footer">
          {notice.action && (
            <AlertDialogCancel asChild>
              <Button variant="outline">{t('dialog.cancel')}</Button>
            </AlertDialogCancel>
          )}
          <AlertDialogAction asChild>
            <Button
              variant={notice.destructive ? 'destructive' : 'default'}
              onClick={notice.action}
            >
              {t(notice.confirm ?? 'dialog.ok')}
            </Button>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}
