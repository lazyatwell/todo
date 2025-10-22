import { useTranslation } from 'react-i18next'
import { ArrowRight, Grid2X2 } from 'lucide-react'
import { QUADRANT_DETAILS } from '@/constants/quadrants'
import DroppableQuadrant from './DroppableQuadrant'

const boardOrder = Object.keys(QUADRANT_DETAILS)

export default function CoordinateSystem({
  todos,
  dragOverQuadrant,
  arrivingId,
  onToggleTodo,
  onDeleteTodo,
  onAdd,
}) {
  const { t } = useTranslation()
  return (
    <section className="matrix" aria-labelledby="matrix-heading">
      <div className="matrix-heading">
        <h1 id="matrix-heading">
          <Grid2X2 />
          {t('board.quadrants')}
        </h1>
        <span className="axis-key">
          {t('axis.columns')}
          <ArrowRight />
        </span>
      </div>
      <div className="coordinate-system">
        <div
          className="matrix-axes"
          role="img"
          aria-label={t('axis.directions')}
        >
          <div className="matrix-axis x-axis">
            <span className="axis-low">{t('axis.notImportant')}</span>
            <span className="axis-high">{t('axis.important')}</span>
          </div>
          <div className="matrix-axis y-axis">
            <span className="axis-high">{t('axis.urgent')}</span>
            <span className="axis-low">{t('axis.notUrgent')}</span>
          </div>
        </div>
        {boardOrder.map((id) => (
          <DroppableQuadrant
            key={id}
            id={id}
            todos={todos[id]}
            isDragOver={dragOverQuadrant === id}
            arrivingId={arrivingId}
            onToggle={onToggleTodo}
            onDelete={onDeleteTodo}
            onAdd={onAdd}
          />
        ))}
      </div>
    </section>
  )
}
