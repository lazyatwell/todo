import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Button } from './ui/button'

export default function BoardOverview({ todos, onAdd, addButtonRef }) {
  const { t } = useTranslation()
  const tasks = Object.values(todos).flat()
  const completed = tasks.filter((todo) => todo.completed).length
  const percent = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0

  return (
    <section className="board-overview" aria-label={t('board.overview')}>
      <div className="overview-actions">
        <Button
          ref={addButtonRef}
          className="overview-add"
          onClick={(event) => onAdd(event.currentTarget)}
        >
          <Plus />
          {t('toolbar.addTodo')}
        </Button>
        <p>{t('board.instructions')}</p>
      </div>
      <div className="overview-stats">
        <dl className="task-counts">
          <div>
            <dt>
              <i className="pending-dot" />
              {t('board.pending')}
            </dt>
            <dd>{tasks.length - completed}</dd>
          </div>
          <div>
            <dt>
              <i className="done-dot" />
              {t('board.completed')}
            </dt>
            <dd>{completed}</dd>
          </div>
        </dl>
        <div
          className="task-progress"
          role="meter"
          aria-label={t('board.progress')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <span>{t('board.progress')}</span>
          <strong>{percent}%</strong>
          <span className="progress-track" aria-hidden="true">
            <span style={{ width: `${percent}%` }} />
          </span>
        </div>
      </div>
    </section>
  )
}
