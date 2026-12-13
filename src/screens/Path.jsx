// Э4. Путь — #/path/:id  (Ф4, Issue №14, часть 1). Владелец: Федя.
// id профессии приходит из адреса, данные — из src/data/paths.json.
// Блоки сверху вниз: название → где учиться → кто берёт на работу → деньги на старте.
// Часть 2 (взрослые, с которыми можно поговорить, и «первый шаг») — после созвона в 21:00.
// Шапка с «‹ Назад» и подвал — от Нурали (её Screen), здесь только содержимое.
import paths from '../data/paths.json'
import { t, pick } from '../components/i18nStub.js' // заглушка — заменить на t() Нурали
import Button from '../components/Button.jsx'
import SourceNote from '../components/SourceNote.jsx'
import MoneyTable from '../components/MoneyTable.jsx'
import { meetings } from '../logic/meeting.js'
import './Path.css'

// «2026-10-28» → «28.10.2026»
const dmy = (iso) => iso.split('-').reverse().join('.')

// Откуда данные: тестовые — метка ТЕСТ, проверенные — дата проверки
function Checked({ item, testText }) {
  if (item.test) return <SourceNote tag={t('src.test')}>{testText}</SourceNote>
  if (item.checkedAt) return <SourceNote>{t('path.checked', { date: dmy(item.checkedAt) })}</SourceNote>
  return null
}

export default function Path({ params }) {
  const path = paths.find((p) => p.id === params.id)

  // Неизвестный id в адресе — понятный текст и дорога обратно, а не белый экран
  if (!path) {
    return (
      <main className="path">
        <h1>{t('path.notFound')}</h1>
        <p>{t('path.notFoundText')}</p>
        <Button href="#/paths">{t('path.toPaths')}</Button>
      </main>
    )
  }

  const { employers } = path
  const available = meetings()
  const host = available.find(({ person }) => person.pathId === path.id)?.person
  const other = available[0]?.person

  return (
    <main className="path">
      <h1>{pick(path.name)}</h1>

      <h2>{t('path.studyTitle')}</h2>
      {path.study.length === 0 && <p>{t('path.noStudy')}</p>}
      <ul className="path-list">
        {path.study.map((place, i) => (
          <li key={i}>
            <span className="path-level">{t(place.level === 'after11' ? 'path.after11' : 'path.after9')}</span>
            {/* Пометку для редактора заменяет видимая ученику подпись ТЕСТ ниже. */}
            <b>{place.test ? pick(place.name).split(' — ')[0] : pick(place.name)}</b>
            {place.url && (
              <a href={place.url} target="_blank" rel="noopener noreferrer">{t('path.site')}</a>
            )}
            <Checked item={place} testText={t('path.studyTest')} />
          </li>
        ))}
      </ul>

      <h2>{t('path.workTitle')}</h2>
      <p>{pick(employers.types)}</p>
      {employers.examples.length > 0 && (
        <ul className="path-list">
          {employers.examples.map((ex, i) => (
            <li key={i}>
              <b>{typeof ex === 'string' ? ex : pick(ex.name)}</b>
              {ex.url && <a href={ex.url} target="_blank" rel="noopener noreferrer">{t('path.site')}</a>}
            </li>
          ))}
        </ul>
      )}
      <Checked item={employers} testText={t('src.notReal')} />

      <MoneyTable pathId={path.id} />

      <h2>{t('join.talk')}</h2>
      {host ? (
        <>
          <p>{t('join.intro')}</p>
          <Button href={'#/join/' + host.id}>{t('join.cta')}</Button>
        </>
      ) : (
        <>
          <p>{t('join.none')}</p>
          {other && (
            <Button variant="secondary" href={'#/path/' + other.pathId}>
              {t('join.other', { role: pick(other.role) })}
            </Button>
          )}
        </>
      )}
    </main>
  )
}
