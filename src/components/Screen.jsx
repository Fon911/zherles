import { useEffect } from 'react'
import { t, setLang, useLang } from '../i18n/index.js'
import { Icon } from './ChoiceIcon.jsx'
import './Screen.css'

// Экран передаёт содержимое как children. Здесь только навигация и язык.
export default function Screen({ title, back, children, home = false, footer = true }) {
  const language = useLang() // Нужен для выделения выбранной кнопки.
  const address = window.location.hash // При смене шага начинаем читать сверху.

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [address])

  return (
    <div className={home ? 'frame frame-home' : 'frame'}>
      <header className="frame-top">
        {back && (
          <a href={back}>
            <Icon name="back" />
            {t('ui.back')}
          </a>
        )}
        {title && <strong>{title}</strong>}
        <div className="frame-langs" role="group" aria-label={t('ui.language')}>
          {['kk', 'ru'].map((code) => (
            <button
              key={code}
              type="button"
              lang={code}
              aria-pressed={code === language}
              onClick={() => setLang(code)}
            >
              {t('ui.' + code)}
            </button>
          ))}
        </div>
      </header>
      {children}
      {footer && (
        <footer className="frame-bottom">
          <a href="#/safety">
            <Icon name="lock" />
            {t('safety.title')}
          </a>
        </footer>
      )}
    </div>
  )
}
export { Screen }
