import { useState } from 'react'
import { arrayMove } from '@dnd-kit/sortable'
import { findQuadrantByTodoId, validateAndCleanTodos } from '../utils/dataManager'
import { QUADRANTS } from '../constants/quadrants'

// 拖拽功能的自定义hook
export const useDragAndDrop = (todos, setTodos, t) => {
  const [activeId, setActiveId] = useState(null)
  const [activeTodo, setActiveTodo] = useState(null)

  // 处理拖拽开始
  const handleDragStart = (event) => {
    setActiveId(event.active.id)

    // 找到被拖拽的todo
    const draggedId = event.active.id
    let foundTodo = null
    let foundQuadrant = null

    for (const [quadrant, todoList] of Object.entries(todos)) {
      const todo = todoList.find((t) => t.id === draggedId)
      if (todo) {
        foundTodo = todo
        foundQuadrant = quadrant
        break
      }
    }

    if (foundTodo) {
      setActiveTodo({ ...foundTodo, quadrant: foundQuadrant })
    }
  }

  // 处理拖拽结束
  const handleDragEnd = (event) => {
    const { active, over } = event

    if (!over) {
      setActiveId(null)
      return
    }

    const draggedId = active.id
    const overId = over.id

    const activeQuadrant = findQuadrantByTodoId(draggedId, todos)

    if (!activeQuadrant) {
      setActiveId(null)
      return
    }

    // 如果拖拽到自己，不做任何操作
    if (draggedId === overId) {
      setActiveId(null)
      return
    }

    setTodos((prev) => {
      // 找到要移动的todo
      const activeTodo = prev[activeQuadrant].find(
        (todo) => todo.id === draggedId,
      )
      if (!activeTodo) return prev

      // 确定目标象限和插入位置
      let targetQuadrant
      let insertIndex = 0 // 默认插入到顶部

      if (Object.values(QUADRANTS).includes(overId)) {
        // 拖到象限区域本身
        targetQuadrant = overId
        insertIndex = 0 // 添加到顶部
      } else {
        // 拖到特定todo的位置
        const overTodoQuadrant = findQuadrantByTodoId(overId, prev)
        if (overTodoQuadrant) {
          targetQuadrant = overTodoQuadrant
          insertIndex = prev[overTodoQuadrant].findIndex(
            (todo) => todo.id === overId,
          )
        } else {
          // 找不到目标todo，可能是无效拖拽
          return prev
        }
      }

      // 如果是同一象限内的重新排序
      if (activeQuadrant === targetQuadrant) {
        const oldIndex = prev[activeQuadrant].findIndex(
          (todo) => todo.id === draggedId,
        )

        // 如果索引相同，不需要移动
        if (oldIndex === insertIndex) {
          return prev
        }

        const updatedTodos = {
          ...prev,
          [targetQuadrant]: arrayMove(
            prev[activeQuadrant],
            oldIndex,
            insertIndex,
          ),
        }

        // 验证并清理可能的重复项
        const { cleanedTodos, hasChanges } = validateAndCleanTodos(
          updatedTodos,
          t,
        )
        if (hasChanges) {
          console.warn(t('messages.duplicateDetected'))
        }
        return cleanedTodos
      } else {
        // 跨象限移动
        const newTodos = { ...prev }

        // 创建要移动的todo副本并更新分类
        const todoToMove = { ...activeTodo, category: targetQuadrant }

        // 从原象限移除
        newTodos[activeQuadrant] = newTodos[activeQuadrant].filter(
          (todo) => todo.id !== draggedId,
        )

        // 插入到目标象限的指定位置
        if (insertIndex >= newTodos[targetQuadrant].length) {
          // 添加到末尾
          newTodos[targetQuadrant] = [...newTodos[targetQuadrant], todoToMove]
        } else {
          // 插入到指定位置
          newTodos[targetQuadrant] = [
            ...newTodos[targetQuadrant].slice(0, insertIndex),
            todoToMove,
            ...newTodos[targetQuadrant].slice(insertIndex),
          ]
        }

        // 验证并清理可能的重复项
        const { cleanedTodos, hasChanges } = validateAndCleanTodos(newTodos, t)
        if (hasChanges) {
          console.warn(t('messages.duplicateDetected'))
        }
        return cleanedTodos
      }
    })

    setActiveId(null)
    setActiveTodo(null)
  }

  return {
    activeId,
    activeTodo,
    handleDragStart,
    handleDragEnd,
  }
}
