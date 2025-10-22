import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ContextMenu } from 'radix-ui'
import { GripVertical, Trash2 } from 'lucide-react'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'

export default function SortableItem({
  todo,
  quadrant,
  onToggle,
  onDelete,
  covered = false,
  arriving = false,
}) {
  const { t } = useTranslation()
  const {
    attributes,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: todo.id,
    data: { quadrant },
    disabled: { draggable: covered, droppable: covered },
  })
  const row = useRef(null)
  const touchStart = useRef(null)
  const [swiped, setSwiped] = useState(false)
  const deleteLabel = t('actions.deleteTask', { name: todo.name })
  const requestDelete = () => {
    setSwiped(false)
    onDelete(quadrant, todo, row.current?.querySelector('.row-delete'))
  }

  useEffect(() => {
    if (!swiped) return
    function dismiss(event) {
      if (!row.current?.contains(event.target)) setSwiped(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [swiped])

  return (
    <div
      id={`todo-${todo.id}`}
      ref={setNodeRef}
      className="sortable-row"
      data-dragging={isDragging}
      data-arriving={arriving}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <ContextMenu.Root>
        <ContextMenu.Trigger asChild disabled={covered || isDragging}>
          <div
            ref={row}
            className="swipe-frame"
            data-swiped={swiped}
            onTouchStart={(event) => {
              touchStart.current =
                event.touches.length === 1 ? event.touches[0] : null
            }}
            onTouchEnd={(event) => {
              const start = touchStart.current
              if (!start || isDragging) return
              const end = event.changedTouches[0]
              const dx = end.clientX - start.clientX
              if (
                Math.abs(dx) > 40 &&
                Math.abs(dx) > Math.abs(end.clientY - start.clientY)
              )
                setSwiped(dx < 0)
              touchStart.current = null
            }}
            onTouchCancel={() => {
              touchStart.current = null
            }}
          >
            {swiped && (
              <Button
                className="swipe-delete"
                variant="destructive"
                aria-label={deleteLabel}
                onClick={requestDelete}
              >
                <Trash2 />
              </Button>
            )}
            <div className="todo-card" data-completed={!!todo.completed}>
              <Checkbox
                checked={!!todo.completed}
                onCheckedChange={() => onToggle(quadrant, todo.id)}
                aria-label={t(
                  todo.completed ? 'actions.reopen' : 'actions.complete',
                  { name: todo.name },
                )}
              />
              <Button
                ref={setActivatorNodeRef}
                variant="ghost"
                className="todo-drag"
                {...attributes}
                {...listeners}
                title={todo.name}
                aria-label={t('actions.move', { name: todo.name })}
              >
                <span className="todo-name">{todo.name}</span>
                <GripVertical className="drag-grip" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="row-delete"
                aria-label={deleteLabel}
                title={t('actions.delete')}
                onClick={requestDelete}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Content className="menu-surface">
            <ContextMenu.Item
              className="menu-item danger-item"
              onSelect={requestDelete}
            >
              <Trash2 />
              {t('actions.delete')}
            </ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    </div>
  )
}
