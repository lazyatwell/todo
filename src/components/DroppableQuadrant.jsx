import { useTranslation } from 'react-i18next'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { ListPlus, Plus } from 'lucide-react'
import { QUADRANT_DETAILS, QUADRANT_LABEL_KEYS } from '@/constants/quadrants'
import { Button } from './ui/button'
import QuadrantIcon from './QuadrantIcon'
import SortableItem from './SortableItem'
import TaskStack from './TaskStack'

const visibleTaskLimit = 3

export default function DroppableQuadrant({
  id,
  todos,
  isDragOver,
  arrivingId,
  onAdd,
  onToggle,
  onDelete,
}) {
  const { t } = useTranslation()
  const { setNodeRef, isOver } = useDroppable({ id })
  const { code, action } = QUADRANT_DETAILS[id]
  const pending = todos.filter((todo) => !todo.completed)
  const completed = todos.filter((todo) => todo.completed)
  const label = t(QUADRANT_LABEL_KEYS[id])
  const addLabel = t('actions.addInQuadrant', { quadrant: label })
  const openDialog = (event) => onAdd(event.currentTarget, id)
  const rowProps = { quadrant: id, onToggle, onDelete }

  return (
    <section
      ref={setNodeRef}
      className="quadrant"
      style={{ gridArea: code }}
      data-quadrant={id}
      data-tone={id}
      data-over={isDragOver || isOver}
      aria-labelledby={`heading-${id}`}
    >
      <header className="quadrant-header">
        <div className="quadrant-mark">
          <QuadrantIcon quadrant={id} />
        </div>
        <div className="quadrant-heading">
          <h2 id={`heading-${id}`}>{t(action)}</h2>
          <p>
            <span className="quadrant-code">{code}</span>
            <span>{label}</span>
          </p>
        </div>
        <div className="quadrant-tools">
          <span
            className="quadrant-count"
            aria-label={t('board.taskCount', { count: todos.length })}
          >
            {todos.length}
          </span>
          {todos.length > 0 && (
            <Button
              id={`add-${id}`}
              variant="ghost"
              size="icon"
              aria-label={addLabel}
              title={addLabel}
              onClick={openDialog}
            >
              <Plus />
            </Button>
          )}
        </div>
      </header>
      <div className="quadrant-body">
        <SortableContext
          items={[...pending, ...completed].map((todo) => todo.id)}
          strategy={verticalListSortingStrategy}
        >
          {todos.length === 0 && (
            <Button
              id={`add-${id}`}
              variant="ghost"
              className="empty-add"
              onClick={openDialog}
              aria-label={addLabel}
            >
              <span className="empty-paper" aria-hidden="true">
                <ListPlus />
              </span>
              <span>{t('board.addHere')}</span>
            </Button>
          )}
          {pending.length > 0 && (
            <div className="pending-list">
              {pending.slice(0, visibleTaskLimit).map((todo) => (
                <SortableItem
                  key={todo.id}
                  todo={todo}
                  arriving={arrivingId === todo.id}
                  {...rowProps}
                />
              ))}
            </div>
          )}
          {pending.length > visibleTaskLimit && (
            <TaskStack
              label={t('board.morePending')}
              todos={pending.slice(visibleTaskLimit)}
              arrivingId={arrivingId}
              {...rowProps}
            />
          )}
          {completed.length > 0 && (
            <TaskStack
              label={t('board.completed')}
              todos={completed}
              previewFirst={pending.length < visibleTaskLimit}
              arrivingId={arrivingId}
              {...rowProps}
            />
          )}
        </SortableContext>
      </div>
    </section>
  )
}
