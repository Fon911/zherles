// Э4. Путь — #/path/:id  (Ф4, Issue №14, часть 1). Владелец: Федя.
// id профессии приходит из адреса, данные — из src/data/paths.json.
// Блоки сверху вниз: название → где учиться → кто берёт на работу → деньги на старте
// → поговорить со взрослым (запись) → первый шаг (часть 2, 14.12).
// Шапка с «‹ Назад» и подвал — от Нурали (её Screen), здесь только содержимое.
import { useRef } from 'react'
import paths from '../data/paths.json'
import adults from '../data/adults.json'
import interviews from '../data/interviews.json'
import { formatRange } from '../logic/formatMoney.js'
import { adultFor, routeSteps, yearsKey, slotDate } from '../logic/adults.js'
import { meetings } from '../logic/meeting.js'
import { t, pick } from '../i18n/index.js'
import Button from '../components/Button.jsx'
import SourceNote from '../components/SourceNote.jsx'
import MoneyTable from '../components/MoneyTable.jsx'
import './Path.css'

// «2026-10-28» → «28.10.2026»
const dmy = (iso) => iso.split('-').reverse().join('.')

// Откуда данные: тестовые — метка ТЕСТ, проверенные — дата проверки
function Checked({ item, testText }) {
  if (item.test) return <SourceNote tag={t('src.test')}>{testText}</SourceNote>
  if (item.checkedAt) return <SourceNote>{t('path.checked', { date: dmy(item.checkedAt) })}</SourceNote>
  return null
}

function CareerRoute({ route }) {
  return (
    <>
      <h4>{t('path.routeTitle')}</h4>
      <ol className="adult-route">
        {routeSteps(pick(route)).map((step, i) => <li key={i}>{step}</li>)}
      </ol>
    </>
  )
}

// Разрешение на анонимную карточку не даёт права записывать к человеку на встречу.
// Оценка из интервью остаётся здесь и не участвует в расчётах MoneyTable.
function Interview({ story }) {
  return (
    <section className="talk" aria-labelledby="interview-title">
      <h2 id="interview-title">{t('path.interviewTitle')}</h2>
      <article className="adult">
        <h3>{pick(story.role)}</h3>
        <p className="adult-meta">{t(yearsKey(story.years), { n: story.years })}</p>
        <CareerRoute route={story.route} />
        <h4>{t('path.interviewPay')}</h4>
        <strong>{formatRange(story.estimate)}</strong>
        <SourceNote>{t('path.interviewSource', { date: dmy(story.date) })}</SourceNote>
        <p className="adult-group">{t('path.interviewOnly')}</p>
      </article>
    </section>
  )
}

// «Поговорить со взрослым» — главное действие сайта: от экрана профессии к записи.
// Имени и телефона взрослого нет и в данных: только роль, стаж, путь и время встреч.
function Talk({ adult, slots, schedule }) {
  if (!adult) {
    return (
      <section className="talk" aria-labelledby="talk-title">
        <h2 id="talk-title">{t('path.talkTitle')}</h2>
        <p>{t('path.noAdult')}</p>
      </section>
    )
  }
  const langs = adult.langs.map((code) => t(`path.lang.${code}`)).join(', ')

  return (
    <section className="talk" aria-labelledby="talk-title">
      <h2 id="talk-title">{t('path.talkTitle')}</h2>
      <p className="talk-lead">{t('path.talkLead')}</p>

      <article className="adult">
        <h3>{pick(adult.role)}</h3>
        <p className="adult-meta">
          {t(yearsKey(adult.years), { n: adult.years })} · {pick(adult.employerType)}
        </p>

        <CareerRoute route={adult.route} />
        <p className="adult-meta">{t('path.langs', { langs })}</p>

        {slots.length > 0 ? (
          <>
            <h4 ref={schedule} tabIndex={-1}>{t('path.nextTitle')}</h4>
            <ul className="adult-slots">
              {slots.map(({ slot }) => (
                <li key={slot.id}>
                  <b>{slotDate(slot)}</b>
                  <span>{t(`path.format.${slot.format}`)}</span>
                </li>
              ))}
            </ul>
            <Button href={`#/join/${adult.id}`}>{t('path.join')}</Button>
            <p className="adult-group">{t('path.group')}</p>
          </>
        ) : (
          <p className="adult-none">{t('path.noSlots')}</p>
        )}
        {adult.test && <SourceNote tag={t('src.test')}>{t('path.adultTest')}</SourceNote>}
      </article>
    </section>
  )
}

// «Первый шаг» — что можно сделать уже сейчас, без записи и без взрослого
function Door({ door }) {
  return (
    <section className="door" aria-labelledby="door-title">
      <h2 id="door-title">{t('path.doorTitle')}</h2>
      <p className="door-text">{pick(door.text)}</p>
      {door.url && (
        <a href={door.url} target="_blank" rel="noopener noreferrer">{t('path.doorLink')}</a>
      )}
      <Checked item={door} testText={t('path.doorTest')} />
    </section>
  )
}

export default function Path({ params }) {
  const schedule = useRef(null)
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
  // У интервью нет записи. Для остальных берём те же встречи, что и на Э5.
  const adult = interviews[path.id] ? null : adultFor(adults, path.id)
  const slots = adult ? meetings().filter(item => item.person.id === adult.id).slice(0, 2) : []

  function showSchedule() {
    // Переходим внутри страницы без изменения маршрута после #.
    schedule.current.focus({ preventScroll: true })
    schedule.current.scrollIntoView({ block: 'center' })
  }

  return (
    <main className="path">
      <h1>{pick(path.name)}</h1>
      {slots.length > 0 && (
        <Button variant="secondary" onClick={showSchedule}>
          {t('path.toSchedule')} <span aria-hidden="true">↓</span>
        </Button>
      )}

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

      <div className="path-next">
        {interviews[path.id]
          ? <Interview story={interviews[path.id]} />
          : <Talk adult={adult} slots={slots} schedule={schedule} />}
        {path.door && <Door door={path.door} />}
      </div>
    </main>
  )
}
