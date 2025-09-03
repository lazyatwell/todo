import { QUADRANTS, STORAGE_KEY } from '../constants/quadrants'

// 从本地存储加载todos
export const loadTodosFromStorage = () => {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY)
    if (savedData) {
      const parsedData = JSON.parse(savedData)
      // 验证数据结构
      if (parsedData && typeof parsedData === 'object') {
        // 确保所有象限都存在
        const defaultTodos = {
          [QUADRANTS.URGENT_IMPORTANT]: [],
          [QUADRANTS.URGENT_NOT_IMPORTANT]: [],
          [QUADRANTS.NOT_URGENT_IMPORTANT]: [],
          [QUADRANTS.NOT_URGENT_NOT_IMPORTANT]: [],
        }

        // 合并保存的数据和默认结构
        Object.keys(defaultTodos).forEach((quadrant) => {
          if (Array.isArray(parsedData[quadrant])) {
            defaultTodos[quadrant] = parsedData[quadrant]
          }
        })

        return defaultTodos
      }
    }
  } catch (error) {
    console.error('Error loading local storage data:', error)
  }

  // 返回默认空状态
  return {
    [QUADRANTS.URGENT_IMPORTANT]: [],
    [QUADRANTS.URGENT_NOT_IMPORTANT]: [],
    [QUADRANTS.NOT_URGENT_IMPORTANT]: [],
    [QUADRANTS.NOT_URGENT_NOT_IMPORTANT]: [],
  }
}

// 保存todos到本地存储
export const saveTodosToStorage = (todosData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todosData))
  } catch (error) {
    console.error('Error saving data to local storage:', error)
  }
}

