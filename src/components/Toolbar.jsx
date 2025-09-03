import { useTranslation } from 'react-i18next'
import { exportData } from '../utils/dataManager'

// 顶部工具栏组件
function Toolbar({ onAddTodo, todos, onImportData, onClearData }) {
  const { t, i18n } = useTranslation()

  // 切换语言
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng)
    try {
      localStorage.setItem('app-language', lng)
    } catch (error) {
      console.error('Error saving language setting:', error)
    }
  }

  // 处理导出
  const handleExport = () => {
    try {
      exportData(todos)
    } catch (error) {
      console.error(t('messages.saveError'), error)
      alert(t('messages.exportError'))
    }
  }

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <button className="add-button" onClick={onAddTodo}>
          {t('toolbar.addTodo')}
        </button>
      </div>

      <div className="toolbar-right">
        <button
          className="tool-button export-btn"
          onClick={handleExport}
          title={t('toolbar.export')}
        >
          📤 {t('toolbar.export')}
        </button>

        <label className="tool-button import-btn" title={t('toolbar.import')}>
          📥 {t('toolbar.import')}
          <input
            type="file"
            accept=".json"
            onChange={onImportData}
            style={{ display: 'none' }}
          />
        </label>

        <button
          className="tool-button clear-btn"
          onClick={onClearData}
          title={t('toolbar.clear')}
        >
          🗑️ {t('toolbar.clear')}
        </button>

        <div className="language-switcher">
          <button
            className={`lang-btn ${i18n.language === 'zh' ? 'active' : ''}`}
            onClick={() => changeLanguage('zh')}
          >
            中
          </button>
          <button
            className={`lang-btn ${i18n.language === 'en' ? 'active' : ''}`}
            onClick={() => changeLanguage('en')}
          >
            EN
          </button>
        </div>
      </div>
    </div>
  )
}

export default Toolbar
