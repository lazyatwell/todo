import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, ListPlus } from 'lucide-react'
import { QUADRANT_DETAILS, QUADRANT_LABEL_KEYS } from '@/constants/quadrants'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import { Dialog, DialogClose, DialogContent, DialogTitle } from './ui/dialog'
import { Input } from './ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'
import QuadrantIcon from './QuadrantIcon'

export default function TodoDialog({
  open,
  onOpenChange,
  draft,
  setDraft,
  onAdd,
  onCloseAutoFocus,
}) {
  const { t } = useTranslation()
  const input = useRef(null)
  function update(field, value) {
    setDraft((previous) => ({ ...previous, [field]: value }))
  }

  function submit(event) {
    event.preventDefault()
    onAdd(input.current.getBoundingClientRect())
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={t('actions.close')}
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          input.current?.focus({ preventScroll: true })
        }}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <div className="dialog-heading">
          <span className="dialog-emblem">
            <ListPlus />
          </span>
          <DialogTitle>{t('dialog.addTodo')}</DialogTitle>
        </div>
        <form onSubmit={submit} className="task-form">
          <div className="form-field">
            <div className="field-label">
              <label htmlFor="todo-name">{t('dialog.todoName')}</label>
              <span className="character-count">{draft.name.length} / 50</span>
            </div>
            <Input
              ref={input}
              id="todo-name"
              autoComplete="off"
              placeholder={t('dialog.todoNamePlaceholder')}
              value={draft.name}
              onChange={(event) => update('name', event.target.value)}
              maxLength={50}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="todo-category">{t('dialog.todoCategory')}</label>
            <Select
              value={draft.category}
              onValueChange={(value) => update('category', value)}
            >
              <SelectTrigger id="todo-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(QUADRANT_DETAILS).map(([id, { code }]) => (
                  <SelectItem
                    key={id}
                    value={id}
                    textValue={t(QUADRANT_LABEL_KEYS[id])}
                  >
                    <span className="quadrant-choice" data-tone={id}>
                      <QuadrantIcon quadrant={id} size={16} />
                      <span className="quadrant-code">{code}</span>
                      {t(QUADRANT_LABEL_KEYS[id])}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="completed-field">
            <Checkbox
              id="todo-completed"
              checked={draft.completed}
              onCheckedChange={(value) => update('completed', value === true)}
            />
            <label htmlFor="todo-completed">{t('dialog.todoCompleted')}</label>
          </div>
          <div className="dialog-footer">
            <DialogClose asChild>
              <Button variant="outline">{t('dialog.cancel')}</Button>
            </DialogClose>
            <Button type="submit" disabled={!draft.name.trim()}>
              <Check />
              {t('dialog.confirm')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
