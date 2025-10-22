// 四个象限的定义
export const QUADRANTS = {
  URGENT_IMPORTANT: 'urgent-important',
  URGENT_NOT_IMPORTANT: 'urgent-not-important',
  NOT_URGENT_IMPORTANT: 'not-urgent-important',
  NOT_URGENT_NOT_IMPORTANT: 'not-urgent-not-important',
}

// 象限标签键映射（用于i18n）
export const QUADRANT_LABEL_KEYS = {
  [QUADRANTS.URGENT_IMPORTANT]: 'quadrants.urgentImportant',
  [QUADRANTS.URGENT_NOT_IMPORTANT]: 'quadrants.urgentNotImportant',
  [QUADRANTS.NOT_URGENT_IMPORTANT]: 'quadrants.notUrgentImportant',
  [QUADRANTS.NOT_URGENT_NOT_IMPORTANT]: 'quadrants.notUrgentNotImportant',
}

export const QUADRANT_DETAILS = {
  [QUADRANTS.URGENT_IMPORTANT]: { code: 'Q1', action: 'strategies.do' },
  [QUADRANTS.URGENT_NOT_IMPORTANT]: {
    code: 'Q2',
    action: 'strategies.delegate',
  },
  [QUADRANTS.NOT_URGENT_NOT_IMPORTANT]: {
    code: 'Q3',
    action: 'strategies.defer',
  },
  [QUADRANTS.NOT_URGENT_IMPORTANT]: { code: 'Q4', action: 'strategies.plan' },
}

// 本地存储键名
export const STORAGE_KEY = 'todo-quadrant-data'
