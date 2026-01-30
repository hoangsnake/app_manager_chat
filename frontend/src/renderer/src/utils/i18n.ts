// Simple i18n system
type Language = 'vi' | 'en'

interface Translations {
  [key: string]: {
    vi: string
    en: string
  }
}

const translations: Translations = {
  // Navigation
  'nav.dashboard': { vi: 'Trang chủ', en: 'Dashboard' },
  'nav.tasks': { vi: 'Công việc', en: 'Tasks' },
  'nav.settings': { vi: 'Cài đặt', en: 'Settings' },
  'nav.system': { vi: 'Hệ thống', en: 'System' },
  'nav.tools': { vi: 'Công cụ', en: 'Tools' },
  'nav.logs': { vi: 'Nhật ký', en: 'Logs' },
  'nav.about': { vi: 'Giới thiệu', en: 'About' },

  // Settings
  'settings.title': { vi: 'Cài đặt', en: 'Settings' },
  'settings.description': { vi: 'Tùy chỉnh hành vi và giao diện ứng dụng', en: 'Customize application behavior and interface' },
  'settings.interface': { vi: 'Giao diện', en: 'Interface' },
  'settings.theme': { vi: 'Chế độ giao diện', en: 'Theme mode' },
  'settings.theme.description': { vi: 'Chọn chế độ sáng, tối hoặc tự động theo hệ thống', en: 'Choose light, dark, or automatic mode according to system' },
  'settings.theme.light': { vi: 'Sáng', en: 'Light' },
  'settings.theme.dark': { vi: 'Tối', en: 'Dark' },
  'settings.theme.auto': { vi: 'Tự động', en: 'Auto' },
  'settings.language': { vi: 'Ngôn ngữ', en: 'Language' },
  'settings.language.description': { vi: 'Chọn ngôn ngữ hiển thị', en: 'Choose display language' },
  'settings.language.vi': { vi: 'Tiếng Việt', en: 'Vietnamese' },
  'settings.language.en': { vi: 'English', en: 'English' },
  'settings.save': { vi: 'Lưu cài đặt', en: 'Save settings' },
  'settings.saved': { vi: '✓ Đã lưu', en: '✓ Saved' },
  'settings.reset': { vi: 'Đặt lại mặc định', en: 'Reset to default' },

  // Auto Update
  'update.auto': { vi: 'Cập nhật tự động', en: 'Auto Update' },
  'update.check': { vi: 'Kiểm tra cập nhật', en: 'Check for updates' },
  'update.checking': { vi: 'Đang kiểm tra...', en: 'Checking...' },
  'update.latest': { vi: 'Bạn đang sử dụng phiên bản mới nhất', en: 'You are using the latest version' },
  'update.available': { vi: 'Có phiên bản mới', en: 'Update available' },
  'update.download': { vi: 'Tải cập nhật', en: 'Download update' },
  'update.install': { vi: 'Cài đặt ngay', en: 'Install now' },

  // Common
  'common.total': { vi: 'Tổng số', en: 'Total' },
  'common.completed': { vi: 'Hoàn thành', en: 'Completed' },
  'common.todo': { vi: 'Cần làm', en: 'Todo' },
  'common.inProgress': { vi: 'Đang làm', en: 'In Progress' },
  'common.overdue': { vi: 'Quá hạn', en: 'Overdue' },
}

let currentLanguage: Language = 'vi'

export const i18n = {
  setLanguage: (lang: Language) => {
    currentLanguage = lang
    localStorage.setItem('app-language', lang)
    // Trigger language change event
    window.dispatchEvent(new CustomEvent('language-changed', { detail: lang }))
  },

  getLanguage: (): Language => {
    return currentLanguage
  },

  t: (key: string): string => {
    const translation = translations[key]
    if (!translation) {
      console.warn(`Translation missing for key: ${key}`)
      return key
    }
    return translation[currentLanguage] || translation.vi || key
  },

  init: () => {
    const savedLang = localStorage.getItem('app-language') as Language
    if (savedLang && (savedLang === 'vi' || savedLang === 'en')) {
      currentLanguage = savedLang
    }
  },
}

// Initialize on load
i18n.init()

