// Мелкая подпись «откуда цифра» (Ф1): ставим под числом — источник и дата.
// tag — короткая метка в рамке, например «ТЕСТ». Между меткой и текстом ставим « — ».
//   <SourceNote tag={t('src.test')}>{t('src.notReal')}</SourceNote>
//     → [ТЕСТ] — не реальные вакансии
//   <SourceNote>{t('src.from')} <a href="https://www.nur.kz">nur.kz</a>, 28.10.2026</SourceNote>
//     → Источник: nur.kz, 28.10.2026
import './SourceNote.css'

export default function SourceNote({ tag, children }) {
  return (
    <p className="src">
      {tag && <span className="tag">{tag}</span>}
      {tag && children && ' — '}
      {children}
    </p>
  )
}
