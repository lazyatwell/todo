import { useState } from 'react'
import { arrayMove } from '@dnd-kit/sortable'
import { QUADRANTS } from '../constants/quadrants'
import {
  findQuadrantByTodoId,
  validateAndCleanTodos,
} from '../utils/dataManager'

export function useDragAndDrop(todos, setTodos, t) {
  const [activeTodo, setActiveTodo] = useState(null)

  function handleDragStart({ active }) {
    const quadrant = findQuadrantByTodoId(active.id, todos)
    const todo = todos[quadrant]?.find((item) => item.id === active.id)
    if (todo) setActiveTodo({ ...todo, quadrant })
  }

  function handleDragEnd({ active, over }) {
    setActiveTodo(null)
    if (!over || over.id === active.id) return

    setTodos((previous) => {
      const from = findQuadrantByTodoId(active.id, previous)
      const to = Object.values(QUADRANTS).includes(over.id)
        ? over.id
        : findQuadrantByTodoId(over.id, previous)
      if (!from || !to) return previous

      const source = previous[from]
      const destination = previous[to]
      const oldIndex = source.findIndex((item) => item.id === active.id)
      const index =
        to === over.id
          ? 0
          : destination.findIndex((item) => item.id === over.id)
      if (from === to && oldIndex === index) return previous

      const updated = { ...previous }
      if (from === to) {
        updated[to] = arrayMove(source, oldIndex, index)
      } else {
        updated[from] = source.filter((item) => item.id !== active.id)
        updated[to] = [
          ...destination.slice(0, index),
          { ...source[oldIndex], category: to },
          ...destination.slice(index),
        ]
      }

      const { cleanedTodos, hasChanges } = validateAndCleanTodos(updated, t)
      if (hasChanges) console.warn(t('messages.duplicateDetected'))
      return cleanedTodos
    })
  }

  return {
    activeTodo,
    handleDragStart,
    handleDragEnd,
    handleDragCancel: () => setActiveTodo(null),
  }
}
