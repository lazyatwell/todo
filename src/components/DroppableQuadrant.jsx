import { useDroppable } from '@dnd-kit/core'

// 可放置的象限组件
function DroppableQuadrant({ children, id, className, title, position, isDragOver }) {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  })

  // 使用自定义的isDragOver状态，它更准确地反映拖拽悬停状态
  const showDropTarget = isDragOver || isOver

  return (
    <div
      ref={setNodeRef}
      className={`${className} ${showDropTarget ? 'droppable-over' : ''}`}
      data-quadrant={id}
    >
      {/* 绝对定位的标题，浮动在角落 - 拖拽时作为提示器 */}
      <h3 className={`quadrant-title ${position} ${showDropTarget ? 'drop-target' : ''}`}>
        {showDropTarget && <span className="drop-icon">📍 </span>}
        {title}
      </h3>

      {children}
    </div>
  )
}

export default DroppableQuadrant
