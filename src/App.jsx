import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import Toolbar from './components/Toolbar'
import BoardOverview from './components/BoardOverview'
import CoordinateSystem from './components/CoordinateSystem'
import TodoDialog from './components/TodoDialog'
import BoardAlert from './components/BoardAlert'
import MobileDragHint from './components/MobileDragHint'
import TodoFlight from './components/TodoFlight'
import TodoPreview from './components/TodoPreview'
import { useDragAndDrop } from './hooks/useDragAndDrop'
import { loadTodosFromStorage, saveTodosToStorage } from './utils/storage'
import { exportData, validateImportData } from './utils/dataManager'
import { QUADRANTS } from './constants/quadrants'
import './styles/App.scss'

const categories = Object.values(QUADRANTS)
const dropAnimation = { duration: 210, easing: 'cubic-bezier(.22,.72,.19,1)' }
const emptyDraft = {
  name: '',
  category: QUADRANTS.URGENT_IMPORTANT,
  completed: false,
}

function boardCollision(args) {
  // A row can share its center with the surrounding quadrant.
  if (!args.pointerCoordinates) return closestCorners(args)
  const hits = pointerWithin(args)
  const quadrant = hits.find(({ id }) => categories.includes(id))
  if (!quadrant) return []

  // Rows scrolled out of a quadrant can have rectangles over a neighboring one.
  const body =
    quadrant.data.droppableContainer.node.current.querySelector(
      '.quadrant-body',
    )
  const { top, bottom } = body.getBoundingClientRect()
  const { y } = args.pointerCoordinates
  if (y < top || y > bottom) return [quadrant]
  const row = hits.find(
    ({ data }) =>
      data.droppableContainer.data.current?.quadrant === quadrant.id,
  )
  return [row ?? quadrant]
}

