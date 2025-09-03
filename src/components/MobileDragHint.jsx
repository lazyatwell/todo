import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'

// 移动端拖拽提示组件
function MobileDragHint() {
  const { t } = useTranslation()
  const [showHint, setShowHint] = useState(false)

  useEffect(() => {
    // 检查是否是移动设备
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) 
      || window.innerWidth < 768

    if (isMobile) {
      // 检查是否已经显示过提示
      const hasShownHint = localStorage.getItem('mobile-drag-hint-shown')
      
      if (!hasShownHint) {
        setShowHint(true)
        // 5秒后自动隐藏
        setTimeout(() => {
          setShowHint(false)
          localStorage.setItem('mobile-drag-hint-shown', 'true')
        }, 5000)
      }
    }
  }, [])

  if (!showHint) return null

  return (
    <div className="mobile-drag-hint">
      <div className="mobile-drag-hint-content">
        <div className="hint-icon">👆</div>
        <div className="hint-text">
          <p><strong>{t('hints.dragTitle', '长按拖拽')}</strong></p>
          <p>{t('hints.dragDescription', '长按任务项可以拖拽到其他象限')}</p>
        </div>
        <button 
          className="hint-close"
          onClick={() => {
            setShowHint(false)
            localStorage.setItem('mobile-drag-hint-shown', 'true')
          }}
        >
          ✕
        </button>
      </div>
    </div>
  )
}

export default MobileDragHint
