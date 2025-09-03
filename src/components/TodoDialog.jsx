import { useTranslation } from 'react-i18next'
import { QUADRANT_LABEL_KEYS } from '@/constants/quadrants'

// 添加Todo对话框组件
function TodoDialog({ showDialog, newTodo, setNewTodo, onAdd, onClose }) {
  const { t } = useTranslation()

  if (!showDialog) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    onAdd()
  }

  return (
    <div className="dialog-overlay">
      <div className="dialog">
        <h3>{t('dialog.addTodo')}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('dialog.todoName')}</label>
            <input
              type="text"
              value={newTodo.name}
              onChange={(e) => {
                const value = e.target.value
                if (value.length <= 50) {
                  setNewTodo((prev) => ({ ...prev, name: value }))
                }
              }}
              placeholder={t('dialog.todoNamePlaceholder')}
              maxLength={50}
              required
            />
            <div className="character-count">
              {newTodo.name.length}/50
            </div>
          </div>

          <div className="form-group">
            <label>{t('dialog.todoCategory')}</label>
            <select
              value={newTodo.category}
              onChange={(e) =>
                setNewTodo((prev) => ({ ...prev, category: e.target.value }))
              }
            >
              {Object.entries(QUADRANT_LABEL_KEYS).map(([key, labelKey]) => (
                <option key={key} value={key}>
                  {t(labelKey)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={newTodo.completed}
                onChange={(e) =>
                  setNewTodo((prev) => ({
                    ...prev,
                    completed: e.target.checked,
                  }))
                }
              />
              {t('dialog.todoCompleted')}
            </label>
          </div>

          <div className="dialog-buttons">
            <button type="button" onClick={onClose}>
              {t('dialog.cancel')}
            </button>
            <button type="submit">{t('dialog.confirm')}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TodoDialog
