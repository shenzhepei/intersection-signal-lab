import { Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { saveLanguage } from '../lib/storage'

export const AppHeader = () => {
  const { i18n, t } = useTranslation()
  const language = i18n.language === 'zh-CN' ? 'zh-CN' : 'en'

  const changeLanguage = (next: 'en' | 'zh-CN') => {
    void i18n.changeLanguage(next)
    saveLanguage(next)
    document.documentElement.lang = next
  }

  return (
    <header className="app-header">
      <div className="brand-lockup">
        <span className="brand-signal" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{t('app.shortName')}</span>
      </div>
      <div className="language-control" aria-label={t('language.label')}>
        <Languages size={16} aria-hidden="true" />
        {(['en', 'zh-CN'] as const).map((item) => (
          <button
            className={language === item ? 'active' : ''}
            key={item}
            onClick={() => changeLanguage(item)}
            type="button"
          >
            {t(`language.${item}`)}
          </button>
        ))}
      </div>
    </header>
  )
}
