import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  MouseSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'

// 导入自定义组件
import Toolbar from './components/Toolbar'
import CoordinateSystem from './components/CoordinateSystem'
import TodoDialog from './components/TodoDialog'
import MobileDragHint from './components/MobileDragHint'

// 导入hooks和工具函数
import { useDragAndDrop } from './hooks/useDragAndDrop'
import { loadTodosFromStorage, saveTodosToStorage } from './utils/storage'
import { validateImportData } from './utils/dataManager'

// 导入常量
import { QUADRANTS, STORAGE_KEY } from './constants/quadrants'

// 导入样式
import './styles/App.scss'

function App() {
  const { t } = useTranslation()
  const [todos, setTodos] = useState(() => loadTodosFromStorage())
  const [showDialog, setShowDialog] = useState(false)
  const [newTodo, setNewTodo] = useState({
    name: '',
    category: QUADRANTS.NOT_URGENT_NOT_IMPORTANT,
    completed: false,
  })
  const [dragOverQuadrant, setDragOverQuadrant] = useState(null)

  // 使用自定义hook处理拖拽
  const { activeTodo, handleDragStart, handleDragEnd } = useDragAndDrop(
    todos,
    setTodos,
    t,
  )

  // 处理拖拽悬停事件
  const handleDragOver = (event) => {
    const { over } = event
    if (over) {
      // 检查是否悬停在象限上
      if (Object.values(QUADRANTS).includes(over.id)) {
        setDragOverQuadrant(over.id)
      } else {
        // 如果悬停在todo项上，找到它所属的象限
        for (const [quadrant, todoList] of Object.entries(todos)) {
          if (todoList.find(todo => todo.id === over.id)) {
            setDragOverQuadrant(quadrant)
            break
          }
        }
      }
    } else {
      setDragOverQuadrant(null)
    }
  }

  // 处理拖拽结束时清除悬停状态
  const handleDragEndWrapper = (event) => {
    setDragOverQuadrant(null)
    handleDragEnd(event)
  }

  // 监听todos变化并保存到本地存储
  useEffect(() => {
    saveTodosToStorage(todos)
  }, [todos])

  // 组件卸载时确保数据被保存
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveTodosToStorage(todos)
    }

    // 监听页面关闭/刷新事件
    window.addEventListener('beforeunload', handleBeforeUnload)

    // 清理事件监听器
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      // 组件卸载时最后一次保存
      saveTodosToStorage(todos)
    }
  }, [todos])

  // 传感器配置 - 针对移动端优化
  const sensors = useSensors(
    // 鼠标传感器 - 用于桌面端
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 8, // 8px的移动距离才开始拖拽
      },
    }),
    // 触摸传感器 - 用于移动端
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200, // 200ms的延迟，避免与滚动冲突
        tolerance: 8, // 8px的容错距离
      },
    }),
    // 键盘传感器 - 用于无障碍访问
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )


  // 添加新todo
  const handleAddTodo = () => {
    if (!newTodo.name.trim()) return

    const todo = {
      id: Date.now().toString(),
      name: newTodo.name,
      category: newTodo.category,
      completed: newTodo.completed,
    }

    setTodos((prev) => ({
      ...prev,
      [newTodo.category]: [todo, ...prev[newTodo.category]],
    }))

    // 重置表单并关闭对话框
    setNewTodo({
      name: '',
      category: QUADRANTS.URGENT_IMPORTANT,
      completed: false,
    })
    setShowDialog(false)
  }

  // 切换todo完成状态
  const toggleTodo = (quadrant, todoId) => {
    setTodos((prev) => ({
      ...prev,
      [quadrant]: prev[quadrant]
        .map((todo) =>
          todo.id === todoId ? { ...todo, completed: !todo.completed } : todo,
        )
        .sort((a, b) => a.completed - b.completed), // 已完成的排在后面
    }))
  }

  // 删除单个todo
  const deleteTodo = (quadrant, todoId) => {
    setTodos((prev) => ({
      ...prev,
      [quadrant]: prev[quadrant].filter((todo) => todo.id !== todoId),
    }))
  }

  // 清除所有数据
  const clearAllData = () => {
    if (window.confirm(t('messages.clearConfirm'))) {
      const emptyTodos = {
        [QUADRANTS.URGENT_IMPORTANT]: [],
        [QUADRANTS.URGENT_NOT_IMPORTANT]: [],
        [QUADRANTS.NOT_URGENT_IMPORTANT]: [],
        [QUADRANTS.NOT_URGENT_NOT_IMPORTANT]: [],
      }
      setTodos(emptyTodos)
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  // 导入数据
  const importData = (event) => {
    const file = event.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result)
        const validData = validateImportData(importedData)

        if (validData) {
          if (window.confirm(t('messages.importConfirm'))) {
            setTodos(validData)
          }
        } else {
          alert(t('messages.importFormatError'))
        }
      } catch (error) {
        console.error(t('messages.loadError'), error)
        alert(t('messages.importError'))
      }
    }
    reader.readAsText(file)

    // 清空input值，允许重复选择同一文件
    event.target.value = ''
  }

  return (
    <div className="app">
      {/* 顶部工具栏 */}
      <Toolbar
        onAddTodo={() => setShowDialog(true)}
        todos={todos}
        onImportData={importData}
        onClearData={clearAllData}
      />

      {/* 坐标系容器 */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEndWrapper}
      >
        <CoordinateSystem 
          todos={todos} 
          onToggleTodo={toggleTodo}
          onDeleteTodo={deleteTodo}
          dragOverQuadrant={dragOverQuadrant}
        />

        <DragOverlay>
          {activeTodo ? (
            <div className="todo-item dragging-overlay">
              <div className="checkbox-container">
                <input
                  type="checkbox"
                  checked={activeTodo.completed}
                  className="todo-checkbox"
                  readOnly
                />
              </div>
              <div className="todo-content">
                <span className="todo-name">{activeTodo.name}</span>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* 添加Todo对话框 */}
      <TodoDialog
        showDialog={showDialog}
        newTodo={newTodo}
        setNewTodo={setNewTodo}
        onAdd={handleAddTodo}
        onClose={() => setShowDialog(false)}
      />

      {/* 移动端拖拽提示 */}
      <MobileDragHint />
    </div>
  )
}

export default App
