// Плашка-сообщение (Ф1). Четыре вида:
//   info  — информация (светло-синяя)   ok    — готово (зелёная)
//   warn  — внимание (серая)            error — ошибка (красная)
// Смысл виден не только по цвету: у каждого вида свой значок, а заголовок говорит словами.
// <StatusBanner type="ok" title={t('safety.erased')}>{t('safety.erasedText')}</StatusBanner>
import './StatusBanner.css'

// Значки 24×24 линией: круг с «i», круг с галочкой, треугольник с «!», круг с крестиком
const ICONS = {
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.5v.01',
  ok: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l2.8 2.8 5.2-5.8',
  warn: 'M12 3.5l9.5 16.5h-19zM12 10v4.5M12 17.2v.01',
  error: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6',
}

export default function StatusBanner({ type = 'info', title, children }) {
  // Неизвестный вид — показываем как информацию, а не ломаем экран
  const kind = ICONS[type] ? type : 'info'

  return (
    // role: ошибку экранная читалка прочитает сразу, остальное — когда дойдёт очередь
    <div className={'banner banner-' + kind} role={kind === 'error' ? 'alert' : 'status'}>
      <svg
        className="banner-icon"
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d={ICONS[kind]} />
      </svg>
      <div className="banner-text">
        {title && <b className="banner-title">{title}</b>}
        {children}
      </div>
    </div>
  )
}
