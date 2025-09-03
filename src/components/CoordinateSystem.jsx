import { useTranslation } from 'react-i18next'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import DroppableQuadrant from './DroppableQuadrant'
import SortableItem from './SortableItem'
import { QUADRANTS } from '../constants/quadrants'

// 坐标系组件
function CoordinateSystem({ todos, onToggleTodo, onDeleteTodo, dragOverQuadrant }) {
  const { t } = useTranslation()

  return (
    <div className="coordinate-system">
      {/* Y轴 */}
      <div className="y-axis"></div>
      {/* X轴 */}
      <div className="x-axis"></div>

      {/* 坐标轴标签 */}
      <div className="axis-labels">
        <div className="x-axis-label left">{t('axis.notImportant')}</div>
        <div className="x-axis-label right">{t('axis.important')}</div>
        <div className="y-axis-label top">{t('axis.urgent')}</div>
        <div className="y-axis-label bottom">{t('axis.notUrgent')}</div>
      </div>

      {/* 四个象限 */}
      <DroppableQuadrant
        id={QUADRANTS.URGENT_NOT_IMPORTANT}
        className="quadrant top-right"
        title={t('quadrants.urgentNotImportant')}
        position="top-right"
        isDragOver={dragOverQuadrant === QUADRANTS.URGENT_NOT_IMPORTANT}
      >
        <SortableContext
          items={todos[QUADRANTS.URGENT_NOT_IMPORTANT].map((todo) => todo.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="todo-list">
            {todos[QUADRANTS.URGENT_NOT_IMPORTANT].map((todo) => (
              <SortableItem
                key={todo.id}
                todo={todo}
                quadrant={QUADRANTS.URGENT_NOT_IMPORTANT}
                onToggle={onToggleTodo}
                onDelete={onDeleteTodo}
              />
            ))}
          </div>
        </SortableContext>
      </DroppableQuadrant>

      <DroppableQuadrant
        id={QUADRANTS.URGENT_IMPORTANT}
        className="quadrant top-left"
        title={t('quadrants.urgentImportant')}
        position="top-left"
        isDragOver={dragOverQuadrant === QUADRANTS.URGENT_IMPORTANT}
      >
        <SortableContext
          items={todos[QUADRANTS.URGENT_IMPORTANT].map((todo) => todo.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="todo-list">
            {todos[QUADRANTS.URGENT_IMPORTANT].map((todo) => (
              <SortableItem
                key={todo.id}
                todo={todo}
                quadrant={QUADRANTS.URGENT_IMPORTANT}
                onToggle={onToggleTodo}
                onDelete={onDeleteTodo}
              />
            ))}
          </div>
        </SortableContext>
      </DroppableQuadrant>

      <DroppableQuadrant
        id={QUADRANTS.NOT_URGENT_NOT_IMPORTANT}
        className="quadrant bottom-right"
        title={t('quadrants.notUrgentNotImportant')}
        position="bottom-right"
        isDragOver={dragOverQuadrant === QUADRANTS.NOT_URGENT_NOT_IMPORTANT}
      >
        <SortableContext
          items={todos[QUADRANTS.NOT_URGENT_NOT_IMPORTANT].map(
            (todo) => todo.id,
          )}
          strategy={verticalListSortingStrategy}
        >
          <div className="todo-list">
            {todos[QUADRANTS.NOT_URGENT_NOT_IMPORTANT].map((todo) => (
              <SortableItem
                key={todo.id}
                todo={todo}
                quadrant={QUADRANTS.NOT_URGENT_NOT_IMPORTANT}
                onToggle={onToggleTodo}
                onDelete={onDeleteTodo}
              />
            ))}
          </div>
        </SortableContext>
      </DroppableQuadrant>

      <DroppableQuadrant
        id={QUADRANTS.NOT_URGENT_IMPORTANT}
        className="quadrant bottom-left"
        title={t('quadrants.notUrgentImportant')}
        position="bottom-left"
        isDragOver={dragOverQuadrant === QUADRANTS.NOT_URGENT_IMPORTANT}
      >
        <SortableContext
          items={todos[QUADRANTS.NOT_URGENT_IMPORTANT].map((todo) => todo.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="todo-list">
            {todos[QUADRANTS.NOT_URGENT_IMPORTANT].map((todo) => (
              <SortableItem
                key={todo.id}
                todo={todo}
                quadrant={QUADRANTS.NOT_URGENT_IMPORTANT}
                onToggle={onToggleTodo}
                onDelete={onDeleteTodo}
              />
            ))}
          </div>
        </SortableContext>
      </DroppableQuadrant>
    </div>
  )
}

export default CoordinateSystem
