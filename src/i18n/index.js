import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

// 导入语言资源
import zh from './locales/zh.json'
import en from './locales/en.json'

// 获取保存的语言设置，默认为中文
const getStoredLanguage = () => {
  try {
    return localStorage.getItem('app-language') || 'zh'
  } catch (error) {
    return 'zh'
  }
}

i18n.use(initReactI18next).init({
  resources: {
    zh: {
      translation: zh,
    },
    en: {
      translation: en,
    },
  },
  lng: getStoredLanguage(),
  fallbackLng: 'zh',

  interpolation: {
    escapeValue: false,
  },

  // 调试模式
  debug: false,
})

export default i18n
