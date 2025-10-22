import { useEffect, useId, useRef, useState } from 'react'
import { useDndContext } from '@dnd-kit/core'
import { ChevronDown, Layers2 } from 'lucide-react'
import { Button } from './ui/button'
import SortableItem from './SortableItem'

export default function TaskStack({
  label,
  todos,
  previewFirst = false,
  arrivingId,
  ...rowProps
}) {
  const { active, measureDroppableContainers } = useDndContext()
  const dragging = active !== null
  const list = useRef(null)
  const listId = useId()
  const [mode, setMode] = useState('auto')
  const [hovered, setHovered] = useState(false)
  const [rowFocused, setRowFocused] = useState(false)
  const collapsible = !previewFirst || todos.length > 1
  const draggingFromStack =
    active && todos.some((todo) => todo.id === active.id)
  const expanded =
    !collapsible ||
    mode === 'open' ||
    rowFocused ||
    draggingFromStack ||
    (mode === 'auto' && hovered)

  useEffect(() => {
    if (!dragging) return
    // Unfolding moves drop targets without resizing the individual rows.
    const observer = new ResizeObserver(() => measureDroppableContainers())
    observer.observe(list.current)
    return () => observer.disconnect()
  }, [dragging, measureDroppableContainers])

  const heading = (
    <>
      <Layers2 />
      <span>{label}</span>
      <span className="stack-count">{todos.length}</span>
    </>
  )

  return (
    <div
      className="task-stack"
      data-preview-first={previewFirst}
      data-expanded={expanded}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={() => {
        setHovered(false)
        setMode((previous) => (previous === 'closed' ? 'auto' : previous))
      }}
    >
      {collapsible ? (
        <Button
          variant="ghost"
          size="sm"
          className="stack-toggle"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setMode(expanded ? 'closed' : 'open')}
        >
          {heading}
          <ChevronDown className="stack-chevron" />
        </Button>
      ) : (
        <div className="stack-toggle">{heading}</div>
      )}
      <div
        className="stack-list"
        ref={list}
        id={listId}
        onFocusCapture={(event) =>
          setRowFocused(event.target.matches(':focus-visible'))
        }
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setRowFocused(false)
        }}
      >
        {todos.map((todo, index) => {
          const covered = !expanded && (!previewFirst || index > 0)
          return (
            <div
              className="stack-entry"
              key={todo.id}
              inert={covered}
              style={{
                '--depth': Math.min(previewFirst ? index : index + 1, 3),
                '--layer': todos.length - index,
                '--lip': index < 3 ? '5px' : '0px',
              }}
            >
              <SortableItem
                todo={todo}
                covered={covered}
                arriving={arrivingId === todo.id}
                {...rowProps}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
