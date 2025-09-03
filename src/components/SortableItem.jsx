import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// 可排序的Todo项组件
function SortableItem({ todo, quadrant, onToggle, onDelete }) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: todo.id })

  const [isHovered, setIsHovered] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [swipeOffset, setSwipeOffset] = useState(0)
  const [isSwiping, setIsSwiping] = useState(false)
  const startX = useRef(0)
  const startY = useRef(0)
  const currentX = useRef(0)
  const longPressTimer = useRef(null)
  const itemRef = useRef(null)

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isSwiping ? 'none' : transition,
  }

  // 检测是否为移动设备
  const isMobile = () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
           ('ontouchstart' in window) || 
           (navigator.maxTouchPoints > 0) ||
           window.innerWidth <= 768 // 添加屏幕宽度检测
  }

  // 处理checkbox变化
  const handleCheckboxChange = (e) => {
    e.stopPropagation()
    onToggle(quadrant, todo.id)
  }

  // 处理checkbox的鼠标事件，防止拖拽
  const handleCheckboxMouseDown = (e) => {
    e.stopPropagation()
  }

  // 桌面端删除处理
  const handleDesktopDelete = (e) => {
    e.stopPropagation()
    if (window.confirm(t('messages.deleteConfirm'))) {
      onDelete(quadrant, todo.id)
    }
  }

  // 移动端删除处理
  const handleMobileDelete = () => {
    if (window.confirm(t('messages.deleteConfirm'))) {
      onDelete(quadrant, todo.id)
    }
    setShowMobileMenu(false)
    setSwipeOffset(0)
  }

  // 触摸开始
  const handleTouchStart = (e) => {
    if (!isMobile()) return
    
    // 只处理单点触摸
    if (e.touches.length !== 1) return
    
    startX.current = e.touches[0].clientX
    startY.current = e.touches[0].clientY
    currentX.current = startX.current
    
    // 长按检测 - 只在没有滑动的情况下触发
    longPressTimer.current = setTimeout(() => {
      if (Math.abs(currentX.current - startX.current) < 10) {
        setShowMobileMenu(true)
        // 触觉反馈（如果支持）
        if (navigator.vibrate) {
          navigator.vibrate(50)
        }
      }
    }, 600) // 600ms长按，给拖拽更多时间
  }

  // 触摸移动
  const handleTouchMove = (e) => {
    if (!isMobile() || e.touches.length !== 1) return
    
    currentX.current = e.touches[0].clientX
    const diffX = currentX.current - startX.current
    const diffY = e.touches[0].clientY - startY.current

    // 如果移动距离足够，清除长按定时器
    if (Math.abs(diffX) > 5 || Math.abs(diffY) > 5) {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current)
        longPressTimer.current = null
      }
    }

    // 只允许向左滑动，并且水平移动大于垂直移动
    if (diffX < -15 && Math.abs(diffX) > Math.abs(diffY)) {
      setIsSwiping(true)
      setSwipeOffset(Math.max(diffX, -80)) // 最大滑动80px
      // 注意：不在这里调用 preventDefault，而是通过 CSS 和事件选项处理
    }
  }

  // 触摸结束
  const handleTouchEnd = () => {
    if (!isMobile()) return
    
    // 清除长按定时器
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }

    if (isSwiping) {
      // 如果滑动超过40px，显示删除状态
      if (swipeOffset < -40) {
        setSwipeOffset(-80)
      } else {
        setSwipeOffset(0)
      }
      setIsSwiping(false)
    }
  }

  // 手动添加非被动的触摸事件监听器
  useEffect(() => {
    const element = itemRef.current
    if (!element || !isMobile()) return

    const handleTouchMoveNonPassive = (e) => {
      if (e.touches.length !== 1) return
      
      const currentX = e.touches[0].clientX
      const diffX = currentX - startX.current
      const diffY = e.touches[0].clientY - startY.current

      // 只允许向左滑动，并且水平移动大于垂直移动
      if (diffX < -15 && Math.abs(diffX) > Math.abs(diffY)) {
        e.preventDefault() // 现在可以安全调用 preventDefault
      }
    }

    // 添加非被动的 touchmove 监听器
    element.addEventListener('touchmove', handleTouchMoveNonPassive, { passive: false })

    return () => {
      element.removeEventListener('touchmove', handleTouchMoveNonPassive)
    }
  }, [])

  // 点击外部关闭菜单
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (itemRef.current && !itemRef.current.contains(event.target)) {
        setShowMobileMenu(false)
        setSwipeOffset(0)
      }
    }

    if (showMobileMenu || swipeOffset < 0) {
      document.addEventListener('touchstart', handleClickOutside)
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('touchstart', handleClickOutside)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showMobileMenu, swipeOffset])

  return (
    <div
      ref={(node) => {
        setNodeRef(node)
        itemRef.current = node
      }}
      style={style}
      {...attributes}
      className={`todo-item ${todo.completed ? 'completed' : ''} ${swipeOffset < 0 ? 'swiped' : ''}`}
      onMouseEnter={() => !isMobile() && setIsHovered(true)}
      onMouseLeave={() => !isMobile() && setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* 主要内容区域 */}
      <div 
        className="todo-main-content"
        style={{
          transform: `translateX(${swipeOffset}px)`,
          transition: isSwiping ? 'none' : 'transform 0.3s ease'
        }}
      >
        <div className="checkbox-container">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={handleCheckboxChange}
            className="todo-checkbox"
            onMouseDown={handleCheckboxMouseDown}
          />
        </div>
        <div className="todo-content" {...listeners}>
          <span className="todo-name" title={todo.name}>{todo.name}</span>
        </div>
        
        {/* 桌面端删除按钮 */}
        {!isMobile() && isHovered && (
          <button
            className="delete-button desktop"
            onClick={handleDesktopDelete}
            title={t('actions.delete')}
          >
            ×
          </button>
        )}
      </div>

      {/* 移动端滑动删除按钮 */}
      {isMobile() && swipeOffset < 0 && (
        <div className="swipe-delete-button" onClick={handleMobileDelete}>
          <span>{t('actions.delete')}</span>
        </div>
      )}

      {/* 移动端长按菜单 */}
      {isMobile() && showMobileMenu && (
        <div className="mobile-menu">
          <button
            className="mobile-menu-item delete"
            onClick={handleMobileDelete}
          >
            {t('actions.delete')}
          </button>
          <button
            className="mobile-menu-item cancel"
            onClick={() => setShowMobileMenu(false)}
          >
            {t('dialog.cancel')}
          </button>
        </div>
      )}
    </div>
  )
}

export default SortableItem