function App() {
  const { t, i18n } = useTranslation()
  const [todos, setTodos] = useState(loadTodosFromStorage)
  const [showDialog, setShowDialog] = useState(false)
  const [draft, setDraft] = useState(emptyDraft)
  const [flight, setFlight] = useState(null)
  const [notice, setNotice] = useState(null)
  const [dragOverQuadrant, setDragOverQuadrant] = useState(null)
  const addButton = useRef(null)
  const dataButton = useRef(null)
  const opener = useRef(null)
  const resetDraft = useRef(false)
  const { activeTodo, handleDragStart, handleDragEnd, handleDragCancel } =
    useDragAndDrop(todos, setTodos, t)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  useEffect(() => {
    const save = () => saveTodosToStorage(todos)
    save()
    window.addEventListener('beforeunload', save)
    return () => window.removeEventListener('beforeunload', save)
  }, [todos])

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage
    document.title = `${t('app.title')} · Quadrant`
  }, [i18n.resolvedLanguage, t])

  function openDialog(element, category) {
    opener.current = { element, category }
    const next = resetDraft.current ? emptyDraft : draft
    setDraft({ ...next, category: category ?? next.category })
    resetDraft.current = false
    setShowDialog(true)
  }

  function restoreFocus(event) {
    event.preventDefault()
    const { element, category } = opener.current ?? {}
    let target = element
    if (element?.closest('[inert]')) {
      target = element
        .closest('.task-stack')
        ?.querySelector('button.stack-toggle')
    }
    if (!target?.isConnected) {
      target = document.getElementById(`add-${category}`) ?? addButton.current
    }
    target?.focus({ preventScroll: true })
  }

  function addTodo(origin) {
    const name = draft.name.trim()
    if (!name || !showDialog) return
    const id =
      crypto.randomUUID?.() ??
      `${Date.now()}-${crypto.getRandomValues(new Uint32Array(1))[0]}`
    const todo = { ...draft, name, id }
    setTodos((previous) => ({
      ...previous,
      [todo.category]: [todo, ...previous[todo.category]],
    }))
    setFlight({ todo, origin })
    resetDraft.current = true
    setShowDialog(false)
  }

  const finishFlight = useCallback((id) => {
    setFlight((current) => (current?.todo.id === id ? null : current))
  }, [])

  function toggleTodo(category, id) {
    const keyboardFocus = document.activeElement?.matches(
      '[role="checkbox"]:focus-visible',
    )
    setTodos((previous) => ({
      ...previous,
      [category]: previous[category]
        .map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo,
        )
        .sort((a, b) => Number(!!a.completed) - Number(!!b.completed)),
    }))
    if (keyboardFocus) {
      // Changing groups remounts the row. Keep keyboard navigation on the task.
      requestAnimationFrame(() => {
        const row = document.getElementById(`todo-${id}`)
        const control = row?.closest('[inert]')
          ? row.closest('.task-stack')?.querySelector('button.stack-toggle')
          : row?.querySelector('[role="checkbox"]')
        control?.focus()
      })
    }
  }

  function showNotice(details, element = dataButton.current, category) {
    opener.current = { element, category }
    setNotice({ ...details, open: true })
  }

  function deleteTodo(category, todo, element) {
    showNotice(
      {
        title: 'actions.delete',
        description: 'messages.deleteConfirm',
        confirm: 'actions.delete',
        name: todo.name,
        destructive: true,
        action: () =>
          setTodos((previous) => ({
            ...previous,
            [category]: previous[category].filter(
              (item) => item.id !== todo.id,
            ),
          })),
      },
      element,
      category,
    )
  }

  function clearTodos() {
    showNotice({
      title: 'toolbar.clear',
      description: 'messages.clearConfirm',
      confirm: 'toolbar.clear',
      destructive: true,
      action: () =>
        setTodos(
          Object.fromEntries(categories.map((category) => [category, []])),
        ),
    })
  }

  async function importTodos(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    try {
      const data = validateImportData(JSON.parse(await file.text()))
      if (data) {
        showNotice({
          title: 'toolbar.import',
          description: 'messages.importConfirm',
          confirm: 'toolbar.import',
          action: () => setTodos(data),
        })
      } else {
        showNotice({
          title: 'toolbar.import',
          description: 'messages.importFormatError',
        })
      }
    } catch {
      showNotice({
        title: 'toolbar.import',
        description: 'messages.importError',
      })
    }
  }

  return (
    <div className="app">
      <Toolbar
        dataButtonRef={dataButton}
        onImport={importTodos}
        onClear={clearTodos}
        onExport={() => {
          try {
            exportData(todos)
          } catch {
            showNotice({
              title: 'toolbar.export',
              description: 'messages.exportError',
            })
          }
        }}
      />
      <main className="page-width workspace">
        <BoardOverview
          todos={todos}
          onAdd={openDialog}
          addButtonRef={addButton}
        />
        <DndContext
          sensors={sensors}
          collisionDetection={boardCollision}
          onDragStart={handleDragStart}
          onDragOver={({ over }) =>
            setDragOverQuadrant(
              over?.data.current?.quadrant ?? over?.id ?? null,
            )
          }
          onDragEnd={(event) => {
            setDragOverQuadrant(null)
            handleDragEnd(event)
          }}
          onDragCancel={() => {
            setDragOverQuadrant(null)
            handleDragCancel()
          }}
        >
          <CoordinateSystem
            todos={todos}
            dragOverQuadrant={dragOverQuadrant}
            arrivingId={flight?.todo.id}
            onToggleTodo={toggleTodo}
            onDeleteTodo={deleteTodo}
            onAdd={openDialog}
          />
          <DragOverlay
            style={{ pointerEvents: 'none' }}
            dropAnimation={
              window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ? null
                : dropAnimation
            }
          >
            {activeTodo && (
              <div className="drag-overlay" data-tone={activeTodo.quadrant}>
                <TodoPreview todo={activeTodo} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </main>
      <TodoDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        draft={draft}
        setDraft={setDraft}
        onAdd={addTodo}
        onCloseAutoFocus={restoreFocus}
      />
      <BoardAlert
        notice={notice}
        onClose={() => setNotice((previous) => ({ ...previous, open: false }))}
        onCloseAutoFocus={restoreFocus}
      />
      {flight && <TodoFlight flight={flight} onDone={finishFlight} />}
      {Object.values(todos).some((list) => list.length > 0) && (
        <MobileDragHint />
      )}
    </div>
  )
}

export default App
