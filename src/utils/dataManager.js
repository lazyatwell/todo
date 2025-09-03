import { QUADRANTS, QUADRANT_LABEL_KEYS } from '../constants/quadrants'

// 导出数据
export const exportData = (todos) => {
  try {
    const dataStr = JSON.stringify(todos, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `todo-backup-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Export error:', error)
    throw error
  }
}

// 导入数据验证
export const validateImportData = (importedData) => {
  if (!importedData || typeof importedData !== 'object') {
    return null
  }

  const validData = {
    [QUADRANTS.URGENT_IMPORTANT]: [],
    [QUADRANTS.URGENT_NOT_IMPORTANT]: [],
    [QUADRANTS.NOT_URGENT_IMPORTANT]: [],
    [QUADRANTS.NOT_URGENT_NOT_IMPORTANT]: [],
  }

  // 验证并合并数据
  Object.keys(validData).forEach((quadrant) => {
    if (Array.isArray(importedData[quadrant])) {
      validData[quadrant] = importedData[quadrant].filter(
        (todo) => todo && typeof todo === 'object' && todo.id && todo.name,
      )
    }
  })

  return validData
}

// 查找todo所在的象限
export const findQuadrantByTodoId = (todoId, todosState) => {
  for (const [quadrant, todoList] of Object.entries(todosState)) {
    if (todoList.find((todo) => todo.id === todoId)) {
      return quadrant
    }
  }
  return null
}

// 验证todos状态，防止重复
export const validateAndCleanTodos = (todosState, t) => {
  const allTodoIds = new Set()
  const cleanedTodos = { ...todosState }
  let hasChanges = false

  // 检查每个象限中的重复项
  Object.keys(cleanedTodos).forEach((quadrant) => {
    const originalLength = cleanedTodos[quadrant].length
    const uniqueTodos = []

    cleanedTodos[quadrant].forEach((todo) => {
      if (!allTodoIds.has(todo.id)) {
        allTodoIds.add(todo.id)
        uniqueTodos.push(todo)
      } else {
        hasChanges = true
        console.warn(t('messages.duplicateFound', { id: todo.id }))
      }
    })

    cleanedTodos[quadrant] = uniqueTodos
    if (originalLength !== uniqueTodos.length) {
      hasChanges = true
    }
  })

  return { cleanedTodos, hasChanges }
}
